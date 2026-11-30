import Phaser from "phaser";
import { MissionScene } from "../MissionScene";
import { COLORS, H, W, burst, button, drawEarthTop, label } from "../draw";
import { sfx } from "../../audio/audio";

const HORIZON = 230;

interface Crater {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

type Size = "small" | "big";
type Speed = "slow" | "fast";
type TaskId = "any" | "biggest" | "tiny" | "fair" | "earthBurn" | "weather";

export class CraterScene extends MissionScene {
  private world: "moon" | "earth" = "moon";
  private size: Size = "small";
  private speed: Speed = "slow";
  private bg!: Phaser.GameObjects.Graphics;
  private cg!: Phaser.GameObjects.Graphics;
  private craters: Record<"moon" | "earth", Crater[]> = { moon: [], earth: [] };
  private tasks: TaskId[] = [];
  private ti = 0;
  private fairSeen = { slow: 0, fast: 0 };
  private total = 0;
  private busy = false;
  private sizeBtns: ReturnType<typeof button>[] = [];
  private speedBtns: ReturnType<typeof button>[] = [];
  private worldBtn?: ReturnType<typeof button>;
  private weatherBtn?: ReturnType<typeof button>;
  private taskText!: Phaser.GameObjects.Text;

  constructor() {
    super("craters");
  }

  protected build() {
    this.world = "moon";
    this.size = "small";
    this.speed = "slow";
    this.craters = { moon: [], earth: [] };
    this.ti = 0;
    this.total = 0;
    this.busy = false;
    this.fairSeen = { slow: 0, fast: 0 };
    this.bg = this.add.graphics().setDepth(-80);
    this.cg = this.add.graphics().setDepth(1);
    this.drawBg();

    const panel = this.add.graphics().setDepth(4);
    panel.fillStyle(0x070a24, 0.85);
    panel.fillRoundedRect(744, 70, 264, 340, 24);
    label(this, 876, 96, "Space rock", 20, "#7ff7ff").setDepth(5);
    this.sizeBtns = [
      button(this, 816, 150, 112, 64, "Small", 0x5b4fd6, () => this.pick("size", "small")),
      button(this, 936, 150, 112, 64, "Big", 0x5b4fd6, () => this.pick("size", "big")),
    ];
    label(this, 876, 210, "Speed", 20, "#7ff7ff").setDepth(5);
    this.speedBtns = [
      button(this, 816, 262, 112, 64, "Slow", 0x2ec4b6, () => this.pick("speed", "slow")),
      button(this, 936, 262, 112, 64, "Fast", 0x2ec4b6, () => this.pick("speed", "fast")),
    ];
    [...this.sizeBtns, ...this.speedBtns].forEach((b) => b.setDepth(6));
    this.taskText = label(this, 876, 360, "", 18, "#ffe8a3").setDepth(5);
    this.taskText.setWordWrapWidth(240);
    this.refreshButtons();

    this.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
      if (p.y > HORIZON + 20 && p.x < 730 && !this.busy) this.drop(p.x, p.y);
    });

