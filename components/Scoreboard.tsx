"use client";

import { AnimatePresence, motion } from "framer-motion";
import { getPlayerInitials, getPlayerScore } from "@/lib/utils";
import { useGameStore } from "@/store/gameStore";

interface ScoreboardProps {
  open: boolean;
  onClose: () => void;
  onEndGame: () => void;
}

export function Scoreboard({ open, onClose, onEndGame }: ScoreboardProps) {
  const players = useGameStore((s) => s.players);

  const ranked = [...players].sort((a, b) => {
    const diff = getPlayerScore(b) - getPlayerScore(a);
    if (diff !== 0) return diff;
    return a.skips - b.skips;
  });

  return (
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
            aria-label="Scoreboard"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h2 className="font-display text-xl font-extrabold text-white">
                  Scoreboard
                </h2>
                <p className="text-xs text-slate-400">
                  Dare = 2 pts · Truth = 1 pt · Skip = 0 pts
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close scoreboard"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-lg text-slate-200 transition hover:bg-white/15"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 flex-1 space-y-2.5 overflow-y-auto pr-1">
              {ranked.map((player, index) => {
                const pts = getPlayerScore(player);
                return (
                  <div
                    key={player.id}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="w-5 text-center text-xs font-bold text-slate-400">
                        {index === 0 ? "👑" : `#${index + 1}`}
                      </span>
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 font-display text-sm font-bold text-white"
                        style={{ backgroundColor: player.color }}
                      >
                        {getPlayerInitials(player.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-white">
                          {player.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {player.truthsDone}T · {player.daresDone}D ·{" "}
                          {player.skips} skips
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 rounded-xl bg-amber-400/15 px-3 py-1.5 text-right border border-amber-400/30">
                      <span className="font-display text-base font-extrabold text-amber-300">
                        {pts}
                      </span>
                      <span className="ml-1 text-[11px] text-amber-200/80">
                        pts
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEndGame();
                }}
                className="min-h-[48px] w-full rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-3 font-display text-base font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-105 active:scale-[0.98]"
              >
                🏆 End Game &amp; Crown Winner
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
