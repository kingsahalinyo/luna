/**
 * Transit maths for the exoplanet labs. Discs are seen edge-on, the planet
 * crossing the middle of its star. Limb darkening is ignored, which is
 * fine for a children's model.
 */

/** Area where two circles overlap: radii R and r, centres d apart. */
export function overlapArea(d: number, R: number, r: number): number {
  if (d >= R + r) return 0;
  if (d <= Math.abs(R - r)) return Math.PI * Math.min(R, r) ** 2;
  const a = r * r * Math.acos((d * d + r * r - R * R) / (2 * d * r));
  const b = R * R * Math.acos((d * d + R * R - r * r) / (2 * d * R));
  const c = 0.5 * Math.sqrt((-d + r + R) * (d + r - R) * (d - r + R) * (d + r + R));
  return a + b - c;
}

/**
 * Star brightness (1 = full) with the planet centre `x` star-radii from the
 * star's centre. `ratio` is planet radius / star radius.
 */
export function transitBrightness(x: number, ratio: number): number {
  return 1 - overlapArea(Math.abs(x), 1, ratio) / Math.PI;
}

/** Deepest dip for a planet of this size: (Rp/Rs)^2. */
export function dipDepth(ratio: number): number {
  return ratio * ratio;
}

/** Simulated nightly light curve with transits every `period` nights. */
export function lightCurve(nights: number, period: number, first: number, ratio: number, step = 0.1): { t: number; b: number }[] {
  const out: { t: number; b: number }[] = [];
  const halfWidth = 0.6; // nights from first contact to mid-transit, for display
  for (let t = 0; t <= nights + 1e-9; t += step) {
    const phase = ((t - first) % period + period) % period;
    const dt = Math.min(phase, period - phase);
    const x = (dt / halfWidth) * (1 + ratio);
    out.push({ t: Math.round(t * 10) / 10, b: transitBrightness(x, ratio) });
  }
  return out;
}
