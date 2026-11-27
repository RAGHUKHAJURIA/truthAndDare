"use client";

import React, {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Background } from "@/components/Background";
import { ChoiceButtons } from "@/components/ChoiceButtons";
import { PlayerCircle } from "@/components/PlayerCircle";
import { PromptCard } from "@/components/PromptCard";
import { CATEGORY_MAP } from "@/data/categories";
import { usePromptQueue } from "@/hooks/usePromptQueue";
import { useSound } from "@/hooks/useSound";
import { computeNextSpin } from "@/lib/spin-math";
import { useGameStore } from "@/store/gameStore";
import type { PromptType } from "@/types";

// Code-split heavy overlays & winner celebration screen
const Scoreboard = dynamic(
  () => import("@/components/Scoreboard").then((m) => m.Scoreboard),
  { ssr: false }
);
const SettingsPanel = dynamic(
  () => import("@/components/SettingsPanel").then((m) => m.SettingsPanel),
  { ssr: false }
);
const WinnerScreen = dynamic(
  () => import("@/components/WinnerScreen").then((m) => m.WinnerScreen),
  { ssr: false }
);

interface ErrorBoundaryState {
  hasError: boolean;
}

class GameErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="relative flex min-h-dvh flex-col items-center justify-center p-6 text-center">
          <Background />
          <div className="max-w-sm rounded-3xl border border-rose-400/30 bg-[#150e28] p-6 shadow-2xl">
            <h1 className="font-display text-2xl font-extrabold text-white">
              Something tripped up
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              Don&apos;t worry — your players and scores are saved locally.
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="mt-5 min-h-[46px] w-full rounded-2xl bg-fuchsia-500 px-4 py-2.5 text-sm font-bold text-white"
            >
              Recover Game
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

