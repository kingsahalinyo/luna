import Phaser from "phaser";
import { MissionScene } from "../MissionScene";
import { COLORS, burst, button, drawEarthTop, drawLitBody, drawPhase, drawSun, label } from "../draw";
import { angleGap, normalizeDeg, phaseName } from "../../science/moonPhase";
import { kidPhaseName } from "./OrbitScene";
import { sfx } from "../../audio/audio";

const EX = 330;
const EY = 300;
const R = 150;
const VX = 812;
const VY = 175;

export class CatcherScene extends MissionScene {
  private e = 200;
  private speed = 30;
  private targets: number[] = [];
  private idx = 0;
  private misses = 0;
  private slow = false;
  private g!: Phaser.GameObjects.Graphics;
  private viewG!: Phaser.GameObjects.Graphics;
  private targetG!: Phaser.GameObjects.Graphics;
  private hintG!: Phaser.GameObjects.Graphics;
  private targetText!: Phaser.GameObjects.Text;
  private nameText!: Phaser.GameObjects.Text;
  private album: Phaser.GameObjects.Container[] = [];
  private flash!: Phaser.GameObjects.Rectangle;
  private showTargetPicture = true;
  private spin = 0;
  private qText!: Phaser.GameObjects.Text;

  constructor() {
    super("catcher");
  }

  protected build() {
    this.e = 200;
    this.idx = 0;
    this.misses = 0;
    this.slow = false;
    this.album = [];
    this.speed = this.nav ? 38 : 28;
    this.targets = this.nav ? [180, 90, 315, 135, 270, 45, 225] : [180, 90, 45, 135, 270];
    if (!this.sandbox) Phaser.Utils.Array.Shuffle(this.targets);
    this.showTargetPicture = !this.nav;

    drawSun(this, -40, EY, this.reduced);
    this.g = this.add.graphics().setDepth(2);
    this.hintG = this.add.graphics().setDepth(3);

    const panel = this.add.graphics().setDepth(1);
    panel.fillStyle(0x070a24, 0.85);
    panel.fillRoundedRect(VX - 140, VY - 110, 280, 250, 26);
    panel.lineStyle(4, 0x7ff7ff, 0.6);
    panel.strokeRoundedRect(VX - 140, VY - 110, 280, 250, 26);
    label(this, VX, VY - 88, "Moon camera", 20, "#7ff7ff").setDepth(2);
    this.viewG = this.add.graphics().setDepth(2);
    this.nameText = label(this, VX, VY + 112, "", 22).setDepth(2);

    // target card
    const card = this.add.graphics().setDepth(1);
    card.fillStyle(0xfff6d6, 1);
    card.fillRoundedRect(VX - 140, 300, 280, 120, 22);
    this.targetG = this.add.graphics().setDepth(2);
    this.targetText = label(this, VX + 40, 360, "", 22, "#3a2a00").setDepth(2);
    this.targetText.setStroke("#fff6d6", 0).setWordWrapWidth(170);
    this.qText = label(this, VX - 75, 368, "?", 34, "#8a6a00").setDepth(3).setStroke("#e8dcae", 0).setVisible(false);
    label(this, VX - 90, 318, "FIND:", 16, "#8a6a00").setDepth(2).setStroke("#fff6d6", 0);

    const snap = button(this, VX, 490, 260, 92, "SNAP!", 0xff6b8b, () => this.snap());
    snap.setDepth(5);

    // album slots across the top
    label(this, 70, 110, "Album", 18, "#ffe8a3");
    for (let i = 0; i < this.targets.length; i++) {
      const slot = this.add.graphics();
      slot.lineStyle(3, 0xffffff, 0.3);
      slot.strokeRoundedRect(140 + i * 66 - 28, 82, 56, 56, 10);
    }

    this.flash = this.add.rectangle(VX, VY + 15, 280, 250, 0xffffff, 0).setDepth(10);

    if (this.sandbox) {
      this.targetText.setText("Free play: snap any shape!");
    } else this.newTarget();
  }

  private newTarget() {
    this.slow = false;
    this.hintG.clear();
    const t = this.targets[this.idx];
    const name = this.nav ? phaseName(t) : kidPhaseName(t);
    this.targetText.setText(name);
    this.targetG.clear();
    if (this.showTargetPicture) drawPhase(this.targetG, VX - 75, 368, 34, t);
    else {
      this.targetG.fillStyle(0xe8dcae, 1);
      this.targetG.fillCircle(VX - 75, 368, 34);
    }
    this.qText.setVisible(!this.showTargetPicture);
    this.progress(this.idx, this.targets.length, `Photograph: ${name}`);
    const lines = this.nav
      ? [`Snap a ${name}!`, `Next: ${name}. Lit on which side?`, `Find the ${name}.`]
      : [`Snap the ${name}!`, `Wait for the ${name}... then SNAP!`, `Can you catch the ${name}?`];
    this.say(this.idx % 2 ? "nova" : "luna", lines[this.idx % lines.length], "happy");
    this.poke();
  }

