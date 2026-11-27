"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  ActiveCard,
  Category,
  CustomQuestion,
  Player,
  PromptType,
  QueuedPrompt,
  TurnPhase,
} from "@/types";
import {
  createId,
  normalizePromptText,
  pickNextPlayerColor,
} from "@/lib/utils";

export interface GameState {
  // Hydration flag
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;

  // Persisted setup & preferences
  players: Player[];
  selectedCategories: Category[];
  ageConfirmed: boolean;
  customQuestions: CustomQuestion[];
  soundEnabled: boolean;
  reducedMotion: boolean;
  usedPrompts: string[];

  // Queues & AI prefetch state
  truthQueue: QueuedPrompt[];
  dareQueue: QueuedPrompt[];
  isPrefetching: boolean;
  aiStatusMessage: string | null;

  // Active turn & game state
  currentPlayerId: string | null;
  lastPlayerId: string | null;
  turnPhase: TurnPhase;
  bottleAngle: number;
  spinDurationMs: number;
  activeCard: ActiveCard | null;
  swappedThisTurn: boolean;
  turnCount: number;
  gameEnded: boolean;

  // Player actions
  addPlayer: (name: string) => void;
  updatePlayerName: (id: string, name: string) => void;
  removePlayer: (id: string) => void;
  movePlayer: (id: string, direction: "up" | "down") => void;

  // Category & age gate actions
  toggleCategory: (category: Category) => void;
  setSelectedCategories: (categories: Category[]) => void;
  confirmAge: () => void;

  // Custom questions actions
  addCustomQuestion: (
    type: PromptType,
    category: Category,
    text: string
  ) => void;
  updateCustomQuestion: (
    id: string,
    updates: { type?: PromptType; category?: Category; text?: string }
  ) => void;
  deleteCustomQuestion: (id: string) => void;

  // Settings actions
  setSoundEnabled: (enabled: boolean) => void;
  toggleSound: () => void;
  setReducedMotion: (enabled: boolean) => void;
  toggleReducedMotion: () => void;

  // Queue actions
  enqueuePrompts: (items: QueuedPrompt[]) => void;
  shiftPrompt: (type: PromptType) => QueuedPrompt | null;
  clearQueues: () => void;
  setPrefetching: (value: boolean) => void;
  setAiStatusMessage: (msg: string | null) => void;
  recordUsedPrompt: (rawText: string) => void;

  // Turn lifecycle actions
  startSpin: (
    targetPlayerId: string,
    nextAngle: number,
    durationMs: number
  ) => void;
  finishSpin: () => void;
  revealCard: (card: ActiveCard, isSwap?: boolean) => void;
  completeCard: (outcome: "done" | "skip") => void;
  prepareNextSpin: () => void;
  endGame: () => void;
  playAgain: () => void;
  resetGame: () => void;
  stopAndExitGame: () => void;
}

