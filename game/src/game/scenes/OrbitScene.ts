import Phaser from "phaser";
import { MissionScene } from "../MissionScene";
import { COLORS, H, burst, button, drawEarthTop, drawLitBody, drawPhase, drawSun, label } from "../draw";
import { angleGap, daysSinceNew, normalizeDeg, phaseName } from "../../science/moonPhase";
import { sfx } from "../../audio/audio";

const EX = 360;
const EY = 275;
const R = 165;
const VX = 812;
const VY = 205;
const VR = 92;

export function kidPhaseName(e: number): string {
  const n = phaseName(e);
  if (n.includes("crescent")) return "Crescent";
  if (n.includes("gibbous")) return "Gibbous";
  if (n.includes("quarter")) return "Half Moon";
  return n;
}

interface Task {
  say: string;
  label: string;
  target: number;
  test: (e: number) => boolean;
}

export class OrbitScene extends MissionScene {
  private e = 300;
  private orbitG!: Phaser.GameObjects.Graphics;
  private viewG!: Phaser.GameObjects.Graphics;
  private hintG!: Phaser.GameObjects.Graphics;
  private moon!: Phaser.GameObjects.Container;
  private moonG!: Phaser.GameObjects.Graphics;
  private nameText!: Phaser.GameObjects.Text;
  private taskText!: Phaser.GameObjects.Text;
  private dayText!: Phaser.GameObjects.Text;
  private shadowOn = false;
  private shadowG!: Phaser.GameObjects.Graphics;
  private shadowBtn!: ReturnType<typeof button>;
  private tasks: Task[] = [];
  private taskIndex = 0;
  private holdMs = 0;
  private dragging = false;
  private lapTravel = 0;
  private lap = false;
  private eclipseShown = false;
  private earthSpin = 0;

  constructor() {
    super("orbit");
  }

