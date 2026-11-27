"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Background } from "@/components/Background";
import { useGameStore } from "@/store/gameStore";

const HERO_FEATURES = [
  { value: "2–15", label: "Players", icon: "👥" },
  { value: "7", label: "Party Modes", icon: "🎭" },
  { value: "✨ AI", label: "Instant Deck", icon: "⚡" },
] as const;

export default function HomePage() {
  const players = useGameStore((s) => s.players);
  const hasHydrated = useGameStore((s) => s.hasHydrated);
  const customCount = useGameStore((s) => s.customQuestions.length);
  const appReducedMotion = useGameStore((s) => s.reducedMotion);
  const prefersReduced = useReducedMotion();
  const isReduced = Boolean(prefersReduced || appReducedMotion);

  const canResume = hasHydrated && players.length >= 2;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: isReduced
        ? { duration: 0.25 }
        : { staggerChildren: 0.08, delayChildren: 0.05 },
    },
  };

  const itemVariants = {
    hidden: isReduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.97 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: isReduced
        ? { duration: 0.2 }
        : { type: "spring" as const, stiffness: 300, damping: 24 },
    },
  };

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <Background />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md text-center"
      >
        {/* Multi-layered animated hero emblem */}
        <motion.div
          variants={itemVariants}
          className="relative mx-auto mb-7 flex h-28 w-28 items-center justify-center"
        >
          {/* Pulsing neon halo ring */}
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-fuchsia-400/35 bg-fuchsia-500/10"
            animate={
              isReduced
                ? undefined
                : {
                    scale: [1, 1.18, 1],
                    opacity: [0.45, 0.15, 0.45],
                  }
            }
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Orbiting accent sparkles */}
          {!isReduced && (
            <motion.div
              aria-hidden="true"
              className="absolute inset-0"
              animate={{ rotate: 360 }}
              transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
            >
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 text-sm">
                ✨
              </span>
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-xs">
                🔥
              </span>
            </motion.div>
          )}

          {/* Floating bottle badge */}
          <motion.div
            animate={
              isReduced
                ? undefined
                : {
                    rotate: [0, 8, -8, 0],
                    y: [0, -6, 0],
                  }
            }
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-white/25 bg-gradient-to-br from-fuchsia-500/35 via-purple-600/25 to-cyan-500/25 p-5 shadow-glow backdrop-blur-xl"
          >
            <span className="text-5xl" aria-hidden="true">
              🍾
            </span>
          </motion.div>
        </motion.div>

        <motion.div variants={itemVariants}>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/35 bg-fuchsia-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-fuchsia-200 shadow-sm">
            Pass &amp; Play Party Edition
          </span>
        </motion.div>

        <motion.h1
          variants={itemVariants}
          className="mt-4 font-display text-5xl font-extrabold tracking-tight text-white sm:text-6xl"
        >
          Truth{" "}
          <span className="bg-gradient-to-r from-fuchsia-400 via-pink-300 to-cyan-300 bg-clip-text text-transparent">
            or
          </span>{" "}
          Dare
        </motion.h1>

        <motion.p
          variants={itemVariants}
          className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-slate-300 sm:text-base"
        >
          Gather 2 to 15 friends, spin the bottle, and let instant AI prompts,
          spicy party modes, and custom dares light up the night.
        </motion.p>

        {/* Primary CTA */}
        <motion.div variants={itemVariants} className="mt-8 flex flex-col gap-3">
          <motion.div
            whileHover={isReduced ? undefined : { scale: 1.02, y: -2 }}
            whileTap={isReduced ? undefined : { scale: 0.97 }}
            transition={{ type: "spring", stiffness: 420, damping: 22 }}
          >
            <Link
              href="/setup"
              className="relative flex min-h-[56px] w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-r from-fuchsia-500 via-purple-600 to-indigo-600 px-6 py-3.5 font-display text-lg font-extrabold text-white shadow-xl shadow-fuchsia-500/30 transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-300"
            >
              {!isReduced && (
                <motion.span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 w-24 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                  animate={{ x: ["-160%", "420%"] }}
                  transition={{
                    duration: 3.2,
                    repeat: Infinity,
                    repeatDelay: 1.8,
                    ease: "easeInOut",
                  }}
                />
              )}
              <span className="relative">Start Game 🎉</span>
            </Link>
          </motion.div>

          {canResume && (
            <motion.div
              whileHover={isReduced ? undefined : { scale: 1.015 }}
              whileTap={isReduced ? undefined : { scale: 0.98 }}
            >
              <Link
                href="/game"
                className="flex min-h-[50px] w-full items-center justify-center rounded-2xl border border-emerald-400/35 bg-emerald-500/15 px-5 py-3 text-sm font-bold text-emerald-200 backdrop-blur-md transition hover:bg-emerald-500/25"
              >
                Resume with {players.length} Players →
              </Link>
            </motion.div>
          )}

          <motion.div
            whileHover={isReduced ? undefined : { scale: 1.015 }}
            whileTap={isReduced ? undefined : { scale: 0.98 }}
          >
            <Link
              href="/custom"
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.06] px-5 py-3 text-sm font-semibold text-slate-200 backdrop-blur-md transition hover:bg-white/[0.12]"
            >
              <span>⭐ My Questions</span>
              {hasHydrated && customCount > 0 && (
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs font-bold text-white">
                  {customCount}
                </span>
              )}
            </Link>
          </motion.div>
        </motion.div>

        {/* Highlights row */}
        <motion.div
          variants={itemVariants}
          className="mt-8 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-xs text-slate-300 backdrop-blur-md"
        >
          {HERO_FEATURES.map((feat, idx) => (
            <motion.div
              key={feat.label}
              whileHover={isReduced ? undefined : { y: -2 }}
              className={
                idx === 1 ? "border-x border-white/10 px-1" : "px-1"
              }
            >
              <p className="font-display text-base font-bold text-white">
                {feat.value}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-300">{feat.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </main>
  );
}
