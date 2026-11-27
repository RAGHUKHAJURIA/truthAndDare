"use client";

import { motion, useReducedMotion } from "framer-motion";
import { getPlayerInitials, getPlayerScore } from "@/lib/utils";
import { useGameStore } from "@/store/gameStore";
import type { Player } from "@/types";

interface PlayerAvatarProps {
  player: Player;
  size: number;
  isSelected: boolean;
  isDimmed: boolean;
}

export function PlayerAvatar({
  player,
  size,
  isSelected,
  isDimmed,
}: PlayerAvatarProps) {
  const prefersReduced = useReducedMotion();
  const appReducedMotion = useGameStore((s) => s.reducedMotion);
  const isReduced = Boolean(prefersReduced || appReducedMotion);
  const score = getPlayerScore(player);

  return (
    <motion.div
      className="relative flex flex-col items-center select-none"
      animate={{
        scale: isSelected ? (isReduced ? 1.06 : [1.08, 1.16, 1.08]) : 1,
        opacity: isDimmed ? 0.48 : 1,
      }}
      transition={
        isSelected && !isReduced
          ? {
              scale: { duration: 1.5, repeat: Infinity, ease: "easeInOut" },
              opacity: { duration: 0.25 },
            }
          : { duration: 0.25 }
      }
    >
      {/* Glow ring for active player */}
      {isSelected && (
        <span
          aria-hidden="true"
          className="absolute -inset-1.5 rounded-full blur-md"
          style={{
            backgroundColor: player.color,
            opacity: 0.65,
            width: size + 12,
            height: size + 12,
          }}
        />
      )}

      {/* Initials bubble */}
      <div
        style={{
          width: size,
          height: size,
          backgroundColor: player.color,
          boxShadow: isSelected
            ? `0 0 0 3px #ffffff, 0 0 22px ${player.color}`
            : "0 4px 12px rgba(0,0,0,0.45)",
        }}
        className="relative flex items-center justify-center rounded-full border-2 border-white/30 font-display font-bold text-white transition-shadow"
      >
        <span style={{ fontSize: Math.max(12, Math.round(size * 0.34)) }}>
          {getPlayerInitials(player.name)}
        </span>

        {score > 0 && (
          <span
            className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border border-white/25 bg-[#0f0a1e] px-1 text-[10px] font-bold text-amber-300 shadow"
            title={`${score} points`}
          >
            {score}
          </span>
        )}
      </div>

      {/* Name pill */}
      <span
        className={`mt-1 max-w-[78px] truncate rounded-full px-2 py-0.5 text-center text-[11px] font-semibold leading-tight backdrop-blur-md sm:max-w-[94px] sm:text-xs ${
          isSelected
            ? "bg-white text-slate-950 shadow-md"
            : "bg-black/60 text-white/90 border border-white/10"
        }`}
      >
        {player.name}
      </span>
    </motion.div>
  );
}
