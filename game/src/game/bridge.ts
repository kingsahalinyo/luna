/** Tiny typed event bus between the React shell and a running Phaser scene. */
import type { Mood } from "../characters/Characters";
import type { Speaker } from "../audio/audio";
import type { Tier } from "../state/save";

export interface SayEvent {
  who: Speaker;
  text: string;
  mood?: Mood;
}
export interface ProgressEvent {
  done: number;
  total: number;
  label: string;
}
export interface CompleteEvent {
  bonus: boolean;
  bonusLabel: string;
  evidence: string;
}

export interface SceneOptions {
  tier: Tier;
  sandbox: boolean;
  prediction?: string;
  reducedMotion: boolean;
  paint: string;
}

type Events = {
  say: SayEvent;
  progress: ProgressEvent;
  complete: CompleteEvent;
  hint: number;
  /** The scene thinks the child might be stuck (Explorer tier gets an automatic hint). */
  stuck: void;
};

type Handler<T> = (payload: T) => void;

export class Bridge {
  private handlers: Partial<Record<keyof Events, Set<Handler<never>>>> = {};
  constructor(public options: SceneOptions) {}

  on<K extends keyof Events>(k: K, h: Handler<Events[K]>): () => void {
    const set = (this.handlers[k] ??= new Set()) as unknown as Set<Handler<Events[K]>>;
    set.add(h);
    return () => set.delete(h);
  }

  emit<K extends keyof Events>(k: K, payload: Events[K]) {
    (this.handlers[k] as unknown as Set<Handler<Events[K]>> | undefined)?.forEach((h) => h(payload));
  }
}
