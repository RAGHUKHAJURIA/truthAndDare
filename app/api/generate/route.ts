import { NextRequest, NextResponse } from "next/server";
import { GeminiGenerationError, generatePromptBatch } from "@/lib/gemini";
import { checkRateLimit } from "@/lib/rate-limit";
import { GenerateRequestSchema } from "@/lib/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 32 * 1024; // 32 KB

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local";
}

export async function POST(req: NextRequest) {
  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Request body too large.", code: "PAYLOAD_TOO_LARGE" },
        { status: 413 }
      );
    }
  }

  const clientIp = getClientIp(req);
  const rate = checkRateLimit(clientIp, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Slow down a bit.", code: "RATE_LIMITED" },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfterSec),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  let rawText: string;
  try {
    rawText = await req.text();
  } catch {
    return NextResponse.json(
      { error: "Unable to read request body.", code: "BAD_REQUEST" },
      { status: 400 }
    );
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Request body too large.", code: "PAYLOAD_TOO_LARGE" },
      { status: 413 }
    );
  }

  let jsonBody: unknown;
  try {
    jsonBody = JSON.parse(rawText);
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload.", code: "INVALID_JSON" },
      { status: 400 }
    );
  }

  const parsed = GenerateRequestSchema.safeParse(jsonBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid generation parameters.",
        code: "VALIDATION_ERROR",
        issues: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  try {
    const items = await generatePromptBatch(parsed.data);
    return NextResponse.json(
      { items },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (err) {
    if (err instanceof GeminiGenerationError) {
      const statusMap: Record<GeminiGenerationError["code"], number> = {
        MISSING_API_KEY: 503,
        TIMEOUT: 504,
        SAFETY_BLOCKED: 422,
        INVALID_OUTPUT: 502,
        UPSTREAM_ERROR: 502,
      };
      return NextResponse.json(
        { error: err.message, code: err.code },
        {
          status: statusMap[err.code],
          headers: { "Cache-Control": "no-store" },
        }
      );
    }

    return NextResponse.json(
      { error: "Unexpected AI generation error.", code: "INTERNAL_ERROR" },
      {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
}