function GameArena() {
  const router = useRouter();
  const hasHydrated = useGameStore((s) => s.hasHydrated);
  const players = useGameStore((s) => s.players);
  const selectedCategories = useGameStore((s) => s.selectedCategories);
  const currentPlayerId = useGameStore((s) => s.currentPlayerId);
  const lastPlayerId = useGameStore((s) => s.lastPlayerId);
  const turnPhase = useGameStore((s) => s.turnPhase);
  const bottleAngle = useGameStore((s) => s.bottleAngle);
  const spinDurationMs = useGameStore((s) => s.spinDurationMs);
  const activeCard = useGameStore((s) => s.activeCard);
  const swappedThisTurn = useGameStore((s) => s.swappedThisTurn);
  const gameEnded = useGameStore((s) => s.gameEnded);
  const appReducedMotion = useGameStore((s) => s.reducedMotion);

  const startSpin = useGameStore((s) => s.startSpin);
  const finishSpin = useGameStore((s) => s.finishSpin);
  const revealCard = useGameStore((s) => s.revealCard);
  const completeCard = useGameStore((s) => s.completeCard);
  const prepareNextSpin = useGameStore((s) => s.prepareNextSpin);
  const endGame = useGameStore((s) => s.endGame);
  const playAgain = useGameStore((s) => s.playAgain);
  const stopAndExitGame = useGameStore((s) => s.stopAndExitGame);

  const prefersReduced = useReducedMotion();
  const isReduced = Boolean(prefersReduced || appReducedMotion);

  const { drawPromptCard, isPrefetching } = usePromptQueue(true);
  const { play } = useSound();

  const [scoreboardOpen, setScoreboardOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [exitModalOpen, setExitModalOpen] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const spinTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current) clearTimeout(spinTimerRef.current);
    };
  }, []);

  const currentPlayer =
    players.find((p) => p.id === currentPlayerId) ?? null;

  const canSpin =
    players.length >= 2 &&
    !gameEnded &&
    (turnPhase === "idle" || turnPhase === "turn_complete");

  const handleSpin = useCallback(() => {
    if (!canSpin) return;

    const result = computeNextSpin(players, lastPlayerId, bottleAngle);
    const effectiveDuration = isReduced ? 320 : result.durationMs;

    startSpin(result.targetPlayerId, result.nextAngle, effectiveDuration);
    play("spin");

    if (spinTimerRef.current) clearTimeout(spinTimerRef.current);
    spinTimerRef.current = setTimeout(() => {
      finishSpin();
      play("reveal");
    }, effectiveDuration);
  }, [
    bottleAngle,
    canSpin,
    finishSpin,
    isReduced,
    lastPlayerId,
    play,
    players,
    startSpin,
  ]);

  // Keyboard support: Space or Enter spins when ready & no modal open
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (scoreboardOpen || settingsOpen || exitModalOpen || gameEnded) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.tagName === "BUTTON")
      ) {
        return;
      }
      if ((e.key === " " || e.key === "Enter") && canSpin) {
        e.preventDefault();
        handleSpin();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [canSpin, exitModalOpen, gameEnded, handleSpin, scoreboardOpen, settingsOpen]);

  const handleStopAndExit = () => {
    if (spinTimerRef.current) {
      clearTimeout(spinTimerRef.current);
      spinTimerRef.current = null;
    }
    setIsExiting(true);
    setExitModalOpen(false);
    stopAndExitGame();
    router.replace("/");
  };

  const handleChooseType = (type: PromptType) => {
    if (!currentPlayer) return;
    const card = drawPromptCard(type, currentPlayer);
    revealCard(card, false);
    play("reveal");
  };

  const handleDone = async () => {
    completeCard("done");
    play("done");
    if (!isReduced) {
      try {
        const confettiModule = await import("canvas-confetti");
        void confettiModule.default({
          particleCount: 42,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch {
        // Ignore confetti load error
      }
    }
  };

  const handleSkip = () => {
    completeCard("skip");
    play("skip");
  };

  const handleSwap = () => {
    if (!activeCard || !currentPlayer || swappedThisTurn) return;
    const replacement = drawPromptCard(
      activeCard.type,
      currentPlayer,
      activeCard.rawText
    );
    revealCard(replacement, true);
    play("reveal");
  };

  // Shift background tint subtly to match active card's category
  const activeGlow = activeCard
    ? CATEGORY_MAP[activeCard.category].glowRgba
    : undefined;

  if (!hasHydrated || isExiting) {
    return (
      <main className="relative flex min-h-dvh items-center justify-center p-6">
        <Background />
        <p className="text-sm font-medium text-slate-300">
          {isExiting ? "Returning home..." : "Setting up the circle..."}
        </p>
      </main>
    );
  }

  if (players.length < 2) {
    return (
      <main className="relative flex min-h-dvh flex-col items-center justify-center p-6 text-center">
        <Background />
        <div className="max-w-sm rounded-3xl border border-white/15 bg-white/[0.05] p-6 backdrop-blur-xl shadow-2xl">
          <p className="text-4xl" aria-hidden="true">
            👥
          </p>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-white">
            Need at Least 2 Players
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Add your group first before spinning the bottle!
          </p>
          <Link
            href="/setup"
            className="mt-5 flex min-h-[48px] w-full items-center justify-center rounded-2xl bg-gradient-to-r from-fuchsia-500 to-purple-600 px-5 font-bold text-white shadow-lg"
          >
            Go to Player Setup →
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="relative flex min-h-dvh flex-col px-3 pb-8 pt-4 sm:px-6">
      <Background accentGlow={activeGlow} />

      {/* Top Navigation & Controls */}
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Link
            href="/categories"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-white/10 bg-white/[0.06] px-3 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:bg-white/15 sm:text-sm"
          >
            ← Modes
          </Link>
          <div className="hidden items-center gap-1 sm:flex">
            {selectedCategories.slice(0, 3).map((catId) => {
              const meta = CATEGORY_MAP[catId];
              return (
                <span
                  key={catId}
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                >
                  {meta.icon} {meta.label}
                </span>
              );
            })}
            {selectedCategories.length > 3 && (
              <span className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-xs text-slate-300">
                +{selectedCategories.length - 3}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isPrefetching && (
            <span
              className="hidden rounded-full border border-fuchsia-400/25 bg-fuchsia-500/10 px-2.5 py-1 text-[11px] font-medium text-fuchsia-200 md:inline-flex"
              aria-live="polite"
            >
              ✨ Refilling deck
            </span>
          )}
          <button
            type="button"
            onClick={() => setScoreboardOpen(true)}
            aria-label="Open scoreboard"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.07] px-3.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/15 sm:text-sm"
          >
            🏆 <span className="hidden xs:inline">Scores</span>
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Open settings"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/15 bg-white/[0.07] px-3 text-base text-white backdrop-blur-md transition hover:bg-white/15"
          >
            ⚙️
          </button>
          <button
            type="button"
            onClick={() => setExitModalOpen(true)}
            aria-label="Stop and exit game"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3 text-xs font-bold text-rose-200 backdrop-blur-md transition hover:bg-rose-500/25 active:scale-95 sm:px-3.5 sm:text-sm"
          >
            <span aria-hidden="true">⏹</span>
            <span>Stop &amp; Exit</span>
          </button>
        </div>
      </header>

      {/* Main Play Area */}
      <div className="mx-auto mt-3 flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-5">
        {gameEnded ? (
          <WinnerScreen onPlayAgain={playAgain} />
        ) : (
          <>
            {/* Player Circle + Center Bottle */}
            <PlayerCircle
              players={players}
              currentPlayerId={currentPlayerId}
              turnPhase={turnPhase}
              bottleAngle={bottleAngle}
              spinDurationMs={spinDurationMs}
              onSpin={handleSpin}
            />

            {/* Dynamic Turn Stage */}
            <div className="flex min-h-[175px] w-full items-start justify-center px-1">
              <AnimatePresence mode="wait">
                {(turnPhase === "idle" || turnPhase === "turn_complete") && (
                  <motion.div
                    key={turnPhase}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="flex w-full max-w-sm flex-col items-center text-center"
                  >
                    {turnPhase === "turn_complete" && (
                      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-emerald-300">
                        Round recorded! Ready for the next spin
                      </p>
                    )}
                    <motion.button
                      type="button"
                      whileHover={isReduced ? undefined : { scale: 1.025, y: -2 }}
                      whileTap={isReduced ? undefined : { scale: 0.96 }}
                      transition={{ type: "spring", stiffness: 420, damping: 22 }}
                      onClick={() => {
                        if (turnPhase === "turn_complete") {
                          prepareNextSpin();
                        }
                        handleSpin();
                      }}
                      className="min-h-[56px] w-full rounded-2xl bg-gradient-to-r from-fuchsia-500 via-purple-600 to-indigo-600 px-8 py-3.5 font-display text-lg font-extrabold text-white shadow-xl shadow-fuchsia-500/25 transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-300"
                    >
                      {turnPhase === "turn_complete"
                        ? "Next Spin 🎯"
                        : "Spin the Bottle 🍾"}
                    </motion.button>
                    <p className="mt-2 text-xs text-slate-400">
                      Tap the bottle, hit the button, or press Space
                    </p>
                  </motion.div>
                )}

                {turnPhase === "spinning" && (
                  <motion.div
                    key="spinning"
                    initial={isReduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                    animate={
                      isReduced
                        ? { opacity: 1 }
                        : { opacity: 1, scale: [1, 1.03, 1] }
                    }
                    exit={{ opacity: 0 }}
                    transition={
                      isReduced
                        ? { duration: 0.2 }
                        : { scale: { duration: 1.1, repeat: Infinity } }
                    }
                    className="flex items-center gap-2 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/15 px-5 py-2.5 text-sm font-semibold text-fuchsia-100 backdrop-blur-md shadow-lg"
                  >
                    <span aria-hidden="true">✨</span>
                    <span>Spinning the bottle...</span>
                  </motion.div>
                )}

                {turnPhase === "choosing" && currentPlayer && (
                  <ChoiceButtons
                    key="choosing"
                    playerName={currentPlayer.name}
                    onChoose={handleChooseType}
                  />
                )}

                {turnPhase === "revealed" && activeCard && (
                  <PromptCard
                    key={activeCard.id}
                    card={activeCard}
                    swappedThisTurn={swappedThisTurn}
                    onDone={handleDone}
                    onSkip={handleSkip}
                    onSwap={handleSwap}
                  />
                )}
              </AnimatePresence>
            </div>
          </>
        )}
      </div>

      {/* Slide-overs */}
      <Scoreboard
        open={scoreboardOpen}
        onClose={() => setScoreboardOpen(false)}
        onEndGame={endGame}
      />
      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />

      {/* Stop & Exit confirmation modal */}
      <AnimatePresence>
        {exitModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="exit-modal-title"
          >
            <motion.div
              initial={isReduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={isReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 8 }}
              transition={{ type: "spring", stiffness: 360, damping: 26 }}
              className="w-full max-w-sm rounded-3xl border border-rose-400/35 bg-[#160f29] p-6 text-center shadow-2xl"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-400/40 bg-rose-500/20 text-2xl">
                ⏹️
              </div>
              <h2
                id="exit-modal-title"
                className="mt-4 font-display text-xl font-extrabold text-white"
              >
                Stop &amp; Exit Game?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                This will end the current party, clear all players and scores,
                and return to the home screen for a fresh start.
              </p>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setExitModalOpen(false)}
                  className="min-h-[46px] flex-1 rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
                >
                  Keep Playing
                </button>
                <button
                  type="button"
                  onClick={handleStopAndExit}
                  className="min-h-[46px] flex-1 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-500/25 transition hover:brightness-110"
                >
                  Stop &amp; Exit
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default function GamePage() {
  return (
    <GameErrorBoundary>
      <GameArena />
    </GameErrorBoundary>
  );
}
