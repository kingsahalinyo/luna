/** Rover paint and antenna toppers, earned with stars (never bought, never timed). */
export const PAINTS: Record<string, { body: string; dark: string; label: string; cost: number }> = {
  classic: { body: "#f2f4ff", dark: "#b8bde6", label: "Moon White", cost: 0 },
  mint: { body: "#bff5e0", dark: "#6fcfa9", label: "Mint", cost: 3 },
  sunset: { body: "#ffd2a8", dark: "#f29a5b", label: "Sunset", cost: 6 },
  nebula: { body: "#e3c8ff", dark: "#a77ef0", label: "Nebula", cost: 10 },
  comet: { body: "#a9e4ff", dark: "#4fb3e8", label: "Comet Blue", cost: 14 },
};

export const TOPPERS: Record<string, { label: string; cost: number }> = {
  none: { label: "Plain antenna", cost: 0 },
  star: { label: "Star tip", cost: 4 },
  ring: { label: "Saturn ring", cost: 8 },
  flower: { label: "Space flower", cost: 12 },
};

export const DECALS: Record<string, { label: string; cost: number }> = {
  none: { label: "No sticker", cost: 0 },
  moon: { label: "Crescent sticker", cost: 5 },
  comet: { label: "Comet sticker", cost: 9 },
  saturn: { label: "Ringed planet sticker", cost: 15 },
};
