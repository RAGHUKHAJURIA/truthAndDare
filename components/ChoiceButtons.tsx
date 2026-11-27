"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import type { PromptType } from "@/types";

interface ChoiceButtonsProps {
  playerName: string;
  onChoose: (type: PromptType) => void;
}

export function ChoiceButtons({ playerName, onChoose }: ChoiceButtonsProps) {
  const prefersReduced = useReducedMotion();
  const appReducedMotion = useGameStore((s) => s.reducedMotion);
  const isReduced = Boolean(prefersReduced || appReducedMotion);

  return (
    <motion.div
      initial={isReduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.94 }}
      animate={isReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
      exit={isReduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 360, damping: 24 }}
      className="w-full max-w-md rounded-3xl border border-white/15 bg-white/[0.06] p-5 text-center backdrop-blur-xl shadow-2xl"
    >
      <p className="text-xs font-semibold uppercase tracking-widest text-fuchsia-300">
        Bottle landed on
      </p>
      <h2 className="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
        {playerName}
      </h2>
      <p className="mt-1 text-sm text-slate-300">Pick your fate:</p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <motion.button
          type="button"
          onClick={() => onChoose("truth")}
          whileHover={isReduced ? undefined : { y: -3, scale: 1.02 }}
          whileTap={isReduced ? undefined : { scale: 0.95 }}
          transition={{ type: "spring", stiffness: 450, damping: 20 }}
          className="min-h-[56px] rounded-2xl border border-cyan-300/40 bg-gradient-to-br from-cyan-500 to-blue-600 px-4 py-3 font-display text-lg font-extrabold tracking-wide text-white shadow-lg shadow-cyan-500/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
        >
          TRUTH
          <span className="block text-[11px] font-medium text-cyan-100/90">
            +1 pt
          </span>
        </motion.button>

        <motion.button
          type="button"
          onClick={() => onChoose("dare")}
          whileHover={isReduced ? undefined : { y: -3, scale: 1.02 }}
          whileTap={isReduced ? undefined : { scale: 0.95 }}
          transition={{ type: "spring", stiffness: 450, damping: 20 }}
          className="min-h-[56px] rounded-2xl border border-rose-300/40 bg-gradient-to-br from-fuchsia-500 to-rose-600 px-4 py-3 font-display text-lg font-extrabold tracking-wide text-white shadow-lg shadow-rose-500/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
        >
          DARE
          <span className="block text-[11px] font-medium text-rose-100/90">
            +2 pts
          </span>
        </motion.button>
      </div>
    </motion.div>
  );
}
