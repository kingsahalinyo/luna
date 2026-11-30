import { SYNODIC_MONTH_DAYS } from "./moonPhase";

/** A known new Moon: 2000-01-06 18:14 UTC. Good to within about a day for many centuries. */
const NEW_MOON_EPOCH = Date.UTC(2000, 0, 6, 18, 14);

/** Approximate elongation (0 = new, 180 = full) of the real Moon on a date. */
export function moonElongationOn(date: Date): number {
  const days = (date.getTime() - NEW_MOON_EPOCH) / 86400000;
  const age = ((days % SYNODIC_MONTH_DAYS) + SYNODIC_MONTH_DAYS) % SYNODIC_MONTH_DAYS;
  return (age / SYNODIC_MONTH_DAYS) * 360;
}
