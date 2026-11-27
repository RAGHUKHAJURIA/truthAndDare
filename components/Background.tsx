"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useGameStore } from "@/store/gameStore";

interface BackgroundProps {
  accentGlow?: string;
}

const FLOATING_SPARKS = [
  { left: "14%", top: "22%", delay: 0, duration: 5.2, size: 4 },
  { left: "82%", top: "18%", delay: 1.1, duration: 6.1, size: 5 },
  { left: "26%", top: "72%", delay: 2.0, duration: 5.8, size: 4 },
  { left: "74%", top: "68%", delay: 0.7, duration: 6.6, size: 5 },
  { left: "48%", top: "14%", delay: 1.6, duration: 5.5, size: 3 },
  { left: "90%", top: "48%", delay: 2.4, duration: 6.2, size: 4 },
  { left: "10%", top: "52%", delay: 0.4, duration: 6.0, size: 3 },
] as const;

export function Background({ accentGlow }: BackgroundProps) {
  const prefersReduced = useReducedMotion();
  const appReducedMotion = useGameStore((s) => s.reducedMotion);
  const isReduced = Boolean(prefersReduced || appReducedMotion);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#07050f]"
    >
      {/* Base deep radial gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 0%, rgba(88, 28, 135, 0.42) 0%, rgba(30, 27, 75, 0.34) 40%, rgba(7, 5, 15, 1) 84%)",
        }}
      />

      {/* Dynamic category tint */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background: accentGlow
            ? `radial-gradient(circle at 50% 45%, ${accentGlow} 0%, transparent 62%)`
            : "none",
          opacity: accentGlow ? 0.68 : 0,
        }}
      />

      {/* Ambient floating orbs (transform + opacity only for 60fps) */}
      <motion.div
        className="absolute -left-24 top-16 h-72 w-72 rounded-full bg-fuchsia-600/20 blur-3xl sm:h-96 sm:w-96"
        animate={
          isReduced
            ? undefined
            : {
                x: [0, 34, -18, 0],
                y: [0, 26, -18, 0],
                opacity: [0.35, 0.58, 0.35],
              }
        }
        transition={{
          duration: 16,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className="absolute -right-20 bottom-12 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl sm:h-96 sm:w-96"
        animate={
          isReduced
            ? undefined
            : {
                x: [0, -30, 18, 0],
                y: [0, -24, 16, 0],
                opacity: [0.3, 0.52, 0.3],
              }
        }
        transition={{
          duration: 19,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className="absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 rounded-full bg-cyan-500/10 blur-3xl sm:h-80 sm:w-80"
        animate={
          isReduced
            ? undefined
            : {
                scale: [0.95, 1.12, 0.95],
                opacity: [0.2, 0.4, 0.2],
              }
        }
        transition={{
          duration: 13,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Lightweight twinkling ambient sparks */}
      {!isReduced &&
        FLOATING_SPARKS.map((spark, idx) => (
          <motion.span
            key={idx}
            className="absolute rounded-full bg-white/80 shadow-[0_0_8px_rgba(244,114,182,0.8)]"
            style={{
              left: spark.left,
              top: spark.top,
              width: spark.size,
              height: spark.size,
            }}
            animate={{
              y: [0, -14, 0],
              opacity: [0.15, 0.85, 0.15],
              scale: [0.8, 1.25, 0.8],
            }}
            transition={{
              duration: spark.duration,
              delay: spark.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}

      {/* Subtle dot grid texture overlay */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
    </div>
  );
}
