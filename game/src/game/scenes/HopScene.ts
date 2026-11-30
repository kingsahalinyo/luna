import Phaser from "phaser";
import { MissionScene } from "../MissionScene";
import { COLORS, H, W, burst, button, drawEarthTop, drawRover, hex, label } from "../draw";
import { PAINTS } from "../../data/cosmetics";
import { sfx } from "../../audio/audio";

const GROUND = 470;
const G_EARTH = 1500; // px/s², scaled so an Earth hop is ~40px
const V0 = 346;

export class HopScene extends MissionScene {
  private part: "jump" | "land" | "done" = "jump";
  private place: "earth" | "moon" = "earth";
  private bg!: Phaser.GameObjects.Graphics;
  private g!: Phaser.GameObjects.Graphics;
  private marks!: Phaser.GameObjects.Graphics;
  private y = GROUND;
  private vy = 0;
  private air = false;
  private peak = GROUND;
  private best: { earth?: number; moon?: number } = {};
  private wheel = 0;
  private ui: Phaser.GameObjects.GameObject[] = [];
  private placeText!: Phaser.GameObjects.Text;
  private markTexts: Phaser.GameObjects.Text[] = [];
  // lander
  private ly = 90;
  private lv = 30;
  private fuel = 100;
  private thrusting = false;
  private landed = false;
  private crashes = 0;
  private flame!: Phaser.GameObjects.Particles.ParticleEmitter;
  private speedText!: Phaser.GameObjects.Text;
  private fuelG!: Phaser.GameObjects.Graphics;
  private earthSpin = 0;

  constructor() {
    super("hop");
  }

  private get paint() {
    const p = PAINTS[this.bridge.options.paint] ?? PAINTS.classic;
    return { body: hex(p.body), dark: hex(p.dark) };
  }

  protected build() {
    this.part = "jump";
    this.place = "earth";
    this.best = {};
    this.y = GROUND;
    this.air = false;
    this.crashes = 0;
    this.ui = [];
    this.markTexts = [];
    this.bg = this.add.graphics().setDepth(-80);
    this.marks = this.add.graphics().setDepth(1);
    this.g = this.add.graphics().setDepth(3);
    this.placeText = label(this, 260, 96, "", 28).setDepth(4);

    const jump = button(this, 860, 480, 220, 96, "JUMP!", 0xff6b8b, () => this.jump());
    const earthBtn = button(this, 800, 170, 190, 70, "Earth", 0x2f7de1, () => this.setPlace("earth"));
    const moonBtn = button(this, 800, 260, 190, 70, "Moon", 0x8890c8, () => this.setPlace("moon"));
    this.ui.push(jump, earthBtn, moonBtn);
    this.setPlace("earth");
    this.say("nova", "Jump test! First jump on Earth. Then switch to the Moon and jump again. Beep!", "happy");
    this.progress(0, 3, "Jump on Earth and on the Moon");
  }

  private setPlace(p: "earth" | "moon") {
    if (this.air || this.part !== "jump") return;
    this.place = p;
    sfx.whoosh();
    this.placeText.setText(p === "earth" ? "On Earth" : "On the Moon");
    this.drawBg();
    this.poke();
  }

  private drawBg() {
    const b = this.bg;
    b.clear();
    if (this.place === "earth" && this.part === "jump") {
      b.fillGradientStyle(0x6ec6ff, 0x6ec6ff, 0xc9ecff, 0xc9ecff, 1);
      b.fillRect(0, 0, W, H);
      b.fillStyle(0x48c774, 1);
      b.fillRect(0, GROUND, W, H - GROUND);
      b.fillStyle(0xffffff, 0.8);
      b.fillCircle(150, 140, 28);
      b.fillCircle(185, 130, 36);
      b.fillCircle(220, 145, 26);
    } else {
      b.fillStyle(0x05061a, 1);
      b.fillRect(0, 0, W, H);
      b.fillStyle(0x9a978c, 1);
      b.fillRect(0, GROUND, W, H - GROUND);
      b.fillStyle(0x7d7a70, 1);
      b.fillEllipse(140, GROUND + 40, 120, 20);
      b.fillEllipse(520, GROUND + 70, 160, 24);
      drawEarthTop(b, 600, 110, 34, this.earthSpin);
    }
  }

  private jump() {
    if (this.air || this.part !== "jump") return;
    this.air = true;
    this.vy = -V0;
    this.peak = GROUND;
    sfx.boing();
    this.poke();
  }

