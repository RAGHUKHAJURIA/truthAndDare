"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useGameStore } from "@/store/gameStore";

interface BottleProps {
  angle: number;
  durationMs: number;
  isSpinning: boolean;
  canSpin: boolean;
  size: number;
  onSpin: () => void;
}

export function Bottle({
  angle,
  durationMs,
  isSpinning,
  canSpin,
  size,
  onSpin,
}: BottleProps) {
  const prefersReduced = useReducedMotion();
  const appReducedMotion = useGameStore((s) => s.reducedMotion);
  const isReduced = Boolean(prefersReduced || appReducedMotion);

  return (
    <motion.button
      type="button"
      onClick={() => {
        if (canSpin && !isSpinning) onSpin();
      }}
      disabled={!canSpin || isSpinning}
      aria-label={isSpinning ? "Bottle spinning" : "Spin the bottle"}
      style={{ width: size, height: size }}
      className="relative flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-4 focus-visible:ring-offset-[#07050f] disabled:cursor-default"
      whileHover={canSpin && !isSpinning && !isReduced ? { scale: 1.06 } : undefined}
      whileTap={canSpin && !isSpinning && !isReduced ? { scale: 0.94 } : undefined}
    >
      {/* Ready-to-spin subtle pulse ring OR spinning energy ring */}
      {!isReduced && canSpin && !isSpinning && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2 rounded-full border border-fuchsia-400/35"
          animate={{ scale: [0.95, 1.12, 0.95], opacity: [0.25, 0.6, 0.25] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
      {!isReduced && isSpinning && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 rounded-full border-2 border-cyan-300/45"
          animate={{ scale: [0.92, 1.16, 0.92], opacity: [0.7, 0.2, 0.7] }}
          transition={{ duration: 0.7, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      {/* Subtle floor shadow */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-2 rounded-full bg-black/50 blur-md"
        animate={{
          scale: isSpinning ? [1, 1.08, 1] : 1,
          opacity: isSpinning ? 0.7 : 0.45,
        }}
        transition={{ duration: 0.6 }}
      />

      {/* Center rotating bottle (0deg points straight UP / 12 o'clock) */}
      <motion.div
        className="relative flex h-full w-full items-center justify-center"
        style={{ willChange: isSpinning ? "transform" : "auto" }}
        animate={{ rotate: angle }}
        transition={
          isReduced
            ? { duration: 0.3, ease: "easeOut" }
            : {
                duration: durationMs / 1000,
                // Slight overshoot > 1 on Y2 yields realistic settle wobble at stop
                ease: [0.12, 0.86, 0.22, 1.03],
              }
        }
      >
        <svg
          viewBox="0 0 120 120"
          className="h-full w-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.6)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient
              id="bottleGlass"
              x1="40"
              y1="8"
              x2="82"
              y2="112"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="45%" stopColor="#059669" />
              <stop offset="100%" stopColor="#064e3b" />
            </linearGradient>
            <linearGradient
              id="bottleHighlight"
              x1="46"
              y1="20"
              x2="58"
              y2="104"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="rgba(255,255,255,0.65)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.05)" />
            </linearGradient>
            <linearGradient
              id="bottleCap"
              x1="50"
              y1="4"
              x2="70"
              y2="20"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#f472b6" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>

          {/* Subtle pointer glow at tip */}
          <circle cx="60" cy="10" r="8" fill="rgba(244, 114, 182, 0.28)" />

          {/* Bottle silhouette pointing UP */}
          <path
            d="M54 14C54 11.5 56 10 60 10C64 10 66 11.5 66 14V27C66 32 72 37 74 44C76 51 77 58 77 68V97C77 104 71.5 109 64.5 109H55.5C48.5 109 43 104 43 97V68C43 58 44 51 46 44C48 37 54 32 54 27V14Z"
            fill="url(#bottleGlass)"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="1.75"
          />

          {/* Liquid level inside bottle */}
          <path
            d="M45.5 66C52 63 68 69 74.5 66V96C74.5 102 70 106.5 64 106.5H56C50 106.5 45.5 102 45.5 96V66Z"
            fill="rgba(16, 185, 129, 0.45)"
          />

          {/* Cap / pointer nose */}
          <rect
            x="52.5"
            y="8"
            width="15"
            height="10"
            rx="3.5"
            fill="url(#bottleCap)"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="1.2"
          />

          {/* Center label crest */}
          <rect
            x="47.5"
            y="57"
            width="25"
            height="26"
            rx="5"
            fill="rgba(15, 10, 30, 0.72)"
            stroke="rgba(244, 114, 182, 0.6)"
            strokeWidth="1.2"
          />
          <path
            d="M60 63L65 70H55L60 63Z"
            fill="#f472b6"
          />
          <circle cx="60" cy="75.5" r="2.2" fill="#e2e8f0" />

          {/* Glass specular gloss */}
          <path
            d="M50 47C48.5 54 48 63 48 93"
            stroke="url(#bottleHighlight)"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M56.5 22V32"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>
    </motion.button>
  );
}
