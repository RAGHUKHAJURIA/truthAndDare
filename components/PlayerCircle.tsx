"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Bottle } from "@/components/Bottle";
import { PlayerAvatar } from "@/components/PlayerAvatar";
import { computeCircleLayout, getPlayerAngleDeg } from "@/lib/spin-math";
import { useGameStore } from "@/store/gameStore";
import type { Player, TurnPhase } from "@/types";

interface PlayerCircleProps {
  players: Player[];
  currentPlayerId: string | null;
  turnPhase: TurnPhase;
  bottleAngle: number;
  spinDurationMs: number;
  onSpin: () => void;
}

export function PlayerCircle({
  players,
  currentPlayerId,
  turnPhase,
  bottleAngle,
  spinDurationMs,
  onSpin,
}: PlayerCircleProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState(340);
  const prefersReduced = useReducedMotion();
  const appReducedMotion = useGameStore((s) => s.reducedMotion);
  const isReduced = Boolean(prefersReduced || appReducedMotion);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      const maxSquare = Math.min(rect.width, 460);
      if (maxSquare > 0) {
        setContainerSize(Math.round(maxSquare));
      }
    };

    updateSize();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateSize);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  const layout = useMemo(
    () => computeCircleLayout(containerSize, players.length),
    [containerSize, players.length]
  );

  // Precompute (x, y) offsets around center using trigonometry
  const positionedPlayers = useMemo(() => {
    return players.map((player, index) => {
      const angleDeg = getPlayerAngleDeg(index, players.length);
      const rad = (angleDeg * Math.PI) / 180;
      const x = Math.round(layout.radius * Math.sin(rad) * 100) / 100;
      const y = Math.round(-layout.radius * Math.cos(rad) * 100) / 100;
      return { player, x, y };
    });
  }, [players, layout.radius]);

  const isSpinning = turnPhase === "spinning";
  const hasSelection =
    currentPlayerId !== null &&
    (turnPhase === "choosing" ||
      turnPhase === "revealed" ||
      turnPhase === "turn_complete");
  const canSpin =
    players.length >= 2 &&
    (turnPhase === "idle" || turnPhase === "turn_complete");

  return (
    <div
      ref={containerRef}
      className="relative mx-auto flex w-full max-w-[460px] items-center justify-center"
      style={{ height: containerSize }}
    >
      {/* Subtle circular orbit ring */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full border bg-white/[0.02] shadow-inner"
        animate={{
          borderColor: isSpinning
            ? "rgba(232, 121, 249, 0.42)"
            : "rgba(255, 255, 255, 0.12)",
          scale: isSpinning && !isReduced ? [1, 1.02, 1] : 1,
        }}
        transition={{
          borderColor: { duration: 0.3 },
          scale: { duration: 0.8, repeat: isSpinning ? Infinity : 0 },
        }}
        style={{
          width: layout.radius * 2,
          height: layout.radius * 2,
        }}
      />

      {/* Players arranged around the perimeter */}
      {positionedPlayers.map(({ player, x, y }, index) => {
        const isSelected = hasSelection && player.id === currentPlayerId;
        const isDimmed = hasSelection && player.id !== currentPlayerId;

        return (
          <div
            key={player.id}
            className="absolute left-1/2 top-1/2"
            style={{
              transform: `translate(-50%, -50%) translate3d(${x}px, ${y}px, 0)`,
              zIndex: isSelected ? 20 : 10,
            }}
          >
            <motion.div
              initial={isReduced ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                delay: isReduced ? 0 : Math.min(index * 0.03, 0.35),
                type: "spring",
                stiffness: 320,
                damping: 22,
              }}
            >
              <PlayerAvatar
                player={player}
                size={layout.avatarSize}
                isSelected={isSelected}
                isDimmed={isDimmed}
              />
            </motion.div>
          </div>
        );
      })}

      {/* Center Bottle */}
      <div className="relative z-30 flex items-center justify-center">
        <Bottle
          angle={bottleAngle}
          durationMs={spinDurationMs}
          isSpinning={isSpinning}
          canSpin={canSpin}
          size={layout.bottleSize}
          onSpin={onSpin}
        />
      </div>
    </div>
  );
}