  protected showHint(level: number) {
    if (this.part === "jump") {
      if (level <= 1) this.say("nova", "Tap JUMP on Earth. Then tap the Moon button and JUMP again!", "think");
      else this.say("luna", this.best.earth === undefined ? "Press the big pink JUMP button!" : "Now press the Moon button, then JUMP!", "happy");
    } else if (this.part === "land") {
      if (level <= 1) this.say("nova", "Hold THRUST to slow down. Let go to fall. Keep the speed green!", "think");
      else this.say("luna", "Wait until the lander is halfway down, then hold THRUST in little bursts.", "happy");
    }
  }

  private startLander() {
    this.part = "land";
    this.ui.forEach((u) => u.destroy());
    this.ui = [];
    this.markTexts.forEach((t) => t.destroy());
    this.marks.clear();
    this.placeText.setText("");
    this.drawBg();
    this.resetLander();
    const pad = this.add.graphics().setDepth(1);
    pad.fillStyle(0xffd166, 1);
    pad.fillRect(380, GROUND - 6, 140, 8);
    pad.fillStyle(0xffffff, 0.8);
    for (let i = 0; i < 5; i++) pad.fillRect(390 + i * 28, GROUND - 6, 12, 8);
    this.speedText = label(this, 860, 110, "", 24).setDepth(4);
    this.fuelG = this.add.graphics().setDepth(4);

    const thrust = this.add.container(860, 470).setDepth(6);
    const tg = this.add.graphics();
    tg.fillStyle(0x000000, 0.25);
    tg.fillCircle(0, 8, 78);
    tg.fillStyle(0xff8a3d, 1);
    tg.fillCircle(0, 0, 78);
    tg.fillStyle(0xffffff, 0.25);
    tg.fillEllipse(0, -36, 100, 30);
    thrust.add([tg, label(this, 0, 0, "HOLD\nTHRUST", 24)]);
    thrust.setSize(160, 160).setInteractive({ useHandCursor: true });
    thrust.on("pointerdown", () => (this.thrusting = true));
    thrust.on("pointerup", () => (this.thrusting = false));
    thrust.on("pointerout", () => (this.thrusting = false));
    this.input.on("pointerup", () => (this.thrusting = false));
    this.input.keyboard?.on("keydown-SPACE", () => (this.thrusting = true));
    this.input.keyboard?.on("keyup-SPACE", () => (this.thrusting = false));
    this.ui.push(thrust);

    this.flame = this.add.particles(0, 0, "dot", {
      speedY: { min: 120, max: 220 },
      speedX: { min: -30, max: 30 },
      lifespan: 300,
      scale: { start: 0.8, end: 0 },
      tint: [0xffd166, 0xff8a3d, 0xff6b8b],
      emitting: false,
      frequency: 20,
    });
    this.flame.setDepth(2);
    this.say("luna", "Now land Nova's lander on the yellow pad. Gently! Hold THRUST to slow down.", "happy");
    this.progress(2, 3, "Land gently on the pad");
  }

  private resetLander() {
    this.ly = 80;
    this.lv = 30;
    this.fuel = 100;
    this.landed = false;
    this.thrusting = false;
  }

  update(_t: number, dt: number) {
    const sec = Math.min(dt, 50) / 1000;
    this.earthSpin += dt * 0.0006;
    const g = this.g;
    g.clear();
    if (this.part === "jump") {
      if (this.air) {
        const grav = this.place === "earth" ? G_EARTH : G_EARTH / 6;
        this.vy += grav * sec;
        this.y += this.vy * sec;
        this.peak = Math.min(this.peak, this.y);
        if (this.y >= GROUND) {
          this.y = GROUND;
          this.air = false;
          sfx.thud();
          this.landedJump();
        }
      }
      const squash = this.air ? 1 : 1;
      drawRover(g, 380, this.y, 1.3 * squash, this.paint.body, this.paint.dark, this.wheel);
      return;
    }
    if (this.part === "land" && !this.landed) {
      const gM = 40;
      const burning = this.thrusting && this.fuel > 0;
      this.lv += (gM - (burning ? 120 : 0)) * sec;
      if (burning) {
        this.fuel = Math.max(0, this.fuel - (this.nav ? 26 : 20) * sec);
        if (Math.random() < 0.3) sfx.thrust();
      }
      this.ly += this.lv * sec;
      if (this.ly < 40) {
        this.ly = 40;
        this.lv = Math.max(this.lv, 0);
      }
      this.flame.setPosition(450, this.ly + 4);
      if (burning) this.flame.start();
      else this.flame.stop();
      const safe = this.nav ? 45 : 70;
      const sp = Math.round(this.lv);
      this.speedText.setText(`Speed ${Math.max(0, sp)}\n${sp > safe ? "Too fast!" : "Gentle"}`);
      this.speedText.setColor(sp > safe ? "#ff8d8d" : "#9dffb0");
      this.fuelG.clear();
      this.fuelG.fillStyle(0x2b2f55, 1);
      this.fuelG.fillRoundedRect(780, 170, 160, 22, 11);
      this.fuelG.fillStyle(this.fuel > 30 ? 0x7ff7ff : 0xff8d8d, 1);
      this.fuelG.fillRoundedRect(780, 170, (160 * this.fuel) / 100, 22, 11);
      if (this.ly >= GROUND) {
        this.ly = GROUND;
        this.touchdown(this.lv <= safe);
      }
    }
    if (this.part === "land" || this.part === "done") this.drawLander(g);
  }