const MAX_USED_PROMPTS = 200;

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),

      players: [],
      selectedCategories: ["soft", "funny"],
      ageConfirmed: false,
      customQuestions: [],
      soundEnabled: false,
      reducedMotion: false,
      usedPrompts: [],

      truthQueue: [],
      dareQueue: [],
      isPrefetching: false,
      aiStatusMessage: null,

      currentPlayerId: null,
      lastPlayerId: null,
      turnPhase: "idle",
      bottleAngle: 0,
      spinDurationMs: 3400,
      activeCard: null,
      swappedThisTurn: false,
      turnCount: 0,
      gameEnded: false,

      addPlayer: (name) => {
        const trimmed = name.trim().replace(/\s+/g, " ");
        if (!trimmed || get().players.length >= 15) return;
        const players = get().players;
        const newPlayer: Player = {
          id: createId("pl"),
          name: trimmed,
          color: pickNextPlayerColor(players),
          truthsDone: 0,
          daresDone: 0,
          skips: 0,
        };
        set({ players: [...players, newPlayer] });
      },

      updatePlayerName: (id, name) => {
        const trimmed = name.trim().replace(/\s+/g, " ");
        if (!trimmed) return;
        set((state) => ({
          players: state.players.map((p) =>
            p.id === id ? { ...p, name: trimmed } : p
          ),
          activeCard:
            state.activeCard && state.activeCard.playerId === id
              ? { ...state.activeCard, playerName: trimmed }
              : state.activeCard,
        }));
      },

      removePlayer: (id) => {
        set((state) => {
          const nextPlayers = state.players.filter((p) => p.id !== id);
          const wasCurrent = state.currentPlayerId === id;
          return {
            players: nextPlayers,
            currentPlayerId: wasCurrent ? null : state.currentPlayerId,
            lastPlayerId: state.lastPlayerId === id ? null : state.lastPlayerId,
            turnPhase: wasCurrent ? "idle" : state.turnPhase,
            activeCard: wasCurrent ? null : state.activeCard,
          };
        });
      },

      movePlayer: (id, direction) => {
        set((state) => {
          const idx = state.players.findIndex((p) => p.id === id);
          if (idx === -1) return state;
          const targetIdx = direction === "up" ? idx - 1 : idx + 1;
          if (targetIdx < 0 || targetIdx >= state.players.length) return state;
          const copy = [...state.players];
          const [moved] = copy.splice(idx, 1);
          if (!moved) return state;
          copy.splice(targetIdx, 0, moved);
          return { players: copy };
        });
      },

      toggleCategory: (category) => {
        set((state) => {
          const exists = state.selectedCategories.includes(category);
          let next: Category[];
          if (exists) {
            // Keep at least one category selected
            if (state.selectedCategories.length <= 1) return state;
            next = state.selectedCategories.filter((c) => c !== category);
          } else {
            next = [...state.selectedCategories, category];
          }
          // Clear stale queues when categories change
          return {
            selectedCategories: next,
            truthQueue: [],
            dareQueue: [],
          };
        });
      },

      setSelectedCategories: (categories) => {
        if (categories.length === 0) return;
        set({
          selectedCategories: categories,
          truthQueue: [],
          dareQueue: [],
        });
      },

      confirmAge: () => set({ ageConfirmed: true }),

      addCustomQuestion: (type, category, text) => {
        const trimmed = text.trim();
        if (!trimmed) return;
        const item: CustomQuestion = {
          id: createId("cq"),
          type,
          category,
          text: trimmed,
          createdAt: Date.now(),
        };
        set((state) => ({
          customQuestions: [item, ...state.customQuestions],
        }));
      },

      updateCustomQuestion: (id, updates) => {
        set((state) => ({
          customQuestions: state.customQuestions.map((q) =>
            q.id === id
              ? {
                  ...q,
                  type: updates.type ?? q.type,
                  category: updates.category ?? q.category,
                  text: updates.text !== undefined ? updates.text.trim() : q.text,
                }
              : q
          ),
        }));
      },

      deleteCustomQuestion: (id) => {
        set((state) => ({
          customQuestions: state.customQuestions.filter((q) => q.id !== id),
        }));
      },

      setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),
      toggleSound: () =>
        set((state) => ({ soundEnabled: !state.soundEnabled })),
      setReducedMotion: (enabled) => set({ reducedMotion: enabled }),
      toggleReducedMotion: () =>
        set((state) => ({ reducedMotion: !state.reducedMotion })),

      enqueuePrompts: (items) => {
        set((state) => {
          const allowed = new Set(state.selectedCategories);
          const usedSet = new Set(state.usedPrompts.map(normalizePromptText));
          const existingTruths = new Set(
            state.truthQueue.map((q) => normalizePromptText(q.text))
          );
          const existingDares = new Set(
            state.dareQueue.map((q) => normalizePromptText(q.text))
          );

          const nextTruths = [...state.truthQueue];
          const nextDares = [...state.dareQueue];

          for (const item of items) {
            if (!allowed.has(item.category)) continue;
            const norm = normalizePromptText(item.text);
            if (usedSet.has(norm)) continue;
            if (item.type === "truth") {
              if (!existingTruths.has(norm)) {
                existingTruths.add(norm);
                nextTruths.push(item);
              }
            } else {
              if (!existingDares.has(norm)) {
                existingDares.add(norm);
                nextDares.push(item);
              }
            }
          }

          return {
            truthQueue: nextTruths,
            dareQueue: nextDares,
          };
        });
      },

      shiftPrompt: (type) => {
        const state = get();
        const allowed = new Set(state.selectedCategories);
        if (type === "truth") {
          const validIdx = state.truthQueue.findIndex((q) =>
            allowed.has(q.category)
          );
          if (validIdx === -1) return null;
          const picked = state.truthQueue[validIdx] ?? null;
          set({
            truthQueue: state.truthQueue.filter((_, idx) => idx !== validIdx),
          });
          return picked;
        }
        const validIdx = state.dareQueue.findIndex((q) =>
          allowed.has(q.category)
        );
        if (validIdx === -1) return null;
        const picked = state.dareQueue[validIdx] ?? null;
        set({
          dareQueue: state.dareQueue.filter((_, idx) => idx !== validIdx),
        });
        return picked;
      },

      clearQueues: () => set({ truthQueue: [], dareQueue: [] }),
      setPrefetching: (value) => set({ isPrefetching: value }),
      setAiStatusMessage: (msg) => set({ aiStatusMessage: msg }),

      recordUsedPrompt: (rawText) => {
        set((state) => {
          const updated = [...state.usedPrompts, rawText].slice(
            -MAX_USED_PROMPTS
          );
          return { usedPrompts: updated };
        });
      },

      startSpin: (targetPlayerId, nextAngle, durationMs) => {
        set({
          currentPlayerId: targetPlayerId,
          bottleAngle: nextAngle,
          spinDurationMs: durationMs,
          turnPhase: "spinning",
          activeCard: null,
          swappedThisTurn: false,
          gameEnded: false,
        });
      },

      finishSpin: () => {
        set((state) => ({
          turnPhase: state.currentPlayerId ? "choosing" : "idle",
        }));
      },

      revealCard: (card, isSwap = false) => {
        set((state) => ({
          activeCard: card,
          turnPhase: "revealed",
          swappedThisTurn: isSwap ? true : state.swappedThisTurn,
          turnCount: isSwap ? state.turnCount : state.turnCount + 1,
        }));
      },

      completeCard: (outcome) => {
        set((state) => {
          const card = state.activeCard;
          if (!card) return state;

          const updatedPlayers = state.players.map((p) => {
            if (p.id !== card.playerId) return p;
            if (outcome === "skip") {
              return { ...p, skips: p.skips + 1 };
            }
            if (card.type === "truth") {
              return { ...p, truthsDone: p.truthsDone + 1 };
            }
            return { ...p, daresDone: p.daresDone + 1 };
          });

          return {
            players: updatedPlayers,
            lastPlayerId: card.playerId,
            turnPhase: "turn_complete",
          };
        });
      },

      prepareNextSpin: () => {
        set({
          turnPhase: "idle",
          activeCard: null,
          swappedThisTurn: false,
        });
      },

      endGame: () => {
        set({
          gameEnded: true,
        });
      },

      playAgain: () => {
        set((state) => ({
          players: state.players.map((p) => ({
            ...p,
            truthsDone: 0,
            daresDone: 0,
            skips: 0,
          })),
          currentPlayerId: null,
          lastPlayerId: null,
          turnPhase: "idle",
          activeCard: null,
          swappedThisTurn: false,
          turnCount: 0,
          gameEnded: false,
        }));
      },

      resetGame: () => {
        set((state) => ({
          players: state.players.map((p) => ({
            ...p,
            truthsDone: 0,
            daresDone: 0,
            skips: 0,
          })),
          currentPlayerId: null,
          lastPlayerId: null,
          turnPhase: "idle",
          bottleAngle: 0,
          activeCard: null,
          swappedThisTurn: false,
          turnCount: 0,
          gameEnded: false,
        }));
      },

      stopAndExitGame: () => {
        set({
          players: [],
          selectedCategories: ["soft", "funny"],
          truthQueue: [],
          dareQueue: [],
          aiStatusMessage: null,
          currentPlayerId: null,
          lastPlayerId: null,
          turnPhase: "idle",
          bottleAngle: 0,
          activeCard: null,
          swappedThisTurn: false,
          turnCount: 0,
          gameEnded: false,
        });
      },
    }),
    {
      name: "truth-or-dare-party-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        players: state.players,
        selectedCategories: state.selectedCategories,
        ageConfirmed: state.ageConfirmed,
        customQuestions: state.customQuestions,
        soundEnabled: state.soundEnabled,
        reducedMotion: state.reducedMotion,
        usedPrompts: state.usedPrompts,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
