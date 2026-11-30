/** Shared drawing helpers for the Phaser scenes (all art is drawn in code). */
import Phaser from "phaser";
import { normalizeDeg } from "../science/moonPhase";

export const W = 1024;
export const H = 576;
export const COLORS = {
  space: 0x0b1033,
  space2: 0x1a1f5c,
  moonLit: 0xf4f1e4,
  moonDark: 0x3a3f66,
  earthSea: 0x2f7de1,
  earthLand: 0x48c774,
  earthNight: 0x1d2a63,
  sun: 0xffd166,
  gold: 0xffd166,
  pink: 0xff6b8b,
  cyan: 0x7ff7ff,
  white: 0xffffff,
};

/** Make the small reusable textures (soft dot, star, spark) once per game. */
export function ensureTextures(scene: Phaser.Scene) {
  if (!scene.textures.exists("dot")) {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    for (let r = 16; r > 0; r--) {
      g.fillStyle(0xffffff, (1 - r / 16) * 0.25 + 0.02);
      g.fillCircle(16, 16, r);
    }
    g.generateTexture("dot", 32, 32);
    g.destroy();
  }
  if (!scene.textures.exists("spark")) {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(6, 6, 6);
    g.generateTexture("spark", 12, 12);
    g.destroy();
  }
  if (!scene.textures.exists("star5")) {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 1);
    const pts: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 16 : 7;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push(new Phaser.Math.Vector2(16 + r * Math.cos(a), 16 + r * Math.sin(a)));
    }
    g.fillPoints(pts, true);
    g.generateTexture("star5", 32, 32);
    g.destroy();
  }
  if (!scene.textures.exists("rock")) {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x9a8f86, 1);
    const pts: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const r = 12 + (i % 3) * 2.5;
      pts.push(new Phaser.Math.Vector2(16 + r * Math.cos(a), 16 + r * Math.sin(a)));
    }
    g.fillPoints(pts, true);
    g.fillStyle(0x7a7068, 1);
    g.fillCircle(12, 13, 3);
    g.fillCircle(20, 19, 2.5);
    g.generateTexture("rock", 32, 32);
    g.destroy();
  }
}

/** A twinkling, slowly drifting starfield with parallax layers. */
export function starfield(scene: Phaser.Scene, count = 120, reduced = false) {
  const bg = scene.add.graphics();
  bg.fillGradientStyle(COLORS.space, COLORS.space, COLORS.space2, COLORS.space2, 1);
  bg.fillRect(0, 0, W, H);
  bg.setDepth(-100);
  const rnd = new Phaser.Math.RandomDataGenerator(["skylark"]);
  for (let i = 0; i < count; i++) {
    const s = scene.add.image(rnd.between(0, W), rnd.between(0, H), "spark");
    const size = rnd.realInRange(0.12, 0.38);
    s.setScale(size).setAlpha(rnd.realInRange(0.3, 0.9)).setDepth(-90);
    if (!reduced) {
      scene.tweens.add({
        targets: s,
        alpha: { from: s.alpha, to: 0.15 },
        duration: rnd.between(900, 2600),
        yoyo: true,
        repeat: -1,
        delay: rnd.between(0, 2000),
      });
    }
  }
  return bg;
}

/** Polygon points for the sunlit part of the Moon as seen from Earth (waxing lit on the right). */
export function phasePoints(elongation: number, r: number, steps = 36): Phaser.Math.Vector2[] {
  const e = (normalizeDeg(elongation) * Math.PI) / 180;
  const waxing = normalizeDeg(elongation) <= 180;
  const side = waxing ? 1 : -1;
  const pts: Phaser.Math.Vector2[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = -Math.PI / 2 + (i / steps) * Math.PI;
    pts.push(new Phaser.Math.Vector2(side * r * Math.cos(t), r * Math.sin(t)));
  }
  for (let i = steps; i >= 0; i--) {
    const t = -Math.PI / 2 + (i / steps) * Math.PI;
    pts.push(new Phaser.Math.Vector2(side * r * Math.cos(e) * Math.cos(t), r * Math.sin(t)));
  }
  return pts;
}