  private drawLander(g: Phaser.GameObjects.Graphics) {
    const x = 450;
    const y = this.ly;
    g.lineStyle(5, 0xc0c4e8, 1);
    g.lineBetween(x - 30, y - 30, x - 46, y);
    g.lineBetween(x + 30, y - 30, x + 46, y);
    g.fillStyle(0xe8e9ff, 1);
    g.fillRoundedRect(x - 40, y - 66, 80, 44, 12);
    g.fillStyle(0xffd166, 1);
    g.fillRect(x - 40, y - 34, 80, 8);
    drawRover(g, x, y - 52, 0.42, this.paint.body, this.paint.dark, 0);
  }

  private landedJump() {
    const h = Math.round(GROUND - this.peak);
    const first = this.best[this.place] === undefined;
    this.best[this.place] = h;
    this.marks.lineStyle(4, this.place === "earth" ? 0x2f7de1 : 0xffd166, 1);
    this.marks.lineBetween(300, this.peak - 40, 460, this.peak - 40);
    if (first) {
      const t = label(this, 560, this.peak - 40, this.place === "earth" ? "Earth jump" : "Moon jump!", 20, this.place === "earth" ? "#bfe6ff" : "#ffe8a3").setDepth(4);
      this.markTexts.push(t);
    }
    if (this.place === "earth" && first) {
      this.say("nova", "A tiny hop on Earth. Now try the Moon!", "happy");
      this.progress(1, 3, "Now jump on the Moon");
    }
    if (this.place === "moon" && first) {
      burst(this, 380, this.peak, COLORS.gold);
      sfx.success();
      this.say("nova", "WHEEE! About six times higher on the Moon! Beep beep!", "cheer");
      this.time.delayedCall(2800, () => this.startLander());
    }
    this.poke();
  }

  private touchdown(soft: boolean) {
    this.landed = true;
    this.flame.stop();
    if (soft) {
      sfx.success();
      burst(this, 450, GROUND - 40, COLORS.gold, 30);
      this.part = "done";
      this.say("nova", "Touchdown! The softest landing in the whole galaxy. Beep!", "cheer");
      this.progress(3, 3, "Landed!");
      const pct = Math.round(this.fuel);
      this.complete(this.fuel >= 40, "Fuel Saver: landed with 40% fuel left", `Jumped about six times higher on the Moon, then landed the lander gently with ${pct}% fuel left.`);
    } else {
      this.crashes++;
      sfx.thud();
      this.shake(0.012, 300);
      const dust = this.add.particles(450, GROUND, "dot", { speed: { min: 60, max: 200 }, angle: { min: 200, max: 340 }, lifespan: 1200, scale: { start: 1.2, end: 0 }, tint: 0xbdb8a6, emitting: false });
      dust.explode(30);
      this.time.delayedCall(1500, () => dust.destroy());
      this.say("nova", this.crashes === 1 ? "BONK! Too fast. I'm okay! Let's try again. Hold THRUST sooner!" : "Boing! Nearly! Try little bursts of THRUST.", "oops");
      if (this.crashes === 2 && !this.nav) this.bridge.emit("stuck", undefined);
      this.time.delayedCall(1600, () => this.resetLander());
    }
    this.poke();
  }
}
