"use client";

import { useEffect } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { motion, useReducedMotion } from "framer-motion";
import { getPlayerInitials, getPlayerScore } from "@/lib/utils";
import { useGameStore } from "@/store/gameStore";

interface WinnerScreenProps {
  onPlayAgain: () => void;
}

export function WinnerScreen({ onPlayAgain }: WinnerScreenProps) {
  const players = useGameStore((s) => s.players);
  const prefersReduced = useReducedMotion();
  const appReducedMotion = useGameStore((s) => s.reducedMotion);
  const isReduced = Boolean(prefersReduced || appReducedMotion);

  const ranked = [...players].sort((a, b) => {
    const diff = getPlayerScore(b) - getPlayerScore(a);
    if (diff !== 0) return diff;
    return a.skips - b.skips;
  });

  const topScore = ranked[0] ? getPlayerScore(ranked[0]) : 0;
  const winners = ranked.filter((p) => getPlayerScore(p) === topScore);

  useEffect(() => {
    if (isReduced) return;
    const burst = () => {
      void confetti({
        particleCount: 80,
        spread: 75,
        origin: { y: 0.55 },
      });
    };
    burst();
    const t = setTimeout(burst, 450);
    return () => clearTimeout(t);
  }, [isReduced]);

  return (
    <motion.div
      initial={isReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      className="mx-auto flex w-full max-w-lg flex-col items-center rounded-3xl border border-amber-400/30 bg-[#140e28]/90 p-6 text-center backdrop-blur-xl shadow-2xl sm:p-8"
    >
      <motion.div
        animate={
          isReduced
            ? undefined
            : { y: [0, -10, 0], rotate: [0, -6, 6, 0] }
        }
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        className="text-6xl"
        aria-hidden="true"
      >
        🏆
      </motion.div>

      <p className="mt-3 text-xs font-bold uppercase tracking-widest text-amber-300">
        {winners.length > 1 ? "Co-Champions" : "Party Champion"}
      </p>
      <h1 className="mt-1 font-display text-3xl font-extrabold text-white sm:text-4xl">
        {winners.map((w) => w.name).join(" & ")}
      </h1>
      <p className="mt-1 text-sm text-slate-300">
        Finished on top with{" "}
        <span className="font-bold text-amber-300">{topScore} pts</span>
      </p>

      {/* Final Standings */}
      <div className="mt-6 w-full space-y-2 text-left">
        {ranked.map((player, index) => (
          <div
            key={player.id}
            className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 ${
              index === 0
                ? "border-amber-400/40 bg-amber-400/10"
                : "border-white/10 bg-white/[0.04]"
            }`}
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="w-5 text-xs font-bold text-slate-300">
                #{index + 1}
              </span>
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: player.color }}
              >
                {getPlayerInitials(player.name)}
              </span>
              <span className="truncate text-sm font-semibold text-white">
                {player.name}
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-300">
              <span>
                {player.truthsDone}T / {player.daresDone}D
              </span>
              <span className="font-display text-sm font-bold text-amber-300">
                {getPlayerScore(player)} pts
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onPlayAgain}
          className="min-h-[48px] flex-1 rounded-2xl bg-gradient-to-r from-fuchsia-500 to-purple-600 px-5 py-3 font-display text-base font-extrabold text-white shadow-lg shadow-fuchsia-500/25 transition hover:brightness-110 active:scale-95"
        >
          Play Again 🔄
        </button>
        <Link
          href="/setup"
          className="flex min-h-[48px] flex-1 items-center justify-center rounded-2xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/15"
        >
          Change Players
        </Link>
      </div>
    </motion.div>
  );
}
