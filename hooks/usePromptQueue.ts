"use client";

import { useCallback, useEffect } from "react";
import { FALLBACK_PROMPTS } from "@/data/fallback";
import { GenerateResponseSchema } from "@/lib/schemas";
import {
  createId,
  normalizePromptText,
  resolvePlayerPlaceholder,
} from "@/lib/utils";
import { useGameStore } from "@/store/gameStore";
import type { ActiveCard, Player, PromptType, QueuedPrompt } from "@/types";

const PREFETCH_THRESHOLD = 3;
const BATCH_SIZE = 10;

// Module-level lock + key to guarantee zero duplicate concurrent AI requests
// across component remounts or rapid triggers.
let inFlightPromise: Promise<void> | null = null;
let lastCategoriesKey = "";

export function usePromptQueue(autoPrefetch = true) {
  const hasHydrated = useGameStore((s) => s.hasHydrated);
  const selectedCategories = useGameStore((s) => s.selectedCategories);
  const truthCount = useGameStore((s) => s.truthQueue.length);
  const dareCount = useGameStore((s) => s.dareQueue.length);
  const isPrefetching = useGameStore((s) => s.isPrefetching);

  const enqueuePrompts = useGameStore((s) => s.enqueuePrompts);
  const shiftPrompt = useGameStore((s) => s.shiftPrompt);
  const setPrefetching = useGameStore((s) => s.setPrefetching);
  const setAiStatusMessage = useGameStore((s) => s.setAiStatusMessage);
  const recordUsedPrompt = useGameStore((s) => s.recordUsedPrompt);

  const fetchBatch = useCallback(
    async (force = false) => {
      if (inFlightPromise) return inFlightPromise;

      const state = useGameStore.getState();
      if (state.selectedCategories.length === 0) return;

      const needsFetch =
        force ||
        state.truthQueue.length <= PREFETCH_THRESHOLD ||
        state.dareQueue.length <= PREFETCH_THRESHOLD;

      if (!needsFetch) return;

      const requestCategories = [...state.selectedCategories];
      const requestKey = [...requestCategories].sort().join(",");

      const promise = (async () => {
        setPrefetching(true);
        try {
          // Include both recently played prompts AND items already sitting in queues
          // so Gemini never regenerates prompts the user already has or is about to see.
          const combinedAvoid = Array.from(
            new Set([
              ...state.usedPrompts,
              ...state.truthQueue.map((q) => q.text),
              ...state.dareQueue.map((q) => q.text),
            ])
          ).slice(-40);

          const response = await fetch("/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              categories: requestCategories,
              count: BATCH_SIZE,
              playerNames: state.players.map((p) => p.name),
              avoid: combinedAvoid,
            }),
          });

          if (!response.ok) {
            const errorBody = (await response.json().catch(() => null)) as
              | { code?: string }
              | null;
            if (errorBody?.code === "MISSING_API_KEY") {
              setAiStatusMessage("Offline classic deck active");
            }
            return;
          }

          const rawJson: unknown = await response.json();
          const parsed = GenerateResponseSchema.safeParse(rawJson);
          if (!parsed.success) return;

          // Discard stale batch if categories changed while request was in flight
          const latestKey = [...useGameStore.getState().selectedCategories]
            .sort()
            .join(",");
          if (latestKey !== requestKey) return;

          const queued: QueuedPrompt[] = parsed.data.items.map((item) => ({
            id: createId("ai"),
            type: item.type,
            category: item.category,
            text: item.text,
            source: "ai",
          }));

          enqueuePrompts(queued);
          setAiStatusMessage(null);
        } catch {
          // Silent failure: fallback bank guarantees uninterrupted play
        } finally {
          inFlightPromise = null;
          setPrefetching(false);
        }
      })();

      inFlightPromise = promise;
      return promise;
    },
    [enqueuePrompts, setAiStatusMessage, setPrefetching]
  );

  // Trigger prefetch on hydration, category changes, or whenever either queue dips <= 3
  useEffect(() => {
    if (!autoPrefetch || !hasHydrated) return;

    const currentKey = [...selectedCategories].sort().join(",");
    const categoryChanged = currentKey !== lastCategoriesKey;
    if (categoryChanged) {
      lastCategoriesKey = currentKey;
    }

    if (
      categoryChanged ||
      truthCount <= PREFETCH_THRESHOLD ||
      dareCount <= PREFETCH_THRESHOLD
    ) {
      void fetchBatch(categoryChanged);
    }
  }, [
    autoPrefetch,
    hasHydrated,
    selectedCategories,
    truthCount,
    dareCount,
    fetchBatch,
  ]);

  /**
   * Draws the next prompt synchronously (never blocks on AI):
   * 1. Mixes in a matching custom question roughly 1 in every 4 turns.
   * 2. Otherwise pops from the prefetched AI queue.
   * 3. Falls back instantly to the local bank if queue is empty.
   * 4. Resolves `{player}` to a random OTHER player in the room.
   * 5. Fires background prefetch if remaining queue drops <= 3.
   */
  const drawPromptCard = useCallback(
    (type: PromptType, player: Player, avoidRawText?: string): ActiveCard => {
      const state = useGameStore.getState();
      const allowedSet = new Set(state.selectedCategories);
      const usedSet = new Set(state.usedPrompts.map(normalizePromptText));
      if (avoidRawText) {
        usedSet.add(normalizePromptText(avoidRawText));
      }

      let chosen: QueuedPrompt | null = null;

      // Step 1: Check eligible custom questions (mix ~1 in every 4 turns)
      const eligibleCustom = state.customQuestions.filter(
        (cq) =>
          cq.type === type &&
          allowedSet.has(cq.category) &&
          !usedSet.has(normalizePromptText(cq.text))
      );

      const shouldPickCustom =
        eligibleCustom.length > 0 &&
        (state.turnCount % 4 === 3 || Math.random() < 0.25);

      if (shouldPickCustom) {
        const pickedCustom =
          eligibleCustom[Math.floor(Math.random() * eligibleCustom.length)];
        if (pickedCustom) {
          chosen = {
            id: pickedCustom.id,
            type: pickedCustom.type,
            category: pickedCustom.category,
            text: pickedCustom.text,
            source: "custom",
          };
        }
      }

      // Step 2: Pop from AI queue (skipping any recently used prompt just in case)
      if (!chosen) {
        let candidate = shiftPrompt(type);
        while (
          candidate &&
          usedSet.has(normalizePromptText(candidate.text))
        ) {
          candidate = shiftPrompt(type);
        }
        chosen = candidate;
      }

      // Step 3: Instant offline fallback bank
      if (!chosen) {
        const matchingFallback = FALLBACK_PROMPTS.filter(
          (item) => item.type === type && allowedSet.has(item.category)
        );
        const unusedFallback = matchingFallback.filter(
          (item) => !usedSet.has(normalizePromptText(item.text))
        );
        const pool =
          unusedFallback.length > 0 ? unusedFallback : matchingFallback;
        const picked =
          pool[Math.floor(Math.random() * pool.length)] ??
          FALLBACK_PROMPTS[0]!;

        chosen = {
          id: createId("fb"),
          type: picked.type,
          category: picked.category,
          text: picked.text,
          source: "fallback",
        };
      }

      recordUsedPrompt(chosen.text);

      // Step 4: Check prefetch threshold after popping
      const updatedState = useGameStore.getState();
      if (
        updatedState.truthQueue.length <= PREFETCH_THRESHOLD ||
        updatedState.dareQueue.length <= PREFETCH_THRESHOLD
      ) {
        void fetchBatch(false);
      }

      // Step 5: Resolve {player} placeholder safely (never current player)
      const resolvedText = resolvePlayerPlaceholder(
        chosen.text,
        state.players,
        player.id
      );

      return {
        id: chosen.id,
        type: chosen.type,
        category: chosen.category,
        rawText: chosen.text,
        resolvedText,
        source: chosen.source,
        playerId: player.id,
        playerName: player.name,
      };
    },
    [fetchBatch, recordUsedPrompt, shiftPrompt]
  );

  return {
    truthCount,
    dareCount,
    isPrefetching,
    fetchBatch,
    drawPromptCard,
  };
}
