"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import type { CategoryMeta } from "@/types";

interface CategoryCardProps {
  category: CategoryMeta;
  selected: boolean;
  onToggle: (id: CategoryMeta["id"]) => void;
}

export function CategoryCard({
  category,
  selected,
  onToggle,
}: CategoryCardProps) {
  const prefersReduced = useReducedMotion();
  const appReducedMotion = useGameStore((s) => s.reducedMotion);
  const isReduced = Boolean(prefersReduced || appReducedMotion);

  return (
    <motion.button
      type="button"
      onClick={() => onToggle(category.id)}
      aria-pressed={selected}
      whileTap={isReduced ? undefined : { scale: 0.97 }}
      className={`group relative flex min-h-[112px] w-full flex-col justify-between rounded-2xl border p-4 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 ${
        selected
          ? `${category.borderClass} bg-gradient-to-br ${category.cardGradient} bg-white/[0.09] shadow-lg`
          : "border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.07]"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-3xl leading-none" aria-hidden="true">
          {category.icon}
        </span>

        <div className="flex items-center gap-1.5">
          {category.requiresAgeGate && (
            <span className="rounded-full border border-rose-400/40 bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-200">
              18+
            </span>
          )}
          <span
            className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs font-bold transition ${
              selected
                ? "border-white bg-white text-slate-950"
                : "border-white/25 bg-black/30 text-transparent"
            }`}
          >
            ✓
          </span>
        </div>
      </div>

      <div className="mt-3">
        <h3 className="font-display text-lg font-bold text-white">
          {category.label}
        </h3>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
          {category.description}
        </p>
      </div>
    </motion.button>
  );
}
