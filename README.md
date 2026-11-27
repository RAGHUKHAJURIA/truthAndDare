# 🍾 Spin & Spark — Truth or Dare Party Game

A mobile-first, pass-and-play **Truth or Dare** party game built with **Next.js (App Router)**, **TypeScript (strict mode)**, **Tailwind CSS**, **Framer Motion**, **Zustand**, **Zod**, and **Google Gemini (`@google/genai`)**.

---

## ✨ Features

### 🎮 Core Party Gameplay
- **2–15 Players**: Add, inline-edit, reorder (`↑` / `↓`), and remove players in [app/setup/page.tsx](app/setup/page.tsx). Names are validated (1–20 characters, trimmed, case-insensitive unique), assigned distinct avatar colors, and persisted in `localStorage`.
- **Responsive Trigonometric Circle & Bottle Spin**: Players are evenly arranged around a responsive circular arena ([components/PlayerCircle.tsx](components/PlayerCircle.tsx)) that scales avatars and radius cleanly from 2 to 15 players on mobile and desktop.
- **Mathematically Matched Spin Physics**: [lib/spin-math.ts](lib/spin-math.ts) selects the next target player first (never picking the same player twice in a row), then computes 4–7 full clockwise rotations plus the exact target angle so the SVG bottle ([components/Bottle.tsx](components/Bottle.tsx)) always lands pointing straight at the selected player with an ease-out deceleration and settle wobble.
- **3D Flip Prompt Cards & Turn Actions**: Choosing **TRUTH** or **DARE** triggers a 3D `rotateY` card reveal ([components/PromptCard.tsx](components/PromptCard.tsx)) with category styling and source badges (`✨ AI`, `📦 Classic`, `⭐ Custom`):
  - **Done ✅** — awards points (`Truth = +1 pt`, `Dare = +2 pts`) and triggers a confetti burst.
  - **Skip ⏭️** — plays a shake animation and records a skip (`0 pts`).
  - **New one 🔄** — swaps the prompt once per turn.
- **Scoreboard & Winner Screen**: Slide-over leaderboard ([components/Scoreboard.tsx](components/Scoreboard.tsx)) tracks truths done, dares done, skips, and total points. Ending the game opens [components/WinnerScreen.tsx](components/WinnerScreen.tsx) with a confetti celebration and full standings.
- **Stop & Exit (Fresh Reset)**: The **Stop & Exit** button in [app/game/page.tsx](app/game/page.tsx) opens a confirmation modal that clears players, scores, queues, and turn state, then returns to the Home screen so the next group can enter fresh player names.

### 🎭 7 Party Modes & 18+ Gate
Selectable individually or mixed together in [app/categories/page.tsx](app/categories/page.tsx) (defined in [data/categories.ts](data/categories.ts)):
- **🌸 Soft** — Wholesome, lighthearted, and safe for any crowd.
- **😂 Funny** — Silly, goofy, and harmlessly embarrassing.
- **💑 Couples** — Romantic, affectionate, and relationship-themed.
- **🔥 Hot** *(18+ gate)* — Flirty, spicy, and teasingly suggestive.
- **💪 Hard** — Bold, candid truths and high-nerve room dares.
- **⚡ Extreme** *(18+ gate)* — Maximum boldness, high-stakes, safe & consensual.
- **🔞 Adult (18+)** *(18+ gate)* — Explicit-leaning late-night party prompts for consenting adults.

Selecting **Hot**, **Extreme**, or **Adult (18+)** prompts a one-time **18+ Age Confirmation Modal** ([components/AgeGateModal.tsx](components/AgeGateModal.tsx)) stored in `localStorage`.

