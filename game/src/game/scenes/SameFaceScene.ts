import Phaser from "phaser";
import { MissionScene } from "../MissionScene";
import { COLORS, burst, button, drawEarthTop, drawLitBody, drawSun, label } from "../draw";
import { normalizeDeg } from "../../science/moonPhase";
import { sfx } from "../../audio/audio";

const EX = 350;
const EY = 285;
const R = 160;
const MR = 36;
const SX = 820;
const SY = 210;

/** Smallest signed difference between two angles in degrees (-180..180). */
function diff(a: number, b: number) {
  let d = normalizeDeg(a) - normalizeDeg(b);
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

export class SameFaceScene extends MissionScene {
  private part: "spin" | "far" | "done" = "spin";
  private e = 120; // orbit position (elongation)
  private alpha = 0; // direction Nova's spot faces (math degrees)
  private ratio = 0;
  private goodTravel = 0;
  private choices = 0;
  private g!: Phaser.GameObjects.Graphics;
  private skyG!: Phaser.GameObjects.Graphics;
  private skyText!: Phaser.GameObjects.Text;
  private ratioText!: Phaser.GameObjects.Text;
  private controls: Phaser.GameObjects.GameObject[] = [];
  private lostTimer = 0;
  private dragging = false;
  private spin = 0;

  constructor() {
    super("sameface");
  }

  protected build() {
    this.part = "spin";
    this.e = 120;
    this.ratio = 0;
    this.goodTravel = 0;
    this.choices = 0;
    this.controls = [];
    this.alpha = this.faceEarthAngle();
    drawSun(this, -40, EY, this.reduced);
    this.g = this.add.graphics().setDepth(2);

    const panel = this.add.graphics().setDepth(1);
    panel.fillStyle(0x070a24, 0.85);
    panel.fillRoundedRect(SX - 160, SY - 130, 320, 250, 26);
    panel.lineStyle(4, 0x7ff7ff, 0.6);
    panel.strokeRoundedRect(SX - 160, SY - 130, 320, 250, 26);
    label(this, SX, SY - 108, "Nova's sky", 20, "#7ff7ff").setDepth(2);
    this.skyG = this.add.graphics().setDepth(2);
    this.skyText = label(this, SX, SY + 92, "", 20).setDepth(3);
    this.ratioText = label(this, SX, 372, "", 22, "#ffe8a3").setDepth(3);

    this.buildSpinControls();
    this.say("nova", "I'm parked on the Moon, facing Earth. Hi Earth! Now the Moon starts moving...", "happy");
    this.progress(0, 2, "Keep Earth in Nova's sky");

    this.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
      if (this.part !== "far") return;
      const d = Phaser.Math.Distance.Between(p.x, p.y, EX, EY);
      if (d > 70 && d < R + 90 && p.x < 640) {
        this.dragging = true;
        this.setFromPointer(p);
      }
    });
    this.input.on("pointermove", (p: Phaser.Input.Pointer) => {
      if (this.dragging && p.isDown) this.setFromPointer(p);
    });
    this.input.on("pointerup", () => (this.dragging = false));
  }

  private faceEarthAngle() {
    // direction from the Moon toward Earth, in math degrees
    return normalizeDeg(180 + this.e + 180);
  }

  private posFor(e: number) {
    const th = Phaser.Math.DegToRad(180 + e);
    return { x: EX + R * Math.cos(th), y: EY - R * Math.sin(th) };
  }

  private buildSpinControls() {
    this.controls.forEach((c) => c.destroy());
    this.controls = [];
    if (this.nav) {
      const minus = button(this, SX - 110, 440, 90, 76, "−", 0x5b4fd6, () => this.setRatio(Math.max(0, this.ratio - 0.25)));
      const plus = button(this, SX + 110, 440, 90, 76, "+", 0x5b4fd6, () => this.setRatio(Math.min(3, this.ratio + 0.25)));
      this.controls.push(minus, plus);
      this.controls.push(label(this, SX, 440, "Spin\nspeed", 18, "#bfc7ff"));
    } else {
      const opts: [string, number][] = [
        ["Slow spin", 0.5],
        ["Medium spin", 1],
        ["Fast spin", 2],
      ];
      opts.forEach(([t, r], i) => {
        const b = button(this, SX - 105 + i * 105, 450, 100, 80, t.replace(" ", "\n"), [0x2ec4b6, 0x9b7bff, 0xff7a6b][i], () => this.setRatio(r));
        this.controls.push(b);
      });
    }
    this.setRatioText();
  }

  private setRatioText() {
    this.ratioText.setText(this.nav ? `Moon spins ${this.ratio} time${this.ratio === 1 ? "" : "s"} per orbit` : this.ratio === 0 ? "The Moon is not spinning" : `Spin: ${this.ratio === 0.5 ? "slow" : this.ratio === 1 ? "medium" : "fast"}`);
  }

  private setRatio(r: number) {
    if (this.part !== "spin") return;
    sfx.tap();
    this.ratio = r;
    this.choices++;
    this.alpha = this.faceEarthAngle();
    this.goodTravel = 0;
    this.lostTimer = 0;
    this.setRatioText();
    this.poke();
    this.say("luna", "Let's watch Nova's sky for a whole trip around Earth...", "think");
  }

  protected showHint(level: number) {
    if (this.part === "spin") {
      if (level <= 1) this.say("nova", "As the Moon goes around, it has to turn a little too, so my spot keeps facing Earth.", "think");
      else this.say("luna", this.nav ? "Try exactly 1 spin for every trip around Earth." : "Try the medium spin: one turn for every trip around Earth.", "happy");
    } else if (this.part === "far") {
      if (level <= 1) this.say("nova", "I'm on the far side now. Move the Moon so my side faces the Sun.", "think");
      else this.say("luna", "Drag the Moon to the side of Earth closest to the Sun. That's where the far side gets sunshine!", "happy");
    }
  }

  private setFromPointer(p: Phaser.Input.Pointer) {
    const th = Math.atan2(-(p.y - EY), p.x - EX);
    this.e = normalizeDeg(Phaser.Math.RadToDeg(th) - 180);
    this.alpha = normalizeDeg(this.faceEarthAngle() + 180); // Nova is on the far side
    this.poke();
  }

  private startFar() {
    this.part = "far";
    this.controls.forEach((c) => c.destroy());
    this.controls = [];
    this.ratioText.setText("Drag the Moon around Earth");
    this.e = 180;
    this.alpha = normalizeDeg(this.faceEarthAngle() + 180);
    this.say("nova", "Now I'll drive to the FAR side. It's dark here! Is it ALWAYS dark? Move the Moon to find out!", "wow");
    this.progress(1, 2, "Find sunshine on the far side");
    this.poke();
  }

  update(_t: number, dt: number) {
    this.spin += dt * 0.0006;
    const sec = dt / 1000;
    if (this.part === "spin") {
      const rate = 34; // degrees of orbit per second
      this.e = normalizeDeg(this.e + rate * sec);
      this.alpha = normalizeDeg(this.alpha + this.ratio * rate * sec);
      const off = diff(this.alpha, this.faceEarthAngle());
      const seesEarth = Math.abs(off) < 70;
      if (seesEarth) {
        this.goodTravel += rate * sec;
        this.lostTimer = 0;
        if (this.goodTravel >= 360 && this.ratio === 1) this.spinSolved();
      } else {
        this.goodTravel = 0;
        this.lostTimer += dt;
        if (this.lostTimer > 300 && this.lostTimer - dt <= 300) {
          sfx.oops();
          this.say("nova", this.ratio === 0 ? "Hey! Where did Earth go?! The Moon needs to turn!" : this.ratio > 1 ? "Whoa, too fast! Earth zoomed out of my sky!" : "Too slow! Earth is slipping away!", "oops");
        }
        // gently re-align after Earth is lost for a while, so the child can watch again
        if (this.lostTimer > 3500) {
          this.alpha = this.faceEarthAngle();
          this.lostTimer = 0;
        }
      }
    } else if (this.part === "far") {
      const sunOff = diff(this.alpha, 180);
      if (Math.abs(sunOff) < 50 && !this.finished) {
        this.part = "done";
        sfx.success();
        const p = this.posFor(this.e);
        burst(this, p.x, p.y);
        this.say("nova", "SUNSHINE on the far side! It's not a dark side. It's a FAR side! Beep!", "cheer");
        this.progress(2, 2, "Done!");
        this.complete(this.nav ? this.choices <= 4 : this.choices <= 1, this.nav ? "Spin Master: solved in 4 tries or fewer" : "Spin Master: right spin on the first try", "Found that the Moon spins once per orbit, and that the far side gets sunshine too.");
      }
    }
    this.draw();
  }

  private spinSolved() {
    this.part = "far";
    sfx.success();
    burst(this, SX, SY);
    this.say("luna", "You did it! One spin for every trip. That's why we always see the same face!", "cheer");
    this.time.delayedCall(2600, () => this.startFar());
    this.part = "done";
  }

  private draw() {
    const g = this.g;
    g.clear();
    g.lineStyle(3, 0xffffff, 0.2);
    g.strokeCircle(EX, EY, R);
    drawEarthTop(g, EX, EY, 40, this.spin);
    const p = this.posFor(this.e);
    drawLitBody(g, p.x, p.y, MR, Math.PI, COLORS.moonLit, COLORS.moonDark);
    g.lineStyle(3, 0xffffff, 0.45);
    g.strokeCircle(p.x, p.y, MR);
    // Nova's spot on the Moon
    const a = Phaser.Math.DegToRad(this.alpha);
    const nx = p.x + Math.cos(a) * (MR + 4);
    const ny = p.y - Math.sin(a) * (MR + 4);
    g.fillStyle(COLORS.pink, 1);
    g.fillCircle(nx, ny, 9);
    g.lineStyle(3, 0xffffff, 1);
    g.strokeCircle(nx, ny, 9);
    // Nova's line of sight
    g.lineStyle(2, COLORS.pink, 0.5);
    g.lineBetween(nx, ny, nx + Math.cos(a) * 60, ny - Math.sin(a) * 60);

    // Nova's sky panel
    const s = this.skyG;
    s.clear();
    const off = diff(this.alpha, this.faceEarthAngle());
    const sunOff = diff(this.alpha, 180);
    const sunUp = Math.abs(sunOff) < 90;
    s.fillStyle(0x02030f, 1);
    s.fillRoundedRect(SX - 140, SY - 90, 280, 150, 14);
    // stars
    for (let i = 0; i < 14; i++) {
      s.fillStyle(0xffffff, 0.6);
      s.fillCircle(SX - 130 + ((i * 53) % 260), SY - 80 + ((i * 37) % 90), 1.6);
    }
    if (Math.abs(off) < 70) {
      const ex = SX - (off / 70) * 120;
      drawEarthTop(s, ex, SY - 30, 26, this.spin);
    }
    if (sunUp) {
      const sx = SX - (sunOff / 90) * 120;
      s.fillStyle(COLORS.sun, 1);
      s.fillCircle(sx, SY - 52, 16);
    }
    s.fillStyle(sunUp ? 0xbdb8a6 : 0x3a3f66, 1);
    s.fillRoundedRect(SX - 140, SY + 20, 280, 40, { tl: 0, tr: 0, bl: 14, br: 14 });
    this.skyText.setText(this.part === "far" || this.part === "done" ? (sunUp ? "Daytime for Nova!" : "Night for Nova") : Math.abs(off) < 70 ? "Earth is in view!" : "Earth is gone!");
    if (this.part === "spin") {
      const pct = Math.min(1, this.goodTravel / 360);
      s.lineStyle(8, 0x2b2f55, 1);
      s.beginPath();
      s.arc(SX + 115, SY - 65, 16, 0, Math.PI * 2);
      s.strokePath();
      if (pct > 0) {
        s.lineStyle(8, COLORS.cyan, 1);
        s.beginPath();
        s.arc(SX + 115, SY - 65, 16, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
        s.strokePath();
      }
    }
  }
}
