"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { AgeGateModal } from "@/components/AgeGateModal";
import { Background } from "@/components/Background";
import { CategoryCard } from "@/components/CategoryCard";
import { AGE_GATED_CATEGORIES, CATEGORIES, CATEGORY_MAP } from "@/data/categories";
import { usePromptQueue } from "@/hooks/usePromptQueue";
import { useGameStore } from "@/store/gameStore";
import type { Category } from "@/types";

export default function CategoriesPage() {
  const router = useRouter();
  const players = useGameStore((s) => s.players);
  const selectedCategories = useGameStore((s) => s.selectedCategories);
  const ageConfirmed = useGameStore((s) => s.ageConfirmed);
  const toggleCategory = useGameStore((s) => s.toggleCategory);
  const confirmAge = useGameStore((s) => s.confirmAge);
  const appReducedMotion = useGameStore((s) => s.reducedMotion);
  const prefersReduced = useReducedMotion();
  const isReduced = Boolean(prefersReduced || appReducedMotion);

  // Start prefetching immediately as soon as categories are chosen
  const { isPrefetching } = usePromptQueue(true);

  const [pendingAgeCategory, setPendingAgeCategory] = useState<Category | null>(
    null
  );

  const handleToggle = (id: Category) => {
    const currentlySelected = selectedCategories.includes(id);
    if (
      !currentlySelected &&
      AGE_GATED_CATEGORIES.includes(id) &&
      !ageConfirmed
    ) {
      setPendingAgeCategory(id);
      return;
    }
    toggleCategory(id);
  };

  return (
    <main className="relative min-h-dvh px-4 py-6 sm:py-10">
      <Background />

      <div className="mx-auto w-full max-w-3xl">
        <header className="flex items-center justify-between">
          <Link
            href="/setup"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
          >
            ← Players ({players.length})
          </Link>

          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200">
            {isPrefetching ? "✨ Warming up AI deck..." : `${selectedCategories.length} selected`}
          </span>
        </header>

        <motion.div
          initial={isReduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6"
        >
          <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
            Pick Your Vibe
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Select one category or mix several together for wild variety.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                selected={selectedCategories.includes(category.id)}
                onToggle={handleToggle}
              />
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href="/custom"
              className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] px-5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
            >
              ⭐ Add Custom Questions
            </Link>

            <button
              type="button"
              onClick={() => {
                if (players.length < 2) {
                  router.push("/setup");
                  return;
                }
                router.push("/game");
              }}
              className="min-h-[54px] rounded-2xl bg-gradient-to-r from-fuchsia-500 via-purple-600 to-indigo-600 px-8 py-3 font-display text-lg font-extrabold text-white shadow-xl shadow-fuchsia-500/25 transition hover:brightness-110 active:scale-[0.98]"
            >
              {players.length < 2 ? "Add Players First →" : "Let's Play 🍾"}
            </button>
          </div>
        </motion.div>
      </div>

      <AgeGateModal
        open={pendingAgeCategory !== null}
        categoryLabel={
          pendingAgeCategory ? CATEGORY_MAP[pendingAgeCategory].label : undefined
        }
        onCancel={() => setPendingAgeCategory(null)}
        onConfirm={() => {
          confirmAge();
          if (pendingAgeCategory) {
            toggleCategory(pendingAgeCategory);
          }
          setPendingAgeCategory(null);
        }}
      />
    </main>
  );
}