/** Draw the Moon as seen from Earth at a given elongation, centred on (x, y). */
export function drawPhase(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, elongation: number, lit = COLORS.moonLit, dark = COLORS.moonDark) {
  g.fillStyle(dark, 1);
  g.fillCircle(x, y, r);
  const pts = phasePoints(elongation, r).map((p) => new Phaser.Math.Vector2(p.x + x, p.y + y));
  g.fillStyle(lit, 1);
  g.fillPoints(pts, true);
  // craters (subtle) drawn over both halves
  g.fillStyle(0x000000, 0.08);
  g.fillCircle(x - r * 0.3, y - r * 0.25, r * 0.18);
  g.fillCircle(x + r * 0.25, y + r * 0.3, r * 0.13);
  g.fillCircle(x + r * 0.35, y - r * 0.35, r * 0.09);
  g.fillCircle(x - r * 0.15, y + r * 0.45, r * 0.08);
  g.lineStyle(Math.max(2, r * 0.04), 0xffffff, 0.25);
  g.strokeCircle(x, y, r);
}

/** Top-down body lit from a direction (radians; the direction the light comes FROM). */
export function drawLitBody(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, lightFrom: number, lit: number, dark: number) {
  g.fillStyle(dark, 1);
  g.fillCircle(x, y, r);
  g.fillStyle(lit, 1);
  g.slice(x, y, r, lightFrom - Math.PI / 2, lightFrom + Math.PI / 2, false);
  g.fillPath();
}

export function drawEarthTop(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, spin = 0) {
  drawLitBody(g, x, y, r, Math.PI, COLORS.earthSea, COLORS.earthNight);
  // continents (only visible on the day side, faded on the night side)
  for (let i = 0; i < 4; i++) {
    const a = spin + i * 1.7;
    const cx = x + Math.cos(a) * r * 0.5;
    const cy = y + Math.sin(a) * r * 0.5;
    const day = Math.cos(a) < 0.1;
    g.fillStyle(day ? COLORS.earthLand : 0x2c5a3f, day ? 1 : 0.7);
    g.fillCircle(cx, cy, r * 0.22);
  }
  g.lineStyle(3, 0x9fd3ff, 0.6);
  g.strokeCircle(x, y, r + 2);
}

/** Sun glow at the left edge with light rays toward the right. */
export function drawSun(scene: Phaser.Scene, x: number, y: number, reduced = false) {
  const glow = scene.add.image(x, y, "dot").setScale(9).setTint(COLORS.sun).setAlpha(0.9).setDepth(-50);
  const core = scene.add.circle(x, y, 70, COLORS.sun).setDepth(-49);
  const rays = scene.add.graphics().setDepth(-60);
  for (let i = -3; i <= 3; i++) {
    for (let k = 0; k < 6; k++) {
      rays.lineStyle(3, 0xfff2c0, 0.16 - k * 0.025);
      rays.lineBetween(x + 90 + k * 22, y + i * 62, x + 108 + k * 22, y + i * 62);
    }
  }
  if (!reduced) scene.tweens.add({ targets: glow, scale: 9.6, duration: 1800, yoyo: true, repeat: -1, ease: "sine.inOut" });
  return { glow, core, rays };
}

export function burst(scene: Phaser.Scene, x: number, y: number, tint = COLORS.gold, n = 24) {
  const e = scene.add.particles(x, y, "star5", {
    speed: { min: 120, max: 360 },
    lifespan: 900,
    scale: { start: 0.9, end: 0 },
    rotate: { min: 0, max: 360 },
    tint: [tint, 0xffffff, COLORS.cyan],
    emitting: false,
  });
  e.setDepth(50);
  e.explode(n);
  scene.time.delayedCall(1200, () => e.destroy());
}

