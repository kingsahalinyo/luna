import Phaser from "phaser";
import { MissionScene } from "../MissionScene";
import { COLORS, burst, drawEarthTop, drawLitBody, drawPhase, drawSun, label } from "../draw";
import { SYNODIC_MONTH_DAYS, normalizeDeg } from "../../science/moonPhase";
import { sfx } from "../../audio/audio";

const EX = 380;
const EY = 290;
const R = 160;

interface Card {
  e: number;
  c: Phaser.GameObjects.Container;
  home: { x: number; y: number };
  placed: boolean;
}

export class MonthScene extends MissionScene {
  private cards: Card[] = [];
  private slotsG!: Phaser.GameObjects.Graphics;
  private hintG!: Phaser.GameObjects.Graphics;
  private wrong = 0;
  private toPlace: number[] = [];
  private running = false;
  private runE = 0;
  private runG!: Phaser.GameObjects.Graphics;
  private dayText!: Phaser.GameObjects.Text;
  private spin = 0;

  constructor() {
    super("month");
  }

  protected build() {
    this.cards = [];
    this.wrong = 0;
    this.running = false;
    drawSun(this, -40, EY, this.reduced);
    const all = [0, 45, 90, 135, 180, 225, 270, 315];
    this.toPlace = this.nav || this.sandbox ? all : [0, 90, 180, 270];

    this.slotsG = this.add.graphics().setDepth(1);
    this.hintG = this.add.graphics().setDepth(2);
    this.runG = this.add.graphics().setDepth(3);
    this.drawBoard();

    // prefilled cards (Explorer only)
    all.filter((e) => !this.toPlace.includes(e)).forEach((e) => {
      const p = this.posFor(e);
      this.makeCard(e, p.x, p.y, false).c.setScale(0.8);
    });

    // tray
    const tray = this.add.graphics();
    tray.fillStyle(0x070a24, 0.8);
    tray.fillRoundedRect(700, 90, 300, 400, 26);
    label(this, 850, 116, "Moon cards", 20, "#7ff7ff");
    const shuffled = Phaser.Utils.Array.Shuffle([...this.toPlace]);
    shuffled.forEach((e, i) => {
      const few = this.toPlace.length <= 4;
      const x = few ? 790 + (i % 2) * 120 : 775 + (i % 2) * 150;
      const y = few ? 220 + Math.floor(i / 2) * 130 : 190 + Math.floor(i / 2) * 92;
      this.makeCard(e, x, y, true);
    });

    this.dayText = label(this, EX, EY + 100, "", 24, "#ffe8a3").setDepth(5);

    this.input.on("drag", (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.Container, x: number, y: number) => {
      obj.setPosition(x, y);
    });
    this.input.on("dragstart", (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.Container) => {
      obj.setDepth(20).setScale(1.12);
      sfx.pop();
      this.poke();
    });
    this.input.on("dragend", (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.Container) => this.drop(obj));

    this.say("luna", this.nav ? "The Sun is on the left. Drag each Moon card to the spot where the Moon looks like that from Earth." : "Drag each Moon card to its spot around Earth. The Sun is on the left!", "happy");
    this.progress(0, this.toPlace.length, "Place the Moon cards");
  }

  private posFor(e: number) {
    const th = Phaser.Math.DegToRad(180 + e);
    return { x: EX + R * Math.cos(th), y: EY - R * Math.sin(th) };
  }

  private drawBoard() {
    const g = this.slotsG;
    g.clear();
    g.lineStyle(3, 0xffffff, 0.2);
    g.strokeCircle(EX, EY, R);
    drawEarthTop(g, EX, EY, 40, this.spin);
    for (const e of this.toPlace) {
      if (this.cards.some((c) => c.e === e && c.placed)) continue;
      const p = this.posFor(e);
      g.lineStyle(3, 0x7ff7ff, 0.55);
      g.strokeCircle(p.x, p.y, 36);
      // the top-down Moon at that spot, small, so kids can reason about light
      drawLitBody(g, p.x, p.y, 12, Math.PI, COLORS.moonLit, COLORS.moonDark);
    }
  }

