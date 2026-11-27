"use client";

import { useCallback, useEffect, useRef } from "react";
import { useGameStore } from "@/store/gameStore";

type SoundName = "spin" | "reveal" | "done" | "skip";

const SOUND_PATHS: Record<SoundName, string> = {
  spin: "/sounds/spin.wav",
  reveal: "/sounds/reveal.wav",
  done: "/sounds/done.wav",
  skip: "/sounds/skip.wav",
};

export function useSound() {
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const audioCacheRef = useRef<Partial<Record<SoundName, HTMLAudioElement>>>({});

  // Preload lightweight sound clips once sound is enabled
  useEffect(() => {
    if (!soundEnabled || typeof window === "undefined") return;

    (Object.keys(SOUND_PATHS) as SoundName[]).forEach((name) => {
      if (!audioCacheRef.current[name]) {
        const audio = new Audio(SOUND_PATHS[name]);
        audio.preload = "auto";
        audio.volume = name === "spin" ? 0.35 : 0.45;
        audioCacheRef.current[name] = audio;
      }
    });
  }, [soundEnabled]);

  const play = useCallback(
    (name: SoundName) => {
      if (!useGameStore.getState().soundEnabled) return;
      if (typeof window === "undefined") return;

      let audio = audioCacheRef.current[name];
      if (!audio) {
        audio = new Audio(SOUND_PATHS[name]);
        audio.volume = name === "spin" ? 0.35 : 0.45;
        audioCacheRef.current[name] = audio;
      }

      try {
        audio.currentTime = 0;
        const p = audio.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {
            // Ignore autoplay restriction errors cleanly
          });
        }
      } catch {
        // Ignore playback errors cleanly
      }
    },
    []
  );

  return { play, soundEnabled };
}
