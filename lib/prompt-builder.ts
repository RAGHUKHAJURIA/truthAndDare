import { CATEGORY_MAP } from "@/data/categories";
import type { Category } from "@/types";

export const SYSTEM_INSTRUCTION =
  "You are a witty, inventive party game host generating fresh, non-repetitive Truth or Dare prompts that can always be played immediately inside a single room.";

interface PromptBuildOptions {
  categories: Category[];
  count: number;
  playerNames: string[];
  avoid: string[];
  tonedDown?: boolean;
}

const CREATIVE_ANGLES = [
  "unspoken first impressions & hidden crushes",
  "rapid-fire phone camera roll, notes, or playlist reveals",
  "eye contact, whispers, & close-proximity chemistry",
  "bold dramatic impressions, accents, & chair/couch stunts",
  "spontaneous confessions & cheeky hypotheticals",
  "playful sensory challenges using ice, water, cushions, or accessories",
] as const;

export function buildGeminiPrompt({
  categories,
  count,
  playerNames,
  avoid,
  tonedDown = false,
}: PromptBuildOptions): string {
  const truthsCount = Math.floor(count / 2);
  const daresCount = count - truthsCount;

  const toneLines = categories
    .map((cat) => `- ${CATEGORY_MAP[cat].aiToneGuide}`)
    .join("\n");

  const avoidSample = avoid.slice(-40);
  const avoidBlock =
    avoidSample.length > 0
      ? `NEVER repeat, reword, or paraphrase ANY of these previously used prompts:\n${avoidSample
          .map((t, i) => `${i + 1}. ${t}`)
          .join("\n")}`
      : "Avoid overused clichés like 'What is your biggest secret?', 'Do 10 pushups', or 'Text your ex.'";

  const playersNote =
    playerNames.length >= 2
      ? `There are ${playerNames.length} players in the room. Include the exact placeholder {player} in ~30% of prompts where direct interaction makes it funnier, bolder, or more romantic (never hardcode real names).`
      : "Include the exact placeholder {player} in ~30% of prompts to target another player.";

  const safetyNote = tonedDown
    ? "Keep every item strictly playful, PG-13, tasteful, and non-explicit while still fitting the category energy."
    : "Everything must be legal, consensual (explicitly respect boundaries in Hot/Extreme/Adult/Couples), non-dangerous, with zero self-harm, zero illegal substances, zero harassment of real third parties, and zero references to minors.";

  // Pick 3 rotating creative angles per batch so repeated requests explore fresh ideas
  const shuffledAngles = [...CREATIVE_ANGLES].sort(() => Math.random() - 0.5);
  const angleFocus = shuffledAngles.slice(0, 3).join("; ");

  return `Generate exactly ${count} brand-new, original Truth or Dare prompts: ${truthsCount} with type "truth" and ${daresCount} with type "dare".
Distribute them evenly across these selected categories: ${categories.join(", ")}.

Category intensity & tone guides:
${toneLines}

Fresh creative angles to lean into for THIS batch: ${angleFocus}.

Strict rules:
1. IN-ROOM ONLY: Every single dare—especially for Hot, Extreme, Adult, and Couples—MUST be 100% doable RIGHT NOW inside the room in 1-2 minutes using only people present and everyday room items (couch, chair, cushions, phone, glass of water, ice cube, jacket, sunglasses). NEVER tell players to go outside, drive, buy things, or leave the room.
2. ${playersNote}
3. ${safetyNote}
4. ZERO REPEATS: Every item inside this batch must cover a completely distinct idea, mechanic, and phrasing—no near-duplicates or template variations.
5. Each prompt must be 1 punchy sentence, maximum ~25 words, written in natural casual English.
6. Every item's "category" MUST be one of: ${categories.join(", ")}.

${avoidBlock}`;
}