### 🤖 Fast Gemini AI Batching & Zero-Repeat Engine
- **Never Blocks Gameplay**: [hooks/usePromptQueue.ts](hooks/usePromptQueue.ts) prefetches batches of **10 balanced prompts (5 truths + 5 dares)** on category selection/game start and silently refills in the background whenever either queue drops to `<= 3` items (guarded by an in-flight lock).
- **In-Room Dares**: [lib/prompt-builder.ts](lib/prompt-builder.ts) instructs Gemini so every dare—including **Hot**, **Extreme**, **Adult**, and **Couples**—is doable right away inside one room with everyday objects (no going outside or buying items).
- **Anti-Repetition**: Tracks up to 200 played prompts in [store/gameStore.ts](store/gameStore.ts), normalizes punctuation for duplicate checks, and sends up to 40 recently played + currently queued prompts in the `avoid` list.
- **Dynamic `{player}` Targeting**: Any `{player}` placeholder is replaced at reveal time with another random player in the room (never the current player).
- **Offline Fallback Bank**: [data/fallback.ts](data/fallback.ts) includes **224 built-in prompts** (16 truths + 16 dares per category), so the game works smoothly with no API key or internet connection.

### ⭐ Custom Questions, Audio & Accessibility
- **My Questions ([app/custom/page.tsx](app/custom/page.tsx))**: Create, edit, filter, and delete your own truths and dares tagged by category (with `{player}` support). Saved in `localStorage` and mixed into play roughly 1 in every 4 turns for matching categories.
- **Settings Panel ([components/SettingsPanel.tsx](components/SettingsPanel.tsx))**: Change active categories mid-game, toggle sound effects (`public/sounds/*.wav` via [hooks/useSound.ts](hooks/useSound.ts), off by default until enabled), toggle **Reduced Motion**, jump to player/custom management, or reset scores.
- **Accessibility**: Minimum 44px tap targets, keyboard support (`Space` or `Enter` to spin), ARIA labels, and full support for OS `prefers-reduced-motion` plus the in-app Reduced Motion toggle.

---

## 🕹️ How to Play

1. **Start on Home (`/`)**: Click **Start Game 🎉** (or **Resume** if a party is already saved, or **⭐ My Questions** to add custom prompts first).
2. **Add Players (`/setup`)**: Enter **2 to 15** player names. Tap any name to edit inline, use `↑` / `↓` to adjust circle seating order, then click **Choose Categories →**.
3. **Pick Your Vibe (`/categories`)**: Choose one mode or mix several together. Confirm the one-time **18+** modal if unlocking Hot, Extreme, or Adult modes, then tap **Let's Play 🍾**.
4. **Spin the Bottle (`/game`)**:
   - Tap the center bottle, click **Spin the Bottle 🍾**, or press `Space` / `Enter`.
   - When the bottle stops on a player, that player chooses **TRUTH (+1 pt)** or **DARE (+2 pts)**.
   - Complete the card (**Done ✅**), pass (**Skip ⏭️**), or swap once (**New one 🔄**), then hit **Next Spin 🎯**.
5. **Check Scores or Finish**:
   - Open **🏆 Scores** anytime to view standings or click **🏆 End Game & Crown Winner** to celebrate the champion.
   - Click **⏹ Stop & Exit** in the top bar whenever you want to clear all players/scores and return to the Home screen for a brand-new group.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` (or `.env.local`) and add your Google Gemini API key:

```bash
cp .env.example .env.local
```

```env
# Server-side only — never prefix with NEXT_PUBLIC_
GEMINI_API_KEY=your_key_here

