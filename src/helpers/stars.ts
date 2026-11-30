/**
 * Real star positions (J2000, degrees), approximate visual magnitudes and
 * approximate distances in light-years. Distances for the Orion stars are
 * uncertain by 10–30%, so the game only shows Big Dipper distances, which
 * are well measured.
 */
export type Star = { id: string; name: string; ra: number; dec: number; mag: number; ly?: number };

export const ORION: Star[] = [
  { id: "betelgeuse", name: "Betelgeuse", ra: 88.79, dec: 7.41, mag: 0.5 },
  { id: "rigel", name: "Rigel", ra: 78.63, dec: -8.2, mag: 0.13 },
  { id: "bellatrix", name: "Bellatrix", ra: 81.28, dec: 6.35, mag: 1.64 },
  { id: "saiph", name: "Saiph", ra: 86.94, dec: -9.67, mag: 2.06 },
  { id: "alnitak", name: "Alnitak", ra: 85.19, dec: -1.94, mag: 1.77 },
  { id: "alnilam", name: "Alnilam", ra: 84.05, dec: -1.2, mag: 1.69 },
  { id: "mintaka", name: "Mintaka", ra: 83.0, dec: -0.3, mag: 2.23 },
  { id: "meissa", name: "Meissa", ra: 83.78, dec: 9.93, mag: 3.4 },
  { id: "hatysa", name: "Hatysa", ra: 83.86, dec: -5.91, mag: 2.77 },
  { id: "tabit", name: "Tabit", ra: 72.46, dec: 6.96, mag: 3.2 },
  { id: "sirius", name: "Sirius", ra: 101.29, dec: -16.72, mag: -1.46 },
  { id: "aldebaran", name: "Aldebaran", ra: 68.98, dec: 16.51, mag: 0.86 },
  { id: "procyon", name: "Procyon", ra: 114.83, dec: 5.22, mag: 0.34 },
];
export const BELT = ["alnitak", "alnilam", "mintaka"];

export const DIPPER: Star[] = [
  { id: "dubhe", name: "Dubhe", ra: 165.93, dec: 61.75, mag: 1.8, ly: 123 },
  { id: "merak", name: "Merak", ra: 165.46, dec: 56.38, mag: 2.4, ly: 79 },
  { id: "phecda", name: "Phecda", ra: 178.46, dec: 53.69, mag: 2.4, ly: 84 },
  { id: "megrez", name: "Megrez", ra: 183.86, dec: 57.03, mag: 3.3, ly: 81 },
  { id: "alioth", name: "Alioth", ra: 193.51, dec: 55.96, mag: 1.8, ly: 83 },
  { id: "mizar", name: "Mizar", ra: 200.98, dec: 54.93, mag: 2.2, ly: 83 },
  { id: "alkaid", name: "Alkaid", ra: 206.89, dec: 49.31, mag: 1.9, ly: 104 },
];
/** A few fainter Ursa Major stars, so children can draw their own pictures. */
export const URSA_EXTRA: Star[] = [
  { id: "muUMa", name: "Tania Australis", ra: 155.58, dec: 41.5, mag: 3.1 },
  { id: "psiUMa", name: "Psi UMa", ra: 167.42, dec: 44.5, mag: 3.0 },
  { id: "chiUMa", name: "Alkafzah", ra: 176.51, dec: 47.78, mag: 3.7 },
  { id: "omicronUMa", name: "Muscida", ra: 127.57, dec: 60.72, mag: 3.4 },
  { id: "thetaUMa", name: "Theta UMa", ra: 143.21, dec: 51.68, mag: 3.2 },
  { id: "iotaUMa", name: "Talitha", ra: 134.8, dec: 48.04, mag: 3.1 },
  { id: "lambdaUMa", name: "Tania Borealis", ra: 154.27, dec: 42.91, mag: 3.5 },
];

export const CRUX: Star[] = [
  { id: "acrux", name: "Acrux", ra: 186.65, dec: -63.1, mag: 0.8 },
  { id: "mimosa", name: "Mimosa", ra: 191.93, dec: -59.69, mag: 1.25 },
  { id: "gacrux", name: "Gacrux", ra: 187.79, dec: -57.11, mag: 1.6 },
  { id: "imai", name: "Imai", ra: 183.79, dec: -58.75, mag: 2.8 },
];
export const FALSE_CROSS: Star[] = [
  { id: "avior", name: "Avior", ra: 125.63, dec: -59.51, mag: 1.86 },
  { id: "aspidiske", name: "Aspidiske", ra: 139.27, dec: -59.28, mag: 2.21 },
  { id: "markeb", name: "Markeb", ra: 140.53, dec: -55.01, mag: 2.47 },
  { id: "deltaVel", name: "Delta Velorum", ra: 131.18, dec: -54.71, mag: 1.96 },
];
export const POINTERS: Star[] = [
  { id: "rigilKent", name: "Alpha Centauri", ra: 219.9, dec: -60.84, mag: -0.27 },
  { id: "hadar", name: "Hadar", ra: 210.96, dec: -60.37, mag: 0.61 },
];

const D = Math.PI / 180;

/** Flat sky map around (ra0, dec0): east is to the LEFT, as on a real sky. */
export function skyXY(s: { ra: number; dec: number }, ra0: number, dec0: number, scale: number) {
  const ra = ((s.ra - ra0 + 540) % 360) - 180;
  return { x: -ra * Math.cos(dec0 * D) * scale, y: -(s.dec - dec0) * scale };
}

/** Map around the south celestial pole: r = degrees from the pole. */
export function southPolarXY(s: { ra: number; dec: number }, raUp: number, scale: number, rot = 0) {
  const r = (90 + s.dec) * scale;
  const t = (-(s.ra - raUp) + rot) * D;
  return { x: r * Math.sin(t), y: -r * Math.cos(t) };
}

/** 3D position (light-years) of a star, Earth at the origin. */
export function xyz(s: Star) {
  const r = s.ly ?? 100;
  return { x: r * Math.cos(s.dec * D) * Math.cos(s.ra * D), y: r * Math.cos(s.dec * D) * Math.sin(s.ra * D), z: r * Math.sin(s.dec * D) };
}

/** Bigger dot for a brighter star (smaller magnitude). */
export function dotSize(mag: number) {
  return Math.max(1.6, 5.2 - mag * 1.1);
}
