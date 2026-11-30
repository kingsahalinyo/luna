/**
 * Everything the game remembers lives on this device only (localStorage).
 * No accounts, no network, no analytics: this keeps the game simple and
 * inside Google Play Families / COPPA expectations.
 */
import { useSyncExternalStore } from "react";

export type Tier = "explorer" | "navigator";

export interface JournalEntry {
  id: string;
  missionId: string;
  /** What the child actually did, shown back in the Star Journal. */
  evidence: string;
  date: string;
}

export interface SkyLog {
  date: string;
  /** Elongation in degrees of the shape the child saw (or -1 for "couldn't see it"). */
  seen: number;
}

export interface Profile {
  id: string;
  name: string;
  tier: Tier;
  suit: string; // suit colour id
  stars: Record<string, number>;
  predictions: Record<string, string>;
  journal: JournalEntry[];
  sky: SkyLog[];
  equipped: { paint: string; topper: string; decal: string };
  seenWorldIntro: Record<string, boolean>;
  created: string;
}

export interface Settings {
  voice: boolean;
  music: boolean;
  sfx: boolean;
  reducedMotion: boolean;
}

export interface SaveData {
  version: 2;
  profiles: Profile[];
  activeId: string | null;
  settings: Settings;
}

const KEY = "luna-nova.v2";

const defaultSettings: Settings = { voice: true, music: true, sfx: true, reducedMotion: false };

function blank(): SaveData {
  return { version: 2, profiles: [], activeId: null, settings: { ...defaultSettings } };
}

function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const parsed = JSON.parse(raw) as SaveData;
    if (parsed.version !== 2 || !Array.isArray(parsed.profiles)) return blank();
    parsed.settings = { ...defaultSettings, ...parsed.settings };
    return parsed;
  } catch {
    return blank();
  }
}

let data: SaveData = load();
const listeners = new Set<() => void>();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* storage may be blocked (private mode); the game still works for this session */
  }
  listeners.forEach((l) => l());
}

export function getSave(): SaveData {
  return data;
}

export function useSave(): SaveData {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => data,
  );
}

function update(fn: (d: SaveData) => SaveData) {
  data = fn(data);
  persist();
}

export function activeProfile(d: SaveData = data): Profile | null {
  return d.profiles.find((p) => p.id === d.activeId) ?? null;
}

export function createProfile(name: string, tier: Tier, suit: string): Profile {
  const p: Profile = {
    id: Math.random().toString(36).slice(2, 10),
    name: name.trim().slice(0, 14) || "Explorer",
    tier,
    suit,
    stars: {},
    predictions: {},
    journal: [],
    sky: [],
    equipped: { paint: "classic", topper: "none", decal: "none" },
    seenWorldIntro: {},
    created: new Date().toISOString(),
  };
  update((d) => ({ ...d, profiles: [...d.profiles, p], activeId: p.id }));
  return p;
}

export function selectProfile(id: string | null) {
  update((d) => ({ ...d, activeId: id }));
}

export function deleteProfile(id: string) {
  update((d) => ({
    ...d,
    profiles: d.profiles.filter((p) => p.id !== id),
    activeId: d.activeId === id ? null : d.activeId,
  }));
}

export function patchProfile(id: string, fn: (p: Profile) => Profile) {
  update((d) => ({ ...d, profiles: d.profiles.map((p) => (p.id === id ? fn(p) : p)) }));
}

export function patchActive(fn: (p: Profile) => Profile) {
  if (data.activeId) patchProfile(data.activeId, fn);
}

export function setSettings(s: Partial<Settings>) {
  update((d) => ({ ...d, settings: { ...d.settings, ...s } }));
}

export function totalStars(p: Profile): number {
  return Object.values(p.stars).reduce((a, b) => a + b, 0);
}

export function recordMission(missionId: string, stars: number, entry: Omit<JournalEntry, "date">) {
  patchActive((p) => ({
    ...p,
    stars: { ...p.stars, [missionId]: Math.max(p.stars[missionId] ?? 0, stars) },
    journal: [
      ...p.journal.filter((j) => j.id !== entry.id),
      { ...entry, date: new Date().toISOString().slice(0, 10) },
    ],
  }));
}
