/** 2D line-of-sight helpers for the radio relay lab (screen coordinates, y down). */
export type Pt = { x: number; y: number };

/** Shortest distance from point c to the segment a–b. */
export function segmentDistance(a: Pt, b: Pt, c: Pt): number {
  const dx = b.x - a.x, dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((c.x - a.x) * dx + (c.y - a.y) * dy) / len2));
  return Math.hypot(a.x + t * dx - c.x, a.y + t * dy - c.y);
}

/** True when the straight path a–b passes through a round body (centre c, radius r). */
export function blockedByBody(a: Pt, b: Pt, c: Pt, r: number): boolean {
  return segmentDistance(a, b, c) < r;
}

/** A point on the surface of a body at `deg` (0 = right, 90 = up). */
export function surfacePoint(c: Pt, r: number, deg: number): Pt {
  const a = (deg * Math.PI) / 180;
  return { x: c.x + r * Math.cos(a), y: c.y - r * Math.sin(a) };
}

/**
 * Can a rover standing on a body's surface at `deg` see point p?
 * p must be above the rover's local horizon and the path must not cut the body.
 */
export function roverCanSee(c: Pt, r: number, deg: number, p: Pt): boolean {
  const a = (deg * Math.PI) / 180;
  const n = { x: Math.cos(a), y: -Math.sin(a) };
  const s = { x: c.x + (r + 0.5) * n.x, y: c.y + (r + 0.5) * n.y };
  const aboveHorizon = (p.x - s.x) * n.x + (p.y - s.y) * n.y > 0;
  return aboveHorizon && !blockedByBody(s, p, c, r - 0.5);
}
