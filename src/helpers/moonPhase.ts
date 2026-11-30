/**
 * Moon phase geometry for the orbit lab.
 *
 * `elongation` is the angle Sun–Earth–Moon in degrees, measured in the
 * direction the Moon travels (counter-clockwise seen from above Earth's
 * north pole). 0 = new Moon, 90 = first quarter, 180 = full,
 * 270 = third (last) quarter. The view is for an observer in the
 * northern hemisphere, so a waxing Moon is lit on the right.
 */

export const SYNODIC_MONTH_DAYS = 29.53;

export function normalizeDeg(d: number): number {
  return ((d % 360) + 360) % 360;
}

/** Fraction of the Moon's visible disc that is sunlit, 0..1. */
export function litFraction(elongation: number): number {
  return (1 - Math.cos((normalizeDeg(elongation) * Math.PI) / 180)) / 2;
}

/** Smallest angular gap between two angles, 0..180. */
export function angleGap(a: number, b: number): number {
  const d = Math.abs(normalizeDeg(a) - normalizeDeg(b));
  return d > 180 ? 360 - d : d;
}

export function isWaxing(elongation: number): boolean {
  const e = normalizeDeg(elongation);
  return e > 0 && e < 180;
}

/** Approximate days since new Moon for this elongation. */
export function daysSinceNew(elongation: number): number {
  return (normalizeDeg(elongation) / 360) * SYNODIC_MONTH_DAYS;
}

export function phaseName(elongation: number): string {
  const e = normalizeDeg(elongation);
  if (e < 10 || e > 350) return "New Moon";
  if (e < 80) return "Waxing crescent";
  if (e <= 100) return "First quarter";
  if (e < 170) return "Waxing gibbous";
  if (e <= 190) return "Full Moon";
  if (e < 260) return "Waning gibbous";
  if (e <= 280) return "Third quarter";
  return "Waning crescent";
}

/**
 * SVG path (centred on 0,0) for the sunlit part of a Moon disc of radius r
 * as seen from Earth. Returns "" for a new Moon.
 */
export function litPath(elongation: number, r: number): string {
  const e = normalizeDeg(elongation);
  const k = litFraction(e);
  if (k < 0.005) return "";
  if (k > 0.995) return `M0,${-r}A${r},${r} 0 1 1 0,${r}A${r},${r} 0 1 1 0,${-r}Z`;
  const rx = Math.abs(Math.cos((e * Math.PI) / 180)) * r;
  const crescent = k < 0.5;
  if (e < 180) {
    // Lit limb on the right.
    return `M0,${-r}A${r},${r} 0 0 1 0,${r}A${rx},${r} 0 0 ${crescent ? 0 : 1} 0,${-r}Z`;
  }
  // Waning: lit limb on the left.
  return `M0,${-r}A${r},${r} 0 0 0 0,${r}A${rx},${r} 0 0 ${crescent ? 1 : 0} 0,${-r}Z`;
}

/** True when the Moon sits inside Earth's shadow in this (flat, not-to-scale) model. */
export function inEarthShadow(elongation: number, halfWidthDeg = 9): boolean {
  return angleGap(elongation, 180) <= halfWidthDeg;
}