    this.tasks = this.sandbox ? [] : this.nav ? ["any", "biggest", "tiny", "fair", "earthBurn", "weather"] : ["any", "biggest", "tiny", "earthBurn", "weather"];
    if (this.sandbox) {
      this.taskText.setText("Free play! Tap the ground to drop rocks.");
      this.addWorldButton();
      this.addWeatherButton();
    } else this.startTask();
  }

  private pick(kind: "size" | "speed", v: string) {
    sfx.tap();
    if (kind === "size") this.size = v as Size;
    else this.speed = v as Speed;
    this.refreshButtons();
    this.poke();
  }

  private refreshButtons() {
    this.sizeBtns.forEach((b, i) => b.repaint((i === 0) === (this.size === "small") ? 0xff6b8b : 0x3a3f78));
    this.speedBtns.forEach((b, i) => b.repaint((i === 0) === (this.speed === "slow") ? 0xff6b8b : 0x3a3f78));
  }

  private addWorldButton() {
    if (this.worldBtn) return;
    this.worldBtn = button(this, 876, 460, 240, 64, "Go to Earth", 0x2f7de1, () => {
      this.world = this.world === "moon" ? "earth" : "moon";
      this.worldBtn!.setLabel(this.world === "moon" ? "Go to Earth" : "Back to the Moon");
      sfx.whoosh();
      this.drawBg();
      this.drawCraters();
      this.poke();
    }).setDepth(6);
  }

  private addWeatherButton() {
    if (this.weatherBtn) return;
    this.weatherBtn = button(this, 876, 534, 240, 64, "Wind & rain", 0x48a9c7, () => this.weather()).setDepth(6);
  }

  private startTask() {
    const t = this.tasks[this.ti];
    const text: Record<TaskId, [string, string]> = {
      any: ["Tap the Moon's ground to drop a space rock!", "Drop a space rock"],
      biggest: ["Make the BIGGEST crater you can. Which rock? Which speed?", "Make the biggest crater"],
      tiny: ["Now make a teeny tiny crater.", "Make a tiny crater"],
      fair: ["Fair test! Use SMALL rocks only. Drop one slow and one fast. Does speed matter?", "Small rock: one slow, one fast"],
      earthBurn: ["Let's go to Earth! Drop a SMALL rock there. What happens?", "On Earth, drop a small rock"],
      weather: ["Make a crater on Earth with a big rock. Then press Wind & rain.", "Big rock on Earth, then weather"],
    };
    const [say, lbl] = text[t];
    this.say(this.ti % 2 ? "nova" : "luna", say, "happy");
    this.taskText.setText(lbl);
    this.progress(this.ti, this.tasks.length, lbl);
    if (t === "earthBurn") this.addWorldButton();
    if (t === "weather") this.addWeatherButton();
    this.poke();
  }

  protected showHint(level: number) {
    const t = this.tasks[this.ti];
    if (!t) return;
    const hints: Record<TaskId, [string, string]> = {
      any: ["Tap anywhere on the grey ground.", "Tap the grey ground below the black sky!"],
      biggest: ["Bigger rocks and faster rocks hit harder.", "Pick BIG and FAST, then tap the ground."],
      tiny: ["Smaller and slower rocks hit softer.", "Pick SMALL and SLOW, then tap the ground."],
      fair: ["Keep the rock the same size. Only change the speed.", "Pick SMALL. Drop one SLOW, then one FAST."],
      earthBurn: ["Press 'Go to Earth' first.", "Press 'Go to Earth', pick SMALL, then tap the ground."],
      weather: ["Big rocks can reach Earth's ground. Then try the weather!", "Pick BIG, tap Earth's ground, then press 'Wind & rain'."],
    };
    this.say(level <= 1 ? "nova" : "luna", hints[t][level <= 1 ? 0 : 1], "think");
  }

  private drawBg() {
    const b = this.bg;
    b.clear();
    if (this.world === "moon") {
      b.fillStyle(0x05061a, 1);
      b.fillRect(0, 0, W, H);
      for (let i = 0; i < 60; i++) {
        b.fillStyle(0xffffff, 0.5);
        b.fillCircle((i * 97) % W, (i * 53) % HORIZON, 1.5);
      }
      drawEarthTop(b, 560, 120, 30, 0.4);
      b.fillStyle(0xa8a598, 1);
      b.fillRect(0, HORIZON, W, H - HORIZON);
      b.fillStyle(0xb9b6a9, 1);
      b.fillEllipse(360, HORIZON, 900, 60);
    } else {
      b.fillGradientStyle(0x6ec6ff, 0x6ec6ff, 0xc9ecff, 0xc9ecff, 1);
      b.fillRect(0, 0, W, HORIZON + 10);
      b.fillStyle(0x6cc66a, 1);
      b.fillRect(0, HORIZON, W, H - HORIZON);
      b.fillStyle(0x7fd47b, 1);
      b.fillEllipse(360, HORIZON, 900, 60);
      for (let i = 0; i < 9; i++) {
        b.fillStyle(0x3d9b4b, 1);
        b.fillTriangle(40 + i * 80, HORIZON + 4, 52 + i * 80, HORIZON - 26, 64 + i * 80, HORIZON + 4);
      }
    }
  }

  private drawCraters() {
    const g = this.cg;
    g.clear();
    for (const c of this.craters[this.world]) {
      const sq = 0.42 + (c.y - HORIZON) / 900;
      g.fillStyle(0xffffff, 0.18 * c.alpha);
      g.fillEllipse(c.x, c.y, c.r * 2.5, c.r * 2.5 * sq);
      g.fillStyle(this.world === "moon" ? 0x6f6c62 : 0x6b4f32, c.alpha);
      g.fillEllipse(c.x, c.y, c.r * 2, c.r * 2 * sq);
      g.fillStyle(this.world === "moon" ? 0x57554d : 0x553c25, c.alpha);
      g.fillEllipse(c.x, c.y + c.r * 0.12 * sq, c.r * 1.5, c.r * 1.4 * sq);
      if (c.r > 45 && this.world === "moon") {
        g.lineStyle(3, 0xd6d3c6, 0.35 * c.alpha);
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          g.lineBetween(c.x + Math.cos(a) * c.r * 1.2, c.y + Math.sin(a) * c.r * sq * 1.2, c.x + Math.cos(a) * c.r * 2.3, c.y + Math.sin(a) * c.r * sq * 2.3);
        }
      }
    }
  }

  private drop(x: number, y: number) {
    this.busy = true;
    this.poke();
    const size = this.size;
    const speed = this.speed;
    const rock = this.add.image(x + 320, -30, "rock").setScale(size === "big" ? 1.6 : 0.8).setDepth(3);
    const trail = this.add.particles(0, 0, "dot", {
      follow: rock,
      lifespan: 400,
      scale: { start: size === "big" ? 1 : 0.6, end: 0 },
      tint: this.world === "earth" ? [0xffd166, 0xff8a3d] : [0xffffff],
      alpha: { start: this.world === "earth" ? 0.9 : 0.25, end: 0 },
      frequency: 15,
    });
    trail.setDepth(2);
    sfx.whoosh();
    const burnsUp = this.world === "earth" && size === "small";
    this.tweens.add({
      targets: rock,
      x: burnsUp ? x + 80 : x,
      y: burnsUp ? HORIZON - 60 : y,
      angle: 360,
      duration: speed === "fast" ? 420 : 950,
      ease: "quad.in",
      onUpdate: () => {
        if (this.world === "earth") rock.setTint(0xffb36b);
      },
      onComplete: () => {
        rock.destroy();
        this.time.delayedCall(400, () => trail.destroy());
        if (burnsUp) this.shootingStar(x + 80);
        else this.impact(x, y, size, speed);
        this.busy = false;
      },
    });
  }

  private shootingStar(x: number) {
    sfx.sparkle();
    burst(this, x, HORIZON - 60, COLORS.gold, 10);
    this.say("nova", "It burned up in Earth's air! A shooting star! No crater. Beep!", "wow");
    this.check("earthBurn");
  }

  private impact(x: number, y: number, size: Size, speed: Speed) {
    const r = { small: { slow: 16, fast: 32 }, big: { slow: 38, fast: 66 } }[size][speed];
    this.craters[this.world].push({ x, y, r, alpha: 1 });
    this.total++;
    sfx.thud();
    this.shake(0.003 + r / 9000, 200 + r * 3);
    const dust = this.add.particles(x, y, "dot", {
      speed: { min: 40, max: 80 + r * 4 },
      angle: { min: 190, max: 350 },
      gravityY: 160,
      lifespan: 900,
      scale: { start: 0.4 + r / 60, end: 0 },
      tint: this.world === "moon" ? 0xd6d3c6 : 0x9b7a52,
      emitting: false,
    });
    dust.setDepth(3);
    dust.explode(10 + Math.round(r / 2));
    this.time.delayedCall(1200, () => dust.destroy());
    this.drawCraters();
    if (this.world === "moon") {
      if (size === "big" && speed === "fast") this.check("biggest");
      if (size === "small" && speed === "slow") this.check("tiny");
      if (size === "small") {
        this.fairSeen[speed]++;
        if (this.fairSeen.slow > 0 && this.fairSeen.fast > 0) this.check("fair");
      }
      this.check("any");
    } else if (size === "big") {
      this.say("luna", "Big rocks CAN reach the ground. Now watch what weather does!", "think");
      this.earthBig = true;
    }
    if (this.total === 10) {
      sfx.sparkle();
      this.say("nova", "Ten craters! You're a Crater Collector! Beep!", "cheer");
    }
  }

  private earthBig = false;

  private weather() {
    sfx.whoosh();
    this.poke();
    if (this.world !== "earth") {
      this.say("nova", "No air on the Moon means no wind and no rain. Nothing happens! Craters stay.", "think");
      return;
    }
    const rain = this.add.particles(0, 0, "spark", {
      x: { min: 0, max: 730 },
      y: -10,
      speedY: { min: 500, max: 700 },
      speedX: -80,
      lifespan: 900,
      scaleX: 0.15,
      scaleY: 0.8,
      tint: 0x9fd3ff,
      alpha: 0.7,
      frequency: 8,
    });
    rain.setDepth(5);
    const cs = this.craters.earth;
    this.tweens.addCounter({
      from: 1,
      to: 0,
      duration: 2400,
      onUpdate: (tw) => {
        const v = tw.getValue() ?? 0;
        cs.forEach((c) => (c.alpha = Math.min(c.alpha, v)));
        this.drawCraters();
      },
      onComplete: () => {
        rain.stop();
        this.time.delayedCall(900, () => rain.destroy());
        this.craters.earth = [];
        this.drawCraters();
        if (this.earthBig) {
          this.say("luna", "Wind, rain and growing plants wiped the crater away! The Moon has no weather, so its craters stay.", "wow");
          this.check("weather");
        }
      },
    });
  }

  private check(id: TaskId) {
    if (this.sandbox || this.finished) return;
    if (this.tasks[this.ti] !== id) return;
    sfx.success();
    if (id === "fair") this.say("nova", "Same rock, faster speed, BIGGER crater. Speed matters! Beep!", "wow");
    this.ti++;
    if (this.ti >= this.tasks.length) {
      this.progress(this.tasks.length, this.tasks.length, "Done!");
      this.complete(this.total >= 10, "Crater Collector: made 10 craters", `Made ${this.total} craters, saw a small rock burn up in Earth's air, and watched weather erase a crater on Earth.`);
      return;
    }
    this.time.delayedCall(id === "any" ? 400 : 1400, () => this.startTask());
  }
}
