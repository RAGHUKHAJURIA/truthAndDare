import type { CategoryMeta } from "@/types";
import type { Category } from "@/types";

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "soft",
    label: "Soft",
    icon: "🌸",
    description: "Wholesome, lighthearted, and safe for any crowd.",
    requiresAgeGate: false,
    accentHex: "#F472B6",
    glowRgba: "rgba(244, 114, 182, 0.32)",
    badgeClass: "bg-pink-500/20 text-pink-200 border-pink-400/40",
    cardGradient: "from-pink-500/25 via-rose-500/10 to-transparent",
    borderClass: "border-pink-400/50",
    aiToneGuide:
      "Soft: wholesome, warm, lighthearted, G/PG-rated, safe for family or new friends.",
  },
  {
    id: "funny",
    label: "Funny",
    icon: "😂",
    description: "Silly, goofy, and delightfully embarrassing-but-harmless.",
    requiresAgeGate: false,
    accentHex: "#FACC15",
    glowRgba: "rgba(250, 204, 21, 0.30)",
    badgeClass: "bg-yellow-500/20 text-yellow-200 border-yellow-400/40",
    cardGradient: "from-amber-400/25 via-yellow-500/10 to-transparent",
    borderClass: "border-amber-400/50",
    aiToneGuide:
      "Funny: goofy, comedic, quirky impressions, harmlessly embarrassing moments and absurd dares.",
  },
  {
    id: "couples",
    label: "Couples",
    icon: "💑",
    description: "Romantic, sweet, and relationship-themed sparks.",
    requiresAgeGate: false,
    accentHex: "#FB7185",
    glowRgba: "rgba(251, 113, 133, 0.32)",
    badgeClass: "bg-rose-500/20 text-rose-200 border-rose-400/40",
    cardGradient: "from-rose-500/25 via-pink-500/10 to-transparent",
    borderClass: "border-rose-400/50",
    aiToneGuide:
      "Couples: romantic, affectionate, crush/relationship truths and sweet, intimate IN-ROOM partner dares (eye contact, hand-holding, whispered compliments, slow dance, forehead kiss, playful seating swaps).",
  },
  {
    id: "hot",
    label: "Hot",
    icon: "🔥",
    description: "Flirty, spicy, and teasingly suggestive.",
    requiresAgeGate: true,
    accentHex: "#F97316",
    glowRgba: "rgba(249, 115, 22, 0.34)",
    badgeClass: "bg-orange-500/20 text-orange-200 border-orange-400/40",
    cardGradient: "from-orange-500/25 via-red-500/10 to-transparent",
    borderClass: "border-orange-400/50",
    aiToneGuide:
      "Hot: flirty, spicy, teasing attraction truths and bold PG-13/R IN-ROOM dares doable right now on the couch/floor (smoldering eye contact, whispered lines, tracing palms, ice cube on lips, catwalk, cheeky compliments).",
  },
  {
    id: "hard",
    label: "Hard",
    icon: "💪",
    description: "Bold, daring, and thrillingly uncomfortable-but-fun.",
    requiresAgeGate: false,
    accentHex: "#06B6D4",
    glowRgba: "rgba(6, 182, 212, 0.32)",
    badgeClass: "bg-cyan-500/20 text-cyan-200 border-cyan-400/40",
    cardGradient: "from-cyan-500/25 via-sky-500/10 to-transparent",
    borderClass: "border-cyan-400/50",
    aiToneGuide:
      "Hard: bold, candid deep truths and high-nerve IN-ROOM physical or social-courage dares (planks, wall-sits, phone screen-time/recent photo reveals, taking a friendly roast).",
  },
  {
    id: "extreme",
    label: "Extreme",
    icon: "⚡",
    description: "Maximum boldness — wild, high-stakes, always safe & consensual.",
    requiresAgeGate: true,
    accentHex: "#A855F7",
    glowRgba: "rgba(168, 85, 247, 0.36)",
    badgeClass: "bg-purple-500/20 text-purple-200 border-purple-400/40",
    cardGradient: "from-purple-500/25 via-fuchsia-500/10 to-transparent",
    borderClass: "border-purple-400/50",
    aiToneGuide:
      "Extreme: maximum boldness, unfiltered secrets, high-adrenaline IN-ROOM dares doable right here in 1-2 minutes using only people and objects in the room (ice cube holds, dramatic monologues, clothing/accessory swaps, blunt 5-word impressions, quirky taste tests from the kitchen), always safe, legal, and consensual.",
  },
  {
    id: "adult",
    label: "Adult (18+)",
    icon: "🔞",
    description: "Explicit-leaning late-night party prompts for consenting adults.",
    requiresAgeGate: true,
    accentHex: "#EF4444",
    glowRgba: "rgba(239, 68, 68, 0.36)",
    badgeClass: "bg-red-500/20 text-red-200 border-red-400/40",
    cardGradient: "from-red-500/25 via-rose-600/10 to-transparent",
    borderClass: "border-red-400/50",
    aiToneGuide:
      "Adult (18+): mature, spicy, explicit-leaning adult party truths and consensual IN-ROOM dares doable right now in the circle (sultry whispers, consensual neck/shoulder rub, suggestive slow dance with a chair, steamy confessions, intimate preferences), never graphic violence or illegal acts.",
  },
];

export const CATEGORY_MAP: Record<Category, CategoryMeta> = CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<Category, CategoryMeta>
);

export const AGE_GATED_CATEGORIES: Category[] = CATEGORIES.filter(
  (c) => c.requiresAgeGate
).map((c) => c.id);
