import type { Mood } from "../characters/Characters";
import type { Speaker } from "../audio/audio";

export interface Line {
  who: Speaker;
  /** Short line for Explorers (6-8). */
  text: string;
  /** Optional richer line for Navigators (9-12). Falls back to `text`. */
  nav?: string;
  mood?: Mood;
}

export interface PredictOption {
  id: string;
  label: string;
  /** Emoji-free picture key drawn by PredictArt. */
  art: string;
}

export interface Predict {
  question: string;
  options: PredictOption[];
  correct: string;
  /** Said after the experiment when the child guessed right / wrong. */
  right: Line[];
  wrong: Line[];
}

export interface Mission {
  id: string;
  world: string;
  number: number;
  title: string;
  /** The kid question that starts the mission. */
  question: string;
  scene: string;
  icon: string;
  hook: Line[];
  predict?: Predict;
  reveal: Line[];
  word: { word: string; meaning: string; navMeaning?: string };
  journal: { title: string; fact: string };
  sky?: string;
  /** Mission needed before this one unlocks (stars open sets, not single levels). */
  needsStars: number;
}
