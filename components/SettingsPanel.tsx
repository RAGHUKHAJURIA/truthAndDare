"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { AGE_GATED_CATEGORIES, CATEGORIES, CATEGORY_MAP } from "@/data/categories";
import { AgeGateModal } from "@/components/AgeGateModal";
import { useGameStore } from "@/store/gameStore";
import type { Category } from "@/types";

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsPanel({ open, onClose }: SettingsPanelProps) {
  const selectedCategories = useGameStore((s) => s.selectedCategories);
  const ageConfirmed = useGameStore((s) => s.ageConfirmed);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const reducedMotion = useGameStore((s) => s.reducedMotion);

  const toggleCategory = useGameStore((s) => s.toggleCategory);
  const confirmAge = useGameStore((s) => s.confirmAge);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const toggleReducedMotion = useGameStore((s) => s.toggleReducedMotion);
  const resetGame = useGameStore((s) => s.resetGame);

  const [pendingAgeCategory, setPendingAgeCategory] = useState<Category | null>(
    null
  );

  const handleCategoryToggle = (id: Category) => {
    const isCurrentlySelected = selectedCategories.includes(id);
    if (
      !isCurrentlySelected &&
      AGE_GATED_CATEGORIES.includes(id) &&
      !ageConfirmed
    ) {
      setPendingAgeCategory(id);
      return;
    }
    toggleCategory(id);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/65 backdrop-blur-sm"
              aria-hidden="true"
            />

            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/15 bg-[#120c24] p-5 shadow-2xl"
              role="dialog"
              aria-modal="true"
              aria-label="Game Settings"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h2 className="font-display text-xl font-extrabold text-white">
                  Settings
                </h2>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close settings"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-lg text-slate-200 transition hover:bg-white/15"
                >
                  ✕
                </button>
              </div>

              <div className="mt-4 flex-1 space-y-6 overflow-y-auto pr-1">
                {/* Toggles */}
                <section className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Experience
                  </h3>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={soundEnabled}
                    onClick={toggleSound}
                    className="flex min-h-[52px] w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left transition hover:bg-white/[0.08]"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Sound Effects
                      </p>
                      <p className="text-xs text-slate-400">
                        Spin whoosh &amp; card chimes
                      </p>
                    </div>
                    <span
                      className={`inline-flex h-7 w-12 items-center rounded-full p-1 transition ${
                        soundEnabled ? "bg-emerald-500" : "bg-slate-700"
                      }`}
                    >
                      <span
                        className={`h-5 w-5 rounded-full bg-white transition-transform ${
                          soundEnabled ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </span>
                  </button>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={reducedMotion}
                    onClick={toggleReducedMotion}
                    className="flex min-h-[52px] w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left transition hover:bg-white/[0.08]"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Reduced Motion
                      </p>
                      <p className="text-xs text-slate-400">
                        Gentle fades instead of spins &amp; flips
                      </p>
                    </div>
                    <span
                      className={`inline-flex h-7 w-12 items-center rounded-full p-1 transition ${
                        reducedMotion ? "bg-fuchsia-500" : "bg-slate-700"
                      }`}
                    >
                      <span
                        className={`h-5 w-5 rounded-full bg-white transition-transform ${
                          reducedMotion ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </span>
                  </button>
                </section>

                {/* Categories */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Active Categories
                    </h3>
                    <span className="text-xs text-slate-400">
                      {selectedCategories.length} selected
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {CATEGORIES.map((cat) => {
                      const active = selectedCategories.includes(cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleCategoryToggle(cat.id)}
                          aria-pressed={active}
                          className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                            active
                              ? `${cat.borderClass} bg-white/15 text-white`
                              : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]"
                          }`}
                        >
                          <span>{cat.icon}</span>
                          <span className="truncate">{cat.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Quick Links */}
                <section className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Manage
                  </h3>
                  <Link
                    href="/setup"
                    onClick={onClose}
                    className="flex min-h-[46px] w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/[0.08]"
                  >
                    <span>👥 Edit Players</span>
                    <span className="text-slate-400">→</span>
                  </Link>
                  <Link
                    href="/custom"
                    onClick={onClose}
                    className="flex min-h-[46px] w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/[0.08]"
                  >
                    <span>⭐ My Custom Questions</span>
                    <span className="text-slate-400">→</span>
                  </Link>
                </section>
              </div>

              <div className="mt-4 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    resetGame();
                    onClose();
                  }}
                  className="min-h-[46px] w-full rounded-2xl border border-rose-400/35 bg-rose-500/15 px-4 py-2.5 text-sm font-bold text-rose-200 transition hover:bg-rose-500/25"
                >
                  Reset Scores &amp; Start Fresh
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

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
    </>
  );
}
