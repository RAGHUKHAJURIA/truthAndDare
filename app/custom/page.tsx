"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Background } from "@/components/Background";
import { CATEGORIES, CATEGORY_MAP } from "@/data/categories";
import { useGameStore } from "@/store/gameStore";
import type { Category, CustomQuestion, PromptType } from "@/types";

export default function CustomQuestionsPage() {
  const hasHydrated = useGameStore((s) => s.hasHydrated);
  const customQuestions = useGameStore((s) => s.customQuestions);
  const addCustomQuestion = useGameStore((s) => s.addCustomQuestion);
  const updateCustomQuestion = useGameStore((s) => s.updateCustomQuestion);
  const deleteCustomQuestion = useGameStore((s) => s.deleteCustomQuestion);
  const appReducedMotion = useGameStore((s) => s.reducedMotion);
  const prefersReduced = useReducedMotion();
  const isReduced = Boolean(prefersReduced || appReducedMotion);

  const [type, setType] = useState<PromptType>("truth");
  const [category, setCategory] = useState<Category>("funny");
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [filterCategory, setFilterCategory] = useState<Category | "all">("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [editType, setEditType] = useState<PromptType>("truth");
  const [editCategory, setEditCategory] = useState<Category>("funny");

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (trimmed.length < 8) {
      setError("Write at least 8 characters.");
      return;
    }
    if (trimmed.length > 220) {
      setError("Keep it under 220 characters.");
      return;
    }
    addCustomQuestion(type, category, trimmed);
    setText("");
    setError(null);
  };

  const beginEdit = (q: CustomQuestion) => {
    setEditingId(q.id);
    setEditDraft(q.text);
    setEditType(q.type);
    setEditCategory(q.category);
  };

  const saveEdit = (id: string) => {
    const trimmed = editDraft.trim();
    if (trimmed.length < 8 || trimmed.length > 220) return;
    updateCustomQuestion(id, {
      type: editType,
      category: editCategory,
      text: trimmed,
    });
    setEditingId(null);
  };

  const visible =
    filterCategory === "all"
      ? customQuestions
      : customQuestions.filter((q) => q.category === filterCategory);

  return (
    <main className="relative min-h-dvh px-4 py-6 sm:py-10">
      <Background />

      <div className="mx-auto w-full max-w-2xl">
        <header className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-white/10 bg-white/[0.05] px-3.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
          >
            ← Home
          </Link>
          <Link
            href="/game"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-fuchsia-400/35 bg-fuchsia-500/20 px-4 text-sm font-bold text-fuchsia-100 transition hover:bg-fuchsia-500/30"
          >
            Go to Game 🍾
          </Link>
        </header>

        <motion.div
          initial={isReduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 rounded-3xl border border-white/15 bg-white/[0.05] p-5 backdrop-blur-xl shadow-2xl sm:p-7"
        >
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            ⭐ My Questions
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Custom truths &amp; dares are saved locally and automatically mixed
            into play (~1 in 4 turns) for matching categories. Tip: use{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-amber-200">
              {"{player}"}
            </code>{" "}
            to target another random player!
          </p>

          {/* Add custom question form */}
          <form onSubmit={handleAdd} className="mt-5 space-y-3">
            <div className="flex flex-wrap gap-2">
              <div className="inline-flex rounded-xl border border-white/15 bg-black/40 p-1">
                {(["truth", "dare"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`min-h-[38px] rounded-lg px-4 text-xs font-extrabold uppercase tracking-wider transition ${
                      type === t
                        ? t === "truth"
                          ? "bg-cyan-500 text-slate-950"
                          : "bg-rose-500 text-white"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                aria-label="Category"
                className="min-h-[44px] flex-1 rounded-xl border border-white/15 bg-black/50 px-3 text-sm font-semibold text-white focus:border-fuchsia-400 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id} className="bg-[#120c24]">
                    {cat.icon} {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <textarea
              rows={2}
              maxLength={220}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (error) setError(null);
              }}
              placeholder={
                type === "truth"
                  ? "e.g., What is the funniest rumor {player} would believe about you?"
                  : "e.g., Give {player} a dramatic 10-second slow-motion high-five."
              }
              aria-label="Custom prompt text"
              className="w-full rounded-2xl border border-white/15 bg-black/40 p-3.5 text-sm text-white placeholder:text-slate-500 focus:border-fuchsia-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-400/30"
            />

            <div className="flex items-center justify-between gap-3">
              {error ? (
                <p role="alert" className="text-xs font-medium text-rose-300">
                  {error}
                </p>
              ) : (
                <span className="text-xs text-slate-400">
                  {text.trim().length} / 220
                </span>
              )}

              <button
                type="submit"
                className="min-h-[46px] rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-6 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-105 active:scale-95"
              >
                Save Question +
              </button>
            </div>
          </form>
        </motion.div>

        {/* Saved Questions List */}
        <section className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-white">
              Saved ({hasHydrated ? customQuestions.length : 0})
            </h2>

            <select
              value={filterCategory}
              onChange={(e) =>
                setFilterCategory(e.target.value as Category | "all")
              }
              aria-label="Filter saved questions by category"
              className="min-h-[40px] rounded-xl border border-white/15 bg-black/50 px-3 text-xs font-semibold text-slate-200 focus:outline-none"
            >
              <option value="all" className="bg-[#120c24]">
                All Categories
              </option>
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-[#120c24]">
                  {cat.icon} {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-3 space-y-2.5">
            {!hasHydrated ? (
              <p className="py-8 text-center text-sm text-slate-400">
                Loading your questions...
              </p>
            ) : visible.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center text-sm text-slate-400">
                No custom questions in this view yet. Add one above!
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {visible.map((q) => {
                  const meta = CATEGORY_MAP[q.category];
                  const isEditing = editingId === q.id;
                  return (
                    <motion.div
                      key={q.id}
                      layout={!isReduced}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.94 }}
                      className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-md"
                    >
                      {isEditing ? (
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap gap-2">
                            <select
                              value={editType}
                              onChange={(e) =>
                                setEditType(e.target.value as PromptType)
                              }
                              className="min-h-[38px] rounded-xl border border-white/15 bg-black/50 px-2.5 text-xs font-bold uppercase text-white"
                            >
                              <option value="truth" className="bg-[#120c24]">
                                Truth
                              </option>
                              <option value="dare" className="bg-[#120c24]">
                                Dare
                              </option>
                            </select>
                            <select
                              value={editCategory}
                              onChange={(e) =>
                                setEditCategory(e.target.value as Category)
                              }
                              className="min-h-[38px] rounded-xl border border-white/15 bg-black/50 px-2.5 text-xs font-semibold text-white"
                            >
                              {CATEGORIES.map((cat) => (
                                <option
                                  key={cat.id}
                                  value={cat.id}
                                  className="bg-[#120c24]"
                                >
                                  {cat.icon} {cat.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <textarea
                            rows={2}
                            maxLength={220}
                            value={editDraft}
                            onChange={(e) => setEditDraft(e.target.value)}
                            className="w-full rounded-xl border border-fuchsia-400/50 bg-black/60 p-2.5 text-sm text-white focus:outline-none"
                          />

                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="min-h-[38px] rounded-xl border border-white/15 px-3 text-xs font-semibold text-slate-300"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => saveEdit(q.id)}
                              className="min-h-[38px] rounded-xl bg-emerald-500 px-4 text-xs font-bold text-slate-950"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase ${
                                  q.type === "truth"
                                    ? "bg-cyan-500/20 text-cyan-200"
                                    : "bg-rose-500/20 text-rose-200"
                                }`}
                              >
                                {q.type}
                              </span>
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                              >
                                {meta.icon} {meta.label}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => beginEdit(q)}
                                className="min-h-[36px] rounded-lg border border-white/10 bg-white/5 px-2.5 text-xs font-semibold text-slate-200 hover:bg-white/15"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteCustomQuestion(q.id)}
                                className="min-h-[36px] rounded-lg border border-rose-400/20 bg-rose-500/10 px-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/25"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                          <p className="mt-2.5 text-sm leading-relaxed text-white">
                            {q.text}
                          </p>
                        </>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
