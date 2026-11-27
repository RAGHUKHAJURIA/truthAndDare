export type Category =
  | "soft"
  | "funny"
  | "couples"
  | "hot"
  | "hard"
  | "extreme"
  | "adult";

export type PromptType = "truth" | "dare";

export type PromptSource = "ai" | "fallback" | "custom";

export interface Player {
  id: string;
  name: string;
  color: string;
  truthsDone: number;
  daresDone: number;
  skips: number;
}

export interface QueuedPrompt {
  id: string;
  type: PromptType;
  category: Category;
  text: string;
  source: PromptSource;
}

export interface CustomQuestion {
  id: string;
  type: PromptType;
  category: Category;
  text: string;
  createdAt: number;
}

export type TurnPhase =
  | "idle"
  | "spinning"
  | "choosing"
  | "revealed"
  | "turn_complete";

export interface CategoryMeta {
  id: Category;
  label: string;
  icon: string;
  description: string;
  requiresAgeGate: boolean;
  accentHex: string;
  glowRgba: string;
  badgeClass: string;
  cardGradient: string;
  borderClass: string;
  aiToneGuide: string;
}

export interface ActiveCard {
  id: string;
  type: PromptType;
  category: Category;
  rawText: string;
  resolvedText: string;
  source: PromptSource;
  playerId: string;
  playerName: string;
}
