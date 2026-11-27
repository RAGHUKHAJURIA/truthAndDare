import type { Player } from "@/types";

export const PLAYER_COLORS = [
  "#EC4899", // pink
  "#8B5CF6", // violet
  "#06B6D4", // cyan
  "#F59E0B", // amber
  "#10B981", // emerald
  "#EF4444", // rose/red
  "#3B82F6", // blue
  "#F97316", // orange
  "#14B8A6", // teal
  "#A855F7", // purple
  "#84CC16", // lime
  "#E879F9", // fuchsia
  "#38BDF8", // sky
  "#FB7185", // coral
  "#FACC15", // yellow
] as const;

export function createId(prefix = "id"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getPlayerInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) {
    return (parts[0] ?? "?").slice(0, 2).toUpperCase();
  }
  return `${(parts[0]?.[0] ?? "").toUpperCase()}${(parts[1]?.[0] ?? "").toUpperCase()}`;
}

export function pickNextPlayerColor(existingPlayers: Player[]): string {
  const used = new Set(existingPlayers.map((p) => p.color));
  const unused = PLAYER_COLORS.find((c) => !used.has(c));
  if (unused) return unused;
  return PLAYER_COLORS[existingPlayers.length % PLAYER_COLORS.length] ?? "#EC4899";
}

export function validatePlayerName(
  rawName: string,
  existingPlayers: Player[],
  ignorePlayerId?: string
): { valid: boolean; trimmed: string; error?: string } {
  const trimmed = rawName.trim().replace(/\s+/g, " ");
  if (trimmed.length === 0) {
    return { valid: false, trimmed, error: "Enter a player name." };
  }
  if (trimmed.length > 20) {
    return {
      valid: false,
      trimmed,
      error: "Name must be 20 characters or fewer.",
    };
  }
  const lower = trimmed.toLowerCase();
  const duplicate = existingPlayers.some(
    (p) => p.id !== ignorePlayerId && p.name.trim().toLowerCase() === lower
  );
  if (duplicate) {
    return {
      valid: false,
      trimmed,
      error: "That name is already taken.",
    };
  }
  return { valid: true, trimmed };
}

/**
 * Replaces every `{player}` placeholder with a randomly chosen OTHER player
 * (never `currentPlayerId`). Falls back gracefully if no other player exists.
 */
export function resolvePlayerPlaceholder(
  rawText: string,
  players: Player[],
  currentPlayerId: string
): string {
  if (!rawText.includes("{player}")) {
    return rawText;
  }

  const others = players.filter((p) => p.id !== currentPlayerId);
  if (others.length === 0) {
    return rawText.replace(/\{player\}/g, "someone in the room");
  }

  const chosen = others[Math.floor(Math.random() * others.length)];
  const replacement = chosen?.name ?? "someone in the room";
  return rawText.replace(/\{player\}/g, replacement);
}

export function getPlayerScore(player: Player): number {
  return player.daresDone * 2 + player.truthsDone * 1;
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function normalizePromptText(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ");
}