# Configurable fast Flash model (defaults to gemini-2.5-flash if omitted)
GEMINI_MODEL=gemini-2.5-flash
```

> **Note:** `GEMINI_API_KEY` is strictly server-side (`lib/gemini.ts` imports `"server-only"`). If no key is configured, the app still runs seamlessly using the built-in 224-prompt fallback deck.

### 3. Run Locally
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🛠️ Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint across project files |
| `npm run typecheck` | Run TypeScript strict type checking (`tsc --noEmit`) |

---

## 🧠 How AI Batching & Prefetching Work

1. **Server Route ([app/api/generate/route.ts](app/api/generate/route.ts))**:
   - Runs on the dynamic Node.js runtime (`runtime = "nodejs"`, `dynamic = "force-dynamic"`).
   - Rejects payloads over 32 KB (`413`), enforces a 20 req/min per-IP sliding rate limit ([lib/rate-limit.ts](lib/rate-limit.ts)), and validates inputs with Zod ([lib/schemas.ts](lib/schemas.ts)).
   - Calls Gemini once via [lib/gemini.ts](lib/gemini.ts) with `responseMimeType: "application/json"`, `responseSchema`, `temperature: 0.95`, and an 8-second `AbortController` timeout.
   - Validates returned items with Zod, drops invalid/duplicate items, and retries once if fewer than 6 valid items survive or if triggered by a safety filter (using a toned-down prompt).
2. **Client Queue ([store/gameStore.ts](store/gameStore.ts) + [hooks/usePromptQueue.ts](hooks/usePromptQueue.ts))**:
   - Maintains separate `truthQueue` and `dareQueue` arrays.
   - Clears stale queues immediately if active categories change and starts prefetching the next batch right away.
   - Serves prompts synchronously from `customQuestions` (~1 in 4 turns), `truthQueue` / `dareQueue`, or `FALLBACK_PROMPTS`—never showing a loading spinner between spin and card reveal.

---

## 📁 Project Structure

```text
app/
  api/generate/route.ts   # Server-side Gemini batch API route
  categories/page.tsx     # Category / mode selection + 18+ gate
  custom/page.tsx         # My Questions CRUD screen
  game/page.tsx           # Main spin arena, error boundary, Stop & Exit
  setup/page.tsx          # 2–15 player management
  globals.css             # Base styles & dark theme
  layout.tsx              # Google Fonts (Outfit + Plus Jakarta Sans)
  page.tsx                # Animated Home screen
  template.tsx            # Route transition animations
components/               # Bottle, PlayerCircle, PromptCard, Scoreboard, Settings, etc.
data/                     # Category metadata + 224 fallback prompts
hooks/                    # usePromptQueue, useSound
lib/                      # gemini (server-only), prompt-builder, schemas, spin-math, rate-limit, utils
public/sounds/            # Lightweight preloaded WAV sound effects
store/                    # Zustand store with localStorage persistence
types/                    # Shared TypeScript interfaces & unions
```

---

## ☁️ Deploying on Vercel

This repository includes [vercel.json](./vercel.json), [.vercelignore](./.vercelignore), and a `/api/health` check endpoint so you can deploy cleanly to Vercel without exposing `.env`.

### Option A: Deploy via GitHub + Vercel Dashboard
1. Push this repository to GitHub/GitLab/Bitbucket (`.gitignore` already excludes `.env`, `node_modules`, and `.next`).
2. Open [Vercel](https://vercel.com/new) and import your repository.
3. Vercel automatically detects **Next.js** via `vercel.json`.
4. Under **Environment Variables**, add:
   - `GEMINI_API_KEY` = your Google Gemini API key
   - `GEMINI_MODEL` = `gemini-2.5-flash` *(optional; defaults to `gemini-2.5-flash`)*
5. Click **Deploy**.

### Option B: Deploy via Vercel CLI
1. Install or run the Vercel CLI from `c:\work\truthAndDare`:
   ```bash
   npx vercel
   ```
2. Add your production environment variables in Vercel:
   ```bash
   npx vercel env add GEMINI_API_KEY production
   npx vercel env add GEMINI_MODEL production
   ```
3. Deploy to production:
   ```bash
   npx vercel --prod
   ```

### Verify Your Deployment
After deploying, visit `https://<your-project>.vercel.app/api/health`. You should see:
```json
{ "ok": true, "aiConfigured": true, "model": "gemini-2.5-flash" }
```
If `aiConfigured` is `false`, double-check `GEMINI_API_KEY` in **Vercel Project Settings → Environment Variables** and redeploy.
