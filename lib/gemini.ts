import "server-only";

import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { buildGeminiPrompt, SYSTEM_INSTRUCTION } from "@/lib/prompt-builder";
import {
  GenerateResponseSchema,
  type ValidatedPromptItem,
} from "@/lib/schemas";
import { normalizePromptText } from "@/lib/utils";
import type { Category } from "@/types";

const DEFAULT_MODEL = "gemini-2.5-flash";
const GEMINI_TIMEOUT_MS = 8000;

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    items: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          type: {
            type: Type.STRING,
            enum: ["truth", "dare"],
          },
          category: {
            type: Type.STRING,
            enum: ["soft", "funny", "couples", "hot", "hard", "extreme", "adult"],
          },
          text: {
            type: Type.STRING,
          },
        },
        required: ["type", "category", "text"],
      },
    },
  },
  required: ["items"],
};

export type GeminiErrorCode =
  | "MISSING_API_KEY"
  | "TIMEOUT"
  | "SAFETY_BLOCKED"
  | "INVALID_OUTPUT"
  | "UPSTREAM_ERROR";

export class GeminiGenerationError extends Error {
  readonly code: GeminiErrorCode;

  constructor(code: GeminiErrorCode, message: string) {
    super(message);
    this.name = "GeminiGenerationError";
    this.code = code;
  }
}

interface GenerateBatchParams {
  categories: Category[];
  count: number;
  playerNames: string[];
  avoid: string[];
}

function getModelName(): string {
  const configured = process.env.GEMINI_MODEL?.trim();
  return configured && configured.length > 0 ? configured : DEFAULT_MODEL;
}

function filterValidItems(
  rawItems: unknown,
  allowedCategories: Set<Category>,
  avoidSet: Set<string>
): ValidatedPromptItem[] {
  const parsed = GenerateResponseSchema.safeParse(rawItems);
  if (!parsed.success) {
    // Attempt item-by-item recovery if items array exists
    if (
      typeof rawItems === "object" &&
      rawItems !== null &&
      "items" in rawItems &&
      Array.isArray((rawItems as { items: unknown }).items)
    ) {
      const recovered: ValidatedPromptItem[] = [];
      for (const candidate of (rawItems as { items: unknown[] }).items) {
        const single = GenerateResponseSchema.shape.items.element.safeParse(
          candidate
        );
        if (single.success) {
          recovered.push(single.data);
        }
      }
      return deduplicateAndFilter(recovered, allowedCategories, avoidSet);
    }
    return [];
  }

  return deduplicateAndFilter(parsed.data.items, allowedCategories, avoidSet);
}

function deduplicateAndFilter(
  items: ValidatedPromptItem[],
  allowedCategories: Set<Category>,
  avoidSet: Set<string>
): ValidatedPromptItem[] {
  const seen = new Set<string>(avoidSet);
  const valid: ValidatedPromptItem[] = [];

  for (const item of items) {
    if (!allowedCategories.has(item.category)) continue;
    const normalized = normalizePromptText(item.text);
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    valid.push(item);
  }

  return valid;
}

async function callGeminiOnce(
  ai: GoogleGenAI,
  model: string,
  params: GenerateBatchParams,
  tonedDown: boolean
): Promise<{ items: ValidatedPromptItem[]; safetyBlocked: boolean }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

  try {
    const prompt = buildGeminiPrompt({
      categories: params.categories,
      count: params.count,
      playerNames: params.playerNames,
      avoid: params.avoid,
      tonedDown,
    });

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.95,
        responseMimeType: "application/json",
        responseSchema,
        abortSignal: controller.signal,
      },
    });

    const blockReason = response.promptFeedback?.blockReason;
    const finishReason = response.candidates?.[0]?.finishReason;
    const isBlocked =
      Boolean(blockReason) ||
      finishReason === "SAFETY" ||
      finishReason === "PROHIBITED_CONTENT" ||
      finishReason === "BLOCKLIST";

    if (isBlocked) {
      return { items: [], safetyBlocked: true };
    }

    const rawText = response.text?.trim();
    if (!rawText) {
      return { items: [], safetyBlocked: false };
    }

    let json: unknown;
    try {
      json = JSON.parse(rawText);
    } catch {
      return { items: [], safetyBlocked: false };
    }

    const allowedCategories = new Set<Category>(params.categories);
    const avoidSet = new Set(params.avoid.map(normalizePromptText));
    const valid = filterValidItems(json, allowedCategories, avoidSet);

    return { items: valid, safetyBlocked: false };
  } catch (err) {
    if (
      err instanceof Error &&
      (err.name === "AbortError" || err.message.toLowerCase().includes("abort"))
    ) {
      throw new GeminiGenerationError("TIMEOUT", "Gemini request timed out.");
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function generatePromptBatch(
  params: GenerateBatchParams
): Promise<ValidatedPromptItem[]> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "your_key_here") {
    throw new GeminiGenerationError(
      "MISSING_API_KEY",
      "GEMINI_API_KEY is not configured."
    );
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = getModelName();
  const minAccepted = Math.min(6, Math.max(2, Math.floor(params.count * 0.6)));

  let firstAttempt: { items: ValidatedPromptItem[]; safetyBlocked: boolean };
  try {
    firstAttempt = await callGeminiOnce(ai, model, params, false);
  } catch (err) {
    if (err instanceof GeminiGenerationError) throw err;
    throw new GeminiGenerationError(
      "UPSTREAM_ERROR",
      err instanceof Error ? err.message : "Failed to call Gemini API."
    );
  }

  if (firstAttempt.items.length >= minAccepted && !firstAttempt.safetyBlocked) {
    return firstAttempt.items;
  }

  // Retry once: either safety-blocked (retry with toned-down prompt) or fewer than ~6 valid items
  let secondAttempt: { items: ValidatedPromptItem[]; safetyBlocked: boolean };
  try {
    const mergedAvoid = [
      ...params.avoid,
      ...firstAttempt.items.map((i) => i.text),
    ].slice(-40);

    secondAttempt = await callGeminiOnce(
      ai,
      model,
      { ...params, avoid: mergedAvoid },
      firstAttempt.safetyBlocked
    );
  } catch (err) {
    // If we already got some valid items on first attempt, return them rather than failing completely
    if (firstAttempt.items.length > 0) {
      return firstAttempt.items;
    }
    if (err instanceof GeminiGenerationError) throw err;
    throw new GeminiGenerationError(
      "UPSTREAM_ERROR",
      err instanceof Error ? err.message : "Failed on Gemini retry."
    );
  }

  if (secondAttempt.safetyBlocked && firstAttempt.items.length === 0) {
    throw new GeminiGenerationError(
      "SAFETY_BLOCKED",
      "Gemini safety filter blocked the prompt batch."
    );
  }

  const combined = deduplicateAndFilter(
    [...firstAttempt.items, ...secondAttempt.items],
    new Set(params.categories),
    new Set(params.avoid.map(normalizePromptText))
  );

  if (combined.length === 0) {
    throw new GeminiGenerationError(
      "INVALID_OUTPUT",
      "Gemini returned no valid prompts."
    );
  }

  return combined;
}