export function label(scene: Phaser.Scene, x: number, y: number, text: string, size = 26, color = "#ffffff") {
  return scene.add
    .text(x, y, text, {
      fontFamily: "Fredoka Variable, Nunito Variable, sans-serif",
      fontSize: `${size}px`,
      color,
      fontStyle: "600",
      align: "center",
      stroke: "#0b1033",
      strokeThickness: Math.round(size / 6),
    })
    .setOrigin(0.5);
}

/** A big, chunky, kid-sized button drawn in Phaser. */
export function button(scene: Phaser.Scene, x: number, y: number, w: number, h: number, text: string, color: number, onTap: () => void) {
  const c = scene.add.container(x, y);
  const shadow = scene.add.graphics();
  shadow.fillStyle(0x000000, 0.25);
  shadow.fillRoundedRect(-w / 2, -h / 2 + 6, w, h, h / 2.6);
  const bg = scene.add.graphics();
  const paint = (col: number) => {
    bg.clear();
    bg.fillStyle(col, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2.6);
    bg.fillStyle(0xffffff, 0.25);
    bg.fillRoundedRect(-w / 2 + 8, -h / 2 + 6, w - 16, h * 0.3, h / 5);
  };
  paint(color);
  const t = label(scene, 0, 0, text, Math.min(30, h * 0.42));
  c.add([shadow, bg, t]);
  c.setSize(w, h);
  c.setInteractive({ useHandCursor: true });
  c.on("pointerdown", () => {
    scene.tweens.add({ targets: c, scaleX: 0.92, scaleY: 0.92, duration: 70, yoyo: true });
    onTap();
  });
  return Object.assign(c, { setLabel: (s: string) => t.setText(s), repaint: paint });
}

/** Nova the rover, side view, drawn around its wheel-base centre (x, y). */
export function drawRover(g: Phaser.GameObjects.Graphics, x: number, y: number, s: number, body = 0xf2f4ff, dark = 0xb8bde6, wheelSpin = 0) {
  for (const wx of [-26, 0, 26]) {
    g.fillStyle(0x2b2f55, 1);
    g.fillCircle(x + wx * s, y - 9 * s, 10 * s);
    g.fillStyle(0x8890c8, 1);
    g.fillCircle(x + wx * s + Math.cos(wheelSpin) * 4 * s, y - 9 * s + Math.sin(wheelSpin) * 4 * s, 3 * s);
  }
  g.fillStyle(body, 1);
  g.lineStyle(3 * s, dark, 1);
  g.fillRoundedRect(x - 36 * s, y - 42 * s, 72 * s, 26 * s, 10 * s);
  g.strokeRoundedRect(x - 36 * s, y - 42 * s, 72 * s, 26 * s, 10 * s);
  g.fillStyle(dark, 1);
  g.fillRect(x - 4 * s, y - 56 * s, 8 * s, 16 * s);
  g.fillStyle(body, 1);
  g.fillRoundedRect(x - 28 * s, y - 90 * s, 56 * s, 38 * s, 14 * s);
  g.strokeRoundedRect(x - 28 * s, y - 90 * s, 56 * s, 38 * s, 14 * s);
  g.fillStyle(0x1b1f4a, 1);
  g.fillRoundedRect(x - 22 * s, y - 85 * s, 44 * s, 28 * s, 10 * s);
  g.fillStyle(0x7ff7ff, 1);
  g.fillCircle(x - 9 * s, y - 72 * s, 4 * s);
  g.fillCircle(x + 9 * s, y - 72 * s, 4 * s);
  g.lineStyle(2 * s, dark, 1);
  g.lineBetween(x + 16 * s, y - 90 * s, x + 22 * s, y - 104 * s);
  g.fillStyle(0xff6b8b, 1);
  g.fillCircle(x + 22 * s, y - 106 * s, 4 * s);
}

export function hex(c: string): number {
  return parseInt(c.replace("#", ""), 16);
}
