import Phaser from "phaser";
import type { Bridge, SayEvent } from "./bridge";
import { ensureTextures, starfield } from "./draw";
import { sfx } from "../audio/audio";

/**
 * Base class for every playable mission. It wires the scene to the React shell:
 * coach lines, progress, hints, the "stuck" timer and the completion event.
 */
export abstract class MissionScene extends Phaser.Scene {
  protected bridge!: Bridge;
  protected hintsUsed = 0;
  protected finished = false;
  private idleTimer?: Phaser.Time.TimerEvent;
  private offHint?: () => void;

  get tier() {
    return this.bridge.options.tier;
  }
  get nav() {
    return this.bridge.options.tier === "navigator";
  }
  get sandbox() {
    return this.bridge.options.sandbox;
  }
  get reduced() {
    return this.bridge.options.reducedMotion;
  }

  create() {
    this.bridge = this.registry.get("bridge") as Bridge;
    this.hintsUsed = 0;
    this.finished = false;
    ensureTextures(this);
    starfield(this, 110, this.reduced);
    this.offHint = this.bridge.on("hint", (lvl) => {
      this.hintsUsed++;
      this.showHint(lvl);
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.offHint?.());
    this.events.once(Phaser.Scenes.Events.DESTROY, () => this.offHint?.());
    this.build();
    this.poke();
  }

  /** Build the mission. */
  protected abstract build(): void;
  /** Show a hint. Level 1 = a nudge in words, level 2+ = show where / what to do. */
  protected abstract showHint(level: number): void;

  protected say(who: SayEvent["who"], text: string, mood?: SayEvent["mood"]) {
    this.bridge.emit("say", { who, text, mood });
  }

  protected progress(done: number, total: number, label: string) {
    this.bridge.emit("progress", { done, total, label });
  }

  /** Call whenever the child does something useful; resets the "stuck" timer. */
  protected poke(delay = 20000) {
    this.idleTimer?.remove();
    if (this.finished) return;
    this.idleTimer = this.time.delayedCall(delay, () => {
      if (!this.finished) this.bridge.emit("stuck", undefined);
    });
  }

  protected complete(bonus: boolean, bonusLabel: string, evidence: string) {
    if (this.finished) return;
    this.finished = true;
    this.idleTimer?.remove();
    sfx.fanfare();
    this.time.delayedCall(1400, () => this.bridge.emit("complete", { bonus, bonusLabel, evidence }));
  }

  protected shake(intensity = 0.006, ms = 220) {
    if (!this.reduced) this.cameras.main.shake(ms, intensity);
  }
}
