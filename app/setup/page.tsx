"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Background } from "@/components/Background";
import { getPlayerInitials, validatePlayerName } from "@/lib/utils";
import { useGameStore } from "@/store/gameStore";

const MIN_PLAYERS = 2;
const MAX_PLAYERS = 15;

export default function SetupPage() {
  const router = useRouter();
  const hasHydrated = useGameStore((s) => s.hasHydrated);
  const players = useGameStore((s) => s.players);
  const addPlayer = useGameStore((s) => s.addPlayer);
  const updatePlayerName = useGameStore((s) => s.updatePlayerName);
  const removePlayer = useGameStore((s) => s.removePlayer);
  const movePlayer = useGameStore((s) => s.movePlayer);
  const appReducedMotion = useGameStore((s) => s.reducedMotion);
  const prefersReduced = useReducedMotion();
  const isReduced = Boolean(prefersReduced || appReducedMotion);

  const [newName, setNewName] = useState("");
  const [addError, setAddError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState("");
  const [editError, setEditError] = useState<string | null>(null);

  const atLimit = players.length >= MAX_PLAYERS;
  const canContinue = players.length >= MIN_PLAYERS;

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (atLimit) return;
    const check = validatePlayerName(newName, players);
    if (!check.valid) {
      setAddError(check.error ?? "Invalid player name.");
      return;
    }
    addPlayer(check.trimmed);
    setNewName("");
    setAddError(null);
  };

  const startEditing = (id: string, currentName: string) => {
    setEditingId(id);
    setEditingDraft(currentName);
    setEditError(null);
  };

  const commitEdit = (id: string) => {
    const check = validatePlayerName(editingDraft, players, id);
    if (!check.valid) {
      setEditError(check.error ?? "Invalid name.");
      return;
    }
    updatePlayerName(id, check.trimmed);
    setEditingId(null);
    setEditError(null);
  };

  return (
    <main className="relative min-h-dvh px-4 py-6 sm:py-10">
      <Background />

      <div className="mx-auto w-full max-w-xl">
        {/* Header */}
        <header className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
          >
            ← Home
          </Link>
          <span
            className={`rounded-full border px-3 py-1 text-xs font-bold ${
              atLimit
                ? "border-amber-400/50 bg-amber-500/20 text-amber-200"
                : "border-white/15 bg-white/10 text-slate-200"
            }`}
          >
            {hasHydrated ? players.length : 0} / {MAX_PLAYERS} Players
          </span>
        </header>

        <motion.div
          initial={isReduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 rounded-3xl border border-white/15 bg-white/[0.05] p-5 backdrop-blur-xl shadow-2xl sm:p-7"
        >
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            Who&apos;s Playing?
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Add 2 to 15 players in circle order. Tap a name to edit inline.
          </p>

          {/* Add Player Form */}
          <form onSubmit={handleAdd} className="mt-5">
            <div className="flex gap-2">
              <input
                type="text"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  if (addError) setAddError(null);
                }}
                maxLength={20}
                disabled={atLimit}
                placeholder={
                  atLimit ? "Max 15 players reached" : "Enter player name..."
                }
                aria-label="New player name"
                className="min-h-[48px] flex-1 rounded-2xl border border-white/15 bg-black/40 px-4 text-sm text-white placeholder:text-slate-500 focus:border-fuchsia-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-400/30 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={atLimit}
                className="min-h-[48px] shrink-0 rounded-2xl bg-gradient-to-r from-fuchsia-500 to-purple-600 px-5 text-sm font-bold text-white shadow-lg shadow-fuchsia-500/20 transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Add +
              </button>
            </div>
            {addError && (
              <p role="alert" className="mt-2 text-xs font-medium text-rose-300">
                {addError}
              </p>
            )}
          </form>

          {/* Player List */}
          <div className="mt-5 space-y-2.5">
            {!hasHydrated ? (
              <div className="py-8 text-center text-sm text-slate-400">
                Loading saved players...
              </div>
            ) : players.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/15 bg-black/20 px-4 py-8 text-center text-sm text-slate-400">
                No players yet. Add at least 2 friends to start spinning!
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {players.map((player, index) => {
                  const isEditing = editingId === player.id;
                  return (
                    <motion.div
                      key={player.id}
                      layout={!isReduced}
                      initial={
                        isReduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 8 }
                      }
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={
                        isReduced ? { opacity: 0 } : { opacity: 0, scale: 0.9, x: -20 }
                      }
                      transition={{ type: "spring", stiffness: 360, damping: 26 }}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-black/30 p-2.5 sm:p-3"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 font-display text-sm font-bold text-white"
                          style={{ backgroundColor: player.color }}
                        >
                          {getPlayerInitials(player.name)}
                        </div>

                        {isEditing ? (
                          <div className="flex flex-1 flex-col gap-1">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={editingDraft}
                                onChange={(e) => {
                                  setEditingDraft(e.target.value);
                                  if (editError) setEditError(null);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    commitEdit(player.id);
                                  } else if (e.key === "Escape") {
                                    setEditingId(null);
                                    setEditError(null);
                                  }
                                }}
                                maxLength={20}
                                autoFocus
                                aria-label={`Edit name for ${player.name}`}
                                className="min-h-[38px] w-full rounded-xl border border-fuchsia-400/50 bg-black/60 px-2.5 text-sm text-white focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => commitEdit(player.id)}
                                className="min-h-[38px] rounded-xl bg-emerald-500 px-3 text-xs font-bold text-slate-950"
                              >
                                Save
                              </button>
                            </div>
                            {editError && (
                              <span className="text-xs text-rose-300">
                                {editError}
                              </span>
                            )}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startEditing(player.id, player.name)}
                            className="min-h-[40px] flex-1 truncate text-left text-sm font-semibold text-white hover:text-fuchsia-200 focus:outline-none focus-visible:underline sm:text-base"
                            title="Tap to edit player name"
                          >
                            {player.name}
                          </button>
                        )}
                      </div>

                      {/* Reorder & remove controls */}
                      {!isEditing && (
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => movePlayer(player.id, "up")}
                            disabled={index === 0}
                            aria-label={`Move ${player.name} up`}
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-xs text-slate-200 transition hover:bg-white/15 disabled:opacity-25"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={() => movePlayer(player.id, "down")}
                            disabled={index === players.length - 1}
                            aria-label={`Move ${player.name} down`}
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-xs text-slate-200 transition hover:bg-white/15 disabled:opacity-25"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() => removePlayer(player.id)}
                            aria-label={`Remove ${player.name}`}
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-400/20 bg-rose-500/10 text-sm text-rose-300 transition hover:bg-rose-500/25"
                          >
                            ✕
                          </button>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>

          {/* Continue Action */}
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              disabled={!canContinue}
              onClick={() => router.push("/categories")}
              className="min-h-[52px] flex-1 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-500 px-6 py-3 font-display text-base font-extrabold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {canContinue
                ? "Choose Categories →"
                : `Add ${MIN_PLAYERS - players.length} more player${
                    MIN_PLAYERS - players.length === 1 ? "" : "s"
                  }`}
            </button>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
