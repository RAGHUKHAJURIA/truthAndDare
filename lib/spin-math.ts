import type { Player } from "@/types";

export interface SpinResult {
  targetIndex: number;
  targetPlayerId: string;
  nextAngle: number;
  durationMs: number;
}

/**
 * Computes the clockwise angle (in degrees, where 0° = 12 o'clock / top)
 * for player `index` out of `totalPlayers`.
 * Matches PlayerCircle positioning:
 *   x = R * sin(angleRad)
 *   y = -R * cos(angleRad)
 */
export function getPlayerAngleDeg(index: number, totalPlayers: number): number {
  if (totalPlayers <= 0) return 0;
  return (index * 360) / totalPlayers;
}

/**
 * Computes responsive circle radius and avatar diameter based on viewport
 * dimensions and player count so 2..15 avatars never clip or overlap.
 */
export function computeCircleLayout(
  containerSize: number,
  playerCount: number
): { radius: number; avatarSize: number; bottleSize: number } {
  const safeSize = Math.max(260, containerSize);
  // Shrink avatar size smoothly as player count grows toward 15
  const maxAvatar = safeSize < 360 ? 50 : 62;
  const minAvatar = safeSize < 360 ? 34 : 42;
  const t = Math.max(0, Math.min(1, (playerCount - 2) / 13));
  const avatarSize = Math.round(maxAvatar - t * (maxAvatar - minAvatar));

  // Reserve outer padding for avatar + name pill + glow ring
  const outerMargin = avatarSize * 0.78 + 18;
  const maxAllowedRadius = safeSize / 2 - outerMargin;

  // Ensure adjacent avatars on the circumference don't collide:
  // chord length >= avatarSize + gap
  const minChord = avatarSize + 10;
  const minRadiusForChord =
    playerCount > 2
      ? minChord / (2 * Math.sin(Math.PI / playerCount))
      : safeSize * 0.28;

  const radius = Math.max(
    Math.min(maxAllowedRadius, Math.max(minRadiusForChord, safeSize * 0.34)),
    safeSize * 0.25
  );

  const bottleSize = Math.round(
    Math.max(76, Math.min(132, radius * 0.85))
  );

  return {
    radius: Math.round(radius),
    avatarSize,
    bottleSize,
  };
}

/**
 * Picks the next target player first, then calculates the exact cumulative
 * rotation angle so the bottle SVG (pointing straight UP at 0°) always lands
 * pointing at that player.
 *
 * Rules:
 * - Never pick the same player twice in a row (for 2 players, strictly alternate).
 * - Add 4 to 7 full clockwise rotations (1440°..2520°) from the current angle.
 * - Tiny organic offset inside the player's slice (±12% of slice width, capped at ±4°)
 *   keeps spins lively without ever pointing near a neighbor.
 */
export function computeNextSpin(
  players: Player[],
  lastPlayerId: string | null,
  currentAngle: number
): SpinResult {
  if (players.length === 0) {
    throw new Error("Cannot spin with zero players.");
  }

  let candidateIndices: number[];

  if (players.length === 1) {
    candidateIndices = [0];
  } else {
    candidateIndices = players
      .map((p, idx) => ({ id: p.id, idx }))
      .filter((entry) => entry.id !== lastPlayerId)
      .map((entry) => entry.idx);

    if (candidateIndices.length === 0) {
      candidateIndices = players.map((_, idx) => idx);
    }
  }

  const pickPos = Math.floor(Math.random() * candidateIndices.length);
  const targetIndex = candidateIndices[pickPos] ?? 0;
  const targetPlayer = players[targetIndex];
  if (!targetPlayer) {
    throw new Error("Target player index out of bounds.");
  }

  const sliceAngle = 360 / players.length;
  const exactTargetMod = getPlayerAngleDeg(targetIndex, players.length);

  // Small natural offset well inside the player's angular slice
  const maxJitter = Math.min(4, sliceAngle * 0.12);
  const jitter = (Math.random() * 2 - 1) * maxJitter;
  const desiredMod = (exactTargetMod + jitter + 360) % 360;

  // Normalize current angle to [0, 360) to find shortest positive delta forward
  const currentMod = ((currentAngle % 360) + 360) % 360;
  const forwardDelta = (desiredMod - currentMod + 360) % 360;

  // 4 to 7 full rotations
  const fullTurns = 4 + Math.floor(Math.random() * 4);
  const nextAngle = currentAngle + fullTurns * 360 + forwardDelta;

  // 3.1s to 3.9s deceleration depending on spin power
  const durationMs = 3100 + Math.round((fullTurns - 4) * 240 + Math.random() * 140);

  return {
    targetIndex,
    targetPlayerId: targetPlayer.id,
    nextAngle,
    durationMs,
  };
}