  private makeCard(e: number, x: number, y: number, draggable: boolean): Card {
    const c = this.add.container(x, y).setDepth(6);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.3);
    g.fillCircle(2, 5, 36);
    g.fillStyle(0x10153f, 1);
    g.fillCircle(0, 0, 36);
    g.lineStyle(3, 0xffffff, 0.8);
    g.strokeCircle(0, 0, 36);
    drawPhase(g, 0, 0, 27, e);
    c.add(g);
    c.setSize(80, 80);
    const card: Card = { e, c, home: { x, y }, placed: !draggable };
    if (draggable) {
      c.setInteractive({ useHandCursor: true, draggable: true });
      this.cards.push(card);
    }
    return card;
  }

  private drop(obj: Phaser.GameObjects.Container) {
    const card = this.cards.find((c) => c.c === obj);
    if (!card || card.placed) return;
    obj.setScale(1);
    // which open slot is nearest?
    let best: number | null = null;
    let bestD = 70;
    for (const e of this.toPlace) {
      if (this.cards.some((c) => c.e === e && c.placed)) continue;
      const p = this.posFor(e);
      const d = Phaser.Math.Distance.Between(obj.x, obj.y, p.x, p.y);
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    if (best === null) {
      this.tweens.add({ targets: obj, x: card.home.x, y: card.home.y, duration: 250, ease: "cubic.out" });
      obj.setDepth(6);
      return;
    }
    if (best === card.e) {
      const p = this.posFor(best);
      card.placed = true;
      obj.disableInteractive();
      this.tweens.add({ targets: obj, x: p.x, y: p.y, scale: 0.8, duration: 200, ease: "back.out" });
      obj.setDepth(6);
      sfx.success();
      burst(this, p.x, p.y, COLORS.gold, 14);
      this.hintG.clear();
      this.drawBoard();
      const done = this.cards.filter((c) => c.placed).length;
      this.progress(done, this.toPlace.length, "Place the Moon cards");
      this.poke();
      if (done === this.toPlace.length) this.time.delayedCall(600, () => this.runMonth());
      else if (done === 1) this.say("nova", "Perfect fit! Beep!", "cheer");
    } else {
      this.wrong++;
      sfx.oops();
      this.tweens.add({ targets: obj, x: card.home.x, y: card.home.y, duration: 380, ease: "back.out" });
      obj.setDepth(6);
      const lines = [
        "Hmm, not there. Which side of the Moon faces the Sun?",
        "Close! Think: from Earth, how much of the sunny side can we see there?",
        "Try another spot! Full Moon is on the side away from the Sun.",
      ];
      this.say("nova", lines[this.wrong % lines.length], "think");
      if (this.wrong === 3 && !this.nav) this.bridge.emit("stuck", undefined);
    }
  }

  protected showHint(level: number) {
    const next = this.cards.find((c) => !c.placed);
    if (!next) return;
    if (level <= 1) {
      this.say("luna", "Earth is in the middle. The Moon's sunny side always faces the Sun, on the left. Full Moon is opposite the Sun.", "think");
    } else {
      const p = this.posFor(next.e);
      this.hintG.clear();
      this.hintG.lineStyle(6, COLORS.gold, 1);
      this.hintG.strokeCircle(p.x, p.y, 42);
      this.tweens.add({ targets: next.c, scale: 1.2, duration: 300, yoyo: true, repeat: 3 });
      this.say("luna", "This glowing card goes in the glowing spot!", "happy");
    }
  }

  private runMonth() {
    this.running = true;
    this.runE = 0;
    this.say("luna", "Now watch one whole trip around Earth. Count the days!", "wow");
    this.progress(this.toPlace.length, this.toPlace.length, "Watch a Moon month");
  }

  update(_t: number, dt: number) {
    this.spin += dt * 0.0008;
    if (!this.running) {
      this.drawBoard();
      return;
    }
    this.drawBoard();
    this.runE += (dt / 1000) * 42;
    const e = normalizeDeg(this.runE);
    const p = this.posFor(e);
    const g = this.runG;
    g.clear();
    g.fillStyle(COLORS.gold, 0.25);
    g.fillCircle(p.x, p.y, 44);
    drawLitBody(g, p.x, p.y, 22, Math.PI, COLORS.moonLit, COLORS.moonDark);
    // the big view in the corner
    g.fillStyle(0x070a24, 0.9);
    g.fillRoundedRect(EX - 70, EY - 70, 140, 140, 70);
    drawPhase(g, EX, EY, 56, e);
    const days = Math.min(SYNODIC_MONTH_DAYS, (this.runE / 360) * SYNODIC_MONTH_DAYS);
    this.dayText.setText(`Day ${this.nav ? days.toFixed(1) : Math.floor(days)}`);
    if (this.runE >= 360 && !this.finished) {
      this.runE = 360;
      this.running = false;
      this.dayText.setText("29 and a half days!");
      sfx.sparkle();
      this.complete(this.wrong === 0, "Perfect Placement: no wrong spots", `Placed ${this.toPlace.length} Moon cards around Earth and watched a 29.5-day Moon month.`);
    }
  }
}