  protected build() {
    this.e = 300;
    this.taskIndex = 0;
    this.holdMs = 0;
    this.lapTravel = 0;
    this.lap = false;
    this.shadowOn = false;
    this.eclipseShown = false;
    drawSun(this, -30, EY, this.reduced);
    label(this, 70, EY + 110, "Sun", 22, "#ffe8a3");

    this.shadowG = this.add.graphics().setDepth(1);
    this.orbitG = this.add.graphics().setDepth(2);
    this.hintG = this.add.graphics().setDepth(3);
    this.moonG = this.add.graphics();
    this.moon = this.add.container(0, 0, [this.moonG]).setDepth(5);
    label(this, EX, EY + 72, "You on Earth", 18, "#bfe6ff").setDepth(4);

    // "View from Earth" window
    const frame = this.add.graphics().setDepth(1);
    frame.fillStyle(0x070a24, 0.85);
    frame.fillRoundedRect(VX - 150, VY - 150, 300, 330, 28);
    frame.lineStyle(4, 0x7ff7ff, 0.6);
    frame.strokeRoundedRect(VX - 150, VY - 150, 300, 330, 28);
    label(this, VX, VY - 122, "View from Earth", 22, "#7ff7ff").setDepth(2);
    this.viewG = this.add.graphics().setDepth(2);
    this.nameText = label(this, VX, VY + 122, "", 28).setDepth(2);
    this.dayText = label(this, VX, VY + 156, "", 18, "#bfc7ff").setDepth(2);

    this.taskText = label(this, VX, 432, "", 22, "#ffe8a3").setDepth(2);
    this.taskText.setWordWrapWidth(300);

    this.shadowBtn = button(this, VX, 510, 290, 64, "Show Earth's shadow", 0x5b4fd6, () => {
      this.shadowOn = !this.shadowOn;
      this.shadowBtn.setLabel(this.shadowOn ? "Hide Earth's shadow" : "Show Earth's shadow");
      sfx.tap();
      this.poke();
    });
    this.shadowBtn.setDepth(6);
    this.shadowBtn.setVisible(this.sandbox);

    this.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
      const d = Phaser.Math.Distance.Between(p.x, p.y, EX, EY);
      if (d > 70 && d < R + 90 && p.x < 640) {
        this.dragging = true;
        this.setFromPointer(p);
        sfx.tap();
      }
    });
    this.input.on("pointermove", (p: Phaser.Input.Pointer) => {
      if (this.dragging && p.isDown) this.setFromPointer(p);
    });
    this.input.on("pointerup", () => (this.dragging = false));

    if (this.sandbox) {
      this.taskText.setText("Free play! Drag the Moon anywhere.");
    } else {
      this.tasks = this.makeTasks();
      this.startTask();
    }
    this.redraw();
  }

  private makeTasks(): Task[] {
    const tol = this.nav ? 11 : 18;
    const near = (t: number) => (e: number) => angleGap(e, t) <= tol;
    const list: Task[] = [
      { say: "Drag the Moon around Earth. Can you make a FULL Moon?", label: "Make a Full Moon", target: 180, test: near(180) },
      { say: "Now make a HALF Moon, lit on the right side.", label: "Make a Half Moon (lit on the right)", target: 90, test: near(90) },
    ];
    if (this.nav) {
      list.push(
        { say: "Make a third quarter Moon: half lit, on the LEFT side.", label: "Make a Third Quarter Moon", target: 270, test: near(270) },
        { say: "Make a waning crescent: a thin sliver on the left.", label: "Make a Waning Crescent", target: 320, test: (e) => e > 292 && e < 345 },
      );
    } else {
      list.push({ say: "Make a thin CRESCENT, like a smile.", label: "Make a thin Crescent", target: 40, test: (e) => (e > 18 && e < 70) || (e > 290 && e < 342) });
    }
    list.push({ say: "Can you make the Moon almost disappear? That's a NEW Moon.", label: "Make a New Moon", target: 0, test: near(0) });
    list.push({ say: "Now let's test Nova's idea. Turn on Earth's shadow. Where does it touch the Moon?", label: "Find where Earth's shadow touches the Moon", target: 180, test: (e) => this.shadowOn && angleGap(e, 180) <= 8 });
    return list;
  }

  private startTask() {
    const t = this.tasks[this.taskIndex];
    this.holdMs = 0;
    this.hintG.clear();
    this.taskText.setText(t.label);
    this.say(this.taskIndex % 2 === 0 ? "luna" : "nova", t.say, "happy");
    this.progress(this.taskIndex, this.tasks.length, t.label);
    if (this.taskIndex === this.tasks.length - 1) {
      this.shadowBtn.setVisible(true);
      this.shadowBtn.setScale(0);
      this.tweens.add({ targets: this.shadowBtn, scale: 1, duration: 400, ease: "back.out" });
    }
    this.poke();
  }

  protected showHint(level: number) {
    const t = this.tasks[this.taskIndex];
    if (!t) return;
    if (level <= 1) {
      if (this.taskIndex === this.tasks.length - 1) this.say("nova", "Tap the shadow button first. Then move the Moon into the grey shadow.", "think");
      else this.say("nova", "Look at the view window while you move the Moon. Watch the lit part grow or shrink.", "think");
    } else {
      this.say("luna", "Try putting the Moon where the glowing circle is!", "happy");
    }
    if (level >= 2) {
      this.hintG.clear();
      const p = this.posFor(t.target);
      this.hintG.lineStyle(5, COLORS.gold, 1);
      this.hintG.strokeCircle(p.x, p.y, 38);
      this.tweens.add({ targets: this.hintG, alpha: { from: 1, to: 0.3 }, duration: 500, yoyo: true, repeat: 5 });
    }
  }

  private posFor(e: number) {
    const th = Phaser.Math.DegToRad(180 + e);
    return { x: EX + R * Math.cos(th), y: EY - R * Math.sin(th) };
  }

  private setFromPointer(p: Phaser.Input.Pointer) {
    const th = Math.atan2(-(p.y - EY), p.x - EX);
    const ne = normalizeDeg(Phaser.Math.RadToDeg(th) - 180);
    let delta = ne - this.e;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    this.lapTravel = Math.max(0, this.lapTravel + delta);
    if (!this.lap && this.lapTravel >= 360) {
      this.lap = true;
      sfx.sparkle();
      this.say("nova", "Whoa, a full lap! That's one whole Moon month. Beep!", "wow");
    }
    this.e = ne;
    this.poke();
  }

  update(_t: number, dt: number) {
    this.earthSpin += dt * 0.0006;
    this.redraw();
    if (this.finished || this.sandbox) {
      this.checkEclipse();
      return;
    }
    const t = this.tasks[this.taskIndex];
    if (!t) return;
    if (t.test(this.e)) {
      this.holdMs += dt;
      if (this.holdMs > 450) this.taskDone();
    } else this.holdMs = 0;
    this.checkEclipse();
  }

  private checkEclipse() {
    const inShadow = this.shadowOn && angleGap(this.e, 180) <= 8;
    if (inShadow && !this.eclipseShown) {
      this.eclipseShown = true;
      if (this.sandbox) this.say("nova", "Eclipse! Earth's shadow only reaches the Moon at full Moon.", "wow");
    }
    if (!inShadow) this.eclipseShown = false;
  }

  private taskDone() {
    const p = this.posFor(this.e);
    burst(this, p.x, p.y);
    burst(this, VX, VY, COLORS.cyan, 18);
    sfx.success();
    this.taskIndex++;
    if (this.taskIndex >= this.tasks.length) {
      this.progress(this.tasks.length, this.tasks.length, "Done!");
      this.say("nova", "The shadow only touched the Moon at FULL Moon. That's an eclipse! So shadows don't make phases. Beep!", "wow");
      this.taskText.setText("Mission complete!");
      this.complete(this.lap, "Moon Lap: you moved the Moon all the way around", "Made full, half, crescent and new Moons, and found that Earth's shadow only reaches a full Moon.");
      return;
    }
    this.startTask();
  }

  private redraw() {
    const g = this.orbitG;
    g.clear();
    // orbit path
    g.lineStyle(3, 0xffffff, 0.22);
    g.strokeCircle(EX, EY, R);
    for (let a = 0; a < 360; a += 30) {
      const p = this.posFor(a);
      g.fillStyle(0xffffff, 0.25);
      g.fillCircle(p.x, p.y, 3);
    }
    // direction arrow (counter-clockwise)
    const ap = this.posFor(225);
    g.fillStyle(0xffffff, 0.35);
    g.fillTriangle(ap.x - 10, ap.y - 6, ap.x + 8, ap.y - 12, ap.x + 2, ap.y + 8);
    drawEarthTop(g, EX, EY, 42, this.earthSpin);

    // Earth's shadow (a band away from the Sun)
    this.shadowG.clear();
    if (this.shadowOn) {
      this.shadowG.fillStyle(0x000000, 0.45);
      this.shadowG.fillRect(EX, EY - 40, 1000, 80);
      this.shadowG.fillStyle(0x000000, 0.2);
      this.shadowG.fillRect(EX, EY - 52, 1000, 104);
    }

    // Moon (top-down: lit half faces the Sun on the left)
    const p = this.posFor(this.e);
    const eclipse = this.shadowOn && angleGap(this.e, 180) <= 8;
    this.moonG.clear();
    this.moonG.fillStyle(0xffffff, this.dragging ? 0.15 : 0.08);
    this.moonG.fillCircle(0, 0, 42);
    drawLitBody(this.moonG, 0, 0, 27, Math.PI, eclipse ? 0xc8553d : COLORS.moonLit, COLORS.moonDark);
    this.moonG.lineStyle(3, 0xffffff, 0.5);
    this.moonG.strokeCircle(0, 0, 27);
    this.moon.setPosition(p.x, p.y);

    // sightline from Earth to Moon
    g.lineStyle(2, 0x7ff7ff, 0.35);
    g.lineBetween(EX, EY, p.x, p.y);

    // View from Earth
    this.viewG.clear();
    drawPhase(this.viewG, VX, VY, VR, this.e, eclipse ? 0xc8553d : COLORS.moonLit);
    const name = eclipse ? "Lunar eclipse!" : this.nav ? phaseName(this.e) : kidPhaseName(this.e);
    this.nameText.setText(name);
    this.dayText.setText(this.nav ? `Day ${daysSinceNew(this.e).toFixed(1)} of 29.5` : `Day ${Math.round(daysSinceNew(this.e))}`);
  }
}

export const ORBIT_LAYOUT = { EX, EY, R, H };
