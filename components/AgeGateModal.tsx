"use client";

import { AnimatePresence, motion } from "framer-motion";

interface AgeGateModalProps {
  open: boolean;
  categoryLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function AgeGateModal({
  open,
  categoryLabel,
  onConfirm,
  onCancel,
}: AgeGateModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="age-gate-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ type: "spring", stiffness: 360, damping: 26 }}
            className="w-full max-w-sm rounded-3xl border border-rose-400/35 bg-[#160f29] p-6 text-center shadow-2xl"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-400/40 bg-rose-500/20 text-3xl">
              🔞
            </div>
            <h2
              id="age-gate-title"
              className="mt-4 font-display text-xl font-extrabold text-white"
            >
              18+ Confirmation
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {categoryLabel
                ? `The "${categoryLabel}" mode contains mature, spicy, or adult-themed party prompts.`
                : "Hot, Extreme, and Adult modes contain mature, spicy, or adult-themed party prompts."}
              {" "}Please confirm that everyone playing is 18 or older and playing
              consensually.
            </p>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={onCancel}
                className="min-h-[46px] flex-1 rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
              >
                Keep it Mild
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="min-h-[46px] flex-1 rounded-2xl bg-gradient-to-r from-rose-500 to-fuchsia-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-500/25 transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
              >
                I&apos;m 18+ — Unlock
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