  protected showHint(level: number) {
    const t = this.targets[this.idx];
    if (t === undefined) return;
    if (level <= 1) {
      this.say("nova", "The Moon keeps going round. Your shape WILL come back. Watch the camera!", "think");
      if (this.nav) {
        this.showTargetPicture = true;
        this.targetG.clear();
        drawPhase(this.targetG, VX - 75, 368, 34, t);
        this.qText.setVisible(false);
      }
    } else {
      this.say("luna", "I'll slow the Moon down. Snap when it reaches the glowing ring!", "happy");
      this.slow = true;
      const p = this.posFor(t);
      this.hintG.clear();
      this.hintG.lineStyle(5, COLORS.gold, 1);
      this.hintG.strokeCircle(p.x, p.y, 36);
    }
  }

  private posFor(e: number) {
    const th = Phaser.Math.DegToRad(180 + e);
    return { x: EX + R * Math.cos(th), y: EY - R * Math.sin(th) };
  }

  private snap() {
    if (this.finished) return;
    sfx.shutter();
    this.flash.setAlpha(0.9);
    this.tweens.add({ targets: this.flash, alpha: 0, duration: 260 });
    this.poke();
    const photo = this.makePhoto(this.e);
    if (this.sandbox) {
      this.flyPhoto(photo, this.album.length % 7);
      this.album.push(photo);
      return;
    }
    const t = this.targets[this.idx];
    const tol = this.nav ? 15 : 22;
    if (angleGap(this.e, t) <= tol) {
      sfx.success();
      burst(this, VX, VY);
      this.flyPhoto(photo, this.idx);
      this.album.push(photo);
      this.idx++;
      this.speed += 4;
      if (this.idx >= this.targets.length) {
        this.progress(this.targets.length, this.targets.length, "Album full!");
        this.say("nova", "Album complete! Look: the shapes grow, then shrink, in the same order. Beep!", "cheer");
        this.complete(this.misses <= 1, "Sharp Shooter: one miss or fewer", `Photographed ${this.targets.length} Moon phases with ${this.misses} miss${this.misses === 1 ? "" : "es"}.`);
      } else this.time.delayedCall(700, () => this.newTarget());
    } else {
      this.misses++;
      sfx.oops();
      const got = this.nav ? phaseName(this.e) : kidPhaseName(this.e);
      const want = this.nav ? phaseName(t) : kidPhaseName(t);
      const sameName = got === want;
      this.say("nova", sameName ? `Close! Right shape, but lit on the wrong side. It'll come round again!` : `Oops, that's a ${got}. We need a ${want}. It'll come round again!`, "oops");
      this.tweens.add({ targets: photo, y: photo.y + 80, alpha: 0, angle: 25, duration: 700, onComplete: () => photo.destroy() });
      if (this.misses === 3 && !this.nav) this.bridge.emit("stuck", undefined);
    }
  }

  private makePhoto(e: number) {
    const c = this.add.container(VX, VY + 10).setDepth(12);
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(-34, -34, 68, 76, 6);
    g.fillStyle(0x0b1033, 1);
    g.fillRect(-28, -28, 56, 56);
    drawPhase(g, 0, 0, 22, e);
    c.add(g);
    return c;
  }

  private flyPhoto(photo: Phaser.GameObjects.Container, slot: number) {
    this.tweens.add({ targets: photo, x: 140 + slot * 66, y: 112, scale: 0.78, angle: Phaser.Math.Between(-6, 6), duration: 600, ease: "cubic.out" });
  }

  update(_t: number, dt: number) {
    const sp = this.finished ? 12 : this.slow ? this.speed * 0.45 : this.speed;
    this.e = normalizeDeg(this.e + (sp * dt) / 1000);
    this.spin += dt * 0.0006;
    const g = this.g;
    g.clear();
    g.lineStyle(3, 0xffffff, 0.2);
    g.strokeCircle(EX, EY, R);
    drawEarthTop(g, EX, EY, 40, this.spin);
    const p = this.posFor(this.e);
    g.lineStyle(2, 0x7ff7ff, 0.35);
    g.lineBetween(EX, EY, p.x, p.y);
    drawLitBody(g, p.x, p.y, 25, Math.PI, COLORS.moonLit, COLORS.moonDark);
    this.viewG.clear();
    drawPhase(this.viewG, VX, VY + 10, 72, this.e);
    this.nameText.setText(this.nav ? "" : kidPhaseName(this.e));
  }
}
