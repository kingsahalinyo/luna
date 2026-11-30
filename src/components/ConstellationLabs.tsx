import React, { useMemo, useState } from "react";
import { Button } from "./Button";
import { Check, RotateCcw, Compass } from "lucide-react";
import {
  ORION, BELT, DIPPER, URSA_EXTRA, CRUX, FALSE_CROSS, POINTERS,
  skyXY, southPolarXY, xyz, dotSize, Star,
} from "../helpers/stars";
import base from "./MoonOrbitLab.module.css";
import s from "./ConstellationLabs.module.css";

const IMG = {
  luna: "/_cdn/static/66eb3b3a-87be-436a-98bd-e087713b59a1.webp",
  nova: "/_cdn/static/56f312d5-e236-4f70-af15-0d82e072097e.webp",
  orbit: "/_cdn/static/5a8f615c-691a-4458-8d90-d06854c02b99.webp",
  cosmo: "/_cdn/static/687549f2-b1a6-4b30-9266-2600e76fe99d.webp",
};
type LabProps = { solved: boolean; onSolve: () => void; onTry: () => void };
function Speaker({ who, children }: { who: keyof typeof IMG; children: React.ReactNode }) {
  return <div className={base.orbit}><img src={IMG[who]} alt="" className={base.orbitFace} /><p>{children}</p></div>;
}

/** A tappable star. */
function StarDot({ x, y, mag, on, label, onTap, ring, color = "#fffbe6" }: { x: number; y: number; mag: number; on?: boolean; label: string; onTap?: () => void; ring?: string; color?: string }) {
  const r = dotSize(mag);
  return (
    <g transform={`translate(${x},${y})`} className={onTap ? s.tap : ""} onClick={onTap} role={onTap ? "button" : undefined} tabIndex={onTap ? 0 : undefined} aria-label={onTap ? label : undefined}
      onKeyDown={e => { if (onTap && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onTap(); } }}>
      {onTap && <circle r="11" fill="transparent" />}
      <circle r={r * 2.4} fill={color} opacity=".12" />
      <circle r={r} fill={color} />
      {on && <circle r={r + 6} fill="none" stroke={ring ?? "#7ee08a"} strokeWidth="2.5" />}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Clue 1: draw your own picture, then see how others saw these stars */
/* ------------------------------------------------------------------ */
const DIPPER_LINES: [string, string][] = [["alkaid", "mizar"], ["mizar", "alioth"], ["alioth", "megrez"], ["megrez", "phecda"], ["phecda", "merak"], ["merak", "dubhe"], ["dubhe", "megrez"]];
const CULTURES = [
  { id: "dipper", name: "The Big Dipper", where: "USA and Canada", note: "A ladle for scooping water: a bowl with a long bent handle." },
  { id: "plough", name: "The Plough", where: "UK and Ireland", note: "A farmer's plough, with the handle at the back." },
  { id: "sages", name: "Saptarishi, the Seven Sages", where: "India", note: "Seven wise people, one for each bright star." },
] as const;

export function StarArtistLab({ solved, onSolve, onTry: _onTry }: LabProps) {
  const stars = [...DIPPER, ...URSA_EXTRA];
  const pos = useMemo(() => Object.fromEntries(stars.map(st => { const p = skyXY(st, 172, 53, 7.2); return [st.id, { x: 200 + p.x, y: 150 + p.y }]; })), []);
  const [lines, setLines] = useState<[string, string][]>([]);
  const [pick, setPick] = useState<string | null>(null);
  const [seen, setSeen] = useState<string[]>(solved ? CULTURES.map(c => c.id) : []);
  const [overlay, setOverlay] = useState<string | null>(null);
  const drawn = lines.length >= 3;
  function tap(id: string) {
    if (overlay) return;
    if (!pick) { setPick(id); return; }
    if (pick !== id && !lines.some(([a, b]) => (a === pick && b === id) || (a === id && b === pick))) setLines(l => [...l, [pick, id]]);
    setPick(null);
  }
  function show(id: string) {
    setOverlay(id);
    const next = seen.includes(id) ? seen : [...seen, id];
    setSeen(next);
    if (next.length === CULTURES.length && !solved) onSolve();
  }
  const ov = CULTURES.find(c => c.id === overlay);
  return (
    <div className={base.lab}>
      <div className={base.title}>✏️ STAR ARTIST</div>
      <Speaker who="orbit">{!drawn
        ? "These are real stars in the northern sky. Tap one star, then another, to draw a line. Make any picture you like!"
        : seen.length < CULTURES.length
          ? "What a picture! Now see what people in different places drew with these same stars. Tap each one."
          : "Same stars, different pictures! People everywhere imagined their own shapes in the sky."}</Speaker>
      <svg viewBox="0 0 400 300" className={s.sky} role="img" aria-label="Stars of Ursa Major">
        {(ov ? DIPPER_LINES : lines).map(([a, b], i) => <line key={i} x1={pos[a].x} y1={pos[a].y} x2={pos[b].x} y2={pos[b].y} className={ov ? s.lineCulture : s.lineMine} />)}
        {ov?.id === "sages" && DIPPER.map(st => <text key={st.id} x={pos[st.id].x} y={pos[st.id].y - 12} className={s.sage}>🧘</text>)}
        {stars.map(st => <StarDot key={st.id} {...pos[st.id]} mag={st.mag} on={pick === st.id} label={st.name} onTap={overlay ? undefined : () => tap(st.id)} ring="#ffd75e" />)}
      </svg>
      {ov && <div className={s.cultureCard}><strong>{ov.name}</strong><small>{ov.where}</small><p>{ov.note}</p></div>}
      <div className={base.task}>
        {!drawn ? <p>Lines drawn: {lines.length} of 3</p> : (
          <div className={s.chips}>
            {CULTURES.map(c => <button key={c.id} className={[s.chip, overlay === c.id ? s.chipOn : "", seen.includes(c.id) ? s.chipSeen : ""].join(" ")} onClick={() => show(c.id)}>{c.name}</button>)}
            <button className={[s.chip, overlay === null ? s.chipOn : ""].join(" ")} onClick={() => setOverlay(null)}>My picture</button>
          </div>
        )}
        {lines.length > 0 && !overlay && <Button variant="ghost" size="sm" className={base.restart} onClick={() => { setLines([]); setPick(null); }}><RotateCcw size={14} /> Clear my lines</Button>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Clue 2: find Orion's Belt, then star-hop with it                   */
/* ------------------------------------------------------------------ */
export function BeltHopLab({ solved, onSolve, onTry }: LabProps) {
  const [picked, setPicked] = useState<string[]>(solved ? BELT : []);
  const [step, setStep] = useState<"belt" | "down" | "up" | "done">(solved ? "done" : "belt");
  const [found, setFound] = useState<string[]>(solved ? ["sirius", "aldebaran"] : []);
  const [fb, setFb] = useState<string | null>(null);
  // Zoomed in on Orion to find the Belt, zoomed out to hop to other stars.
  const zoom = step === "belt" ? 17 : 7.6;
  const shown = step === "belt" ? ORION.filter(o => !["sirius", "aldebaran", "procyon", "tabit"].includes(o.id)) : ORION;
  const pos = useMemo(() => Object.fromEntries(ORION.map(st => { const p = skyXY(st, 85, 0, zoom); return [st.id, { x: 200 + p.x, y: 190 + p.y }]; })), [zoom]);
  function tap(id: string) {
    setFb(null);
    if (step === "belt") {
      if (picked.includes(id)) { setPicked(p => p.filter(x => x !== id)); return; }
      const next = [...picked, id];
      if (next.length < 3) { setPicked(next); return; }
      if (BELT.every(b => next.includes(b))) { setPicked(next); setStep("down"); return; }
      onTry(); setPicked([]);
      setFb(next.some(n => ["sirius", "betelgeuse", "rigel", "procyon", "aldebaran"].includes(n))
        ? "Those aren't in a short, straight, evenly spaced row. The Belt stars are close together and about equally bright."
        : "Close, but those three aren't in a straight row. Look in the middle of the big box of stars.");
      return;
    }
    const want = step === "down" ? "sirius" : "aldebaran";
    if (id === want) {
      const f = [...found, id]; setFound(f);
      if (step === "down") setStep("up"); else { setStep("done"); onSolve(); }
      return;
    }
    onTry();
    setFb(step === "down" ? "Follow the dotted line from the Belt down to the left. It leads to the brightest star of all." : "Now follow the line the other way, up to the right, to an orange star.");
  }
  const a = pos.alnitak, m = pos.mintaka;
  const dir = { x: a.x - m.x, y: a.y - m.y };
  const len = Math.hypot(dir.x, dir.y);
  const u = { x: dir.x / len, y: dir.y / len };
  const showHop = step !== "belt";
  return (
    <div className={base.lab}>
      <div className={base.title}>🏹 STAR HOPPER</div>
      <Speaker who="luna">{{
        belt: "This is the real constellation Orion, the Hunter. Find his Belt: three stars in a short, straight row, all about equally bright.",
        down: "You found the Belt! Stargazers use it as a pointer. Follow it down to the left to the brightest star in the whole night sky.",
        up: "That's Sirius, the brightest star in the night sky! Now follow the Belt the other way, up to the right.",
        done: "Aldebaran, the orange eye of Taurus the Bull! Hopping from star to star like this is how real stargazers find their way around the sky.",
      }[step]}</Speaker>
      <svg viewBox="0 0 400 380" className={s.sky} role="img" aria-label="Stars around Orion">
        {showHop && <line x1={a.x + u.x * 260} y1={a.y + u.y * 260} x2={m.x - u.x * 260} y2={m.y - u.y * 260} className={s.hopLine} />}
        {step !== "belt" && <line x1={a.x} y1={a.y} x2={m.x} y2={m.y} className={s.lineCulture} />}
        {shown.map(st => <StarDot key={st.id} {...pos[st.id]} mag={st.mag} on={picked.includes(st.id) || found.includes(st.id)} label={`${st.mag < 1 ? "Bright" : "Faint"} star`} onTap={step === "done" ? undefined : () => tap(st.id)}
          color={st.id === "betelgeuse" || st.id === "aldebaran" ? "#ffc58a" : st.id === "rigel" || st.id === "sirius" ? "#d6e8ff" : "#fffbe6"} />)}
        {found.map(id => <text key={id} x={pos[id].x} y={pos[id].y + 22} className={s.starName}>{ORION.find(o => o.id === id)!.name}</text>)}
        {step !== "belt" && <text x={pos.alnilam.x} y={pos.alnilam.y + 20} className={s.starName}>Orion's Belt</text>}
      </svg>
      {step === "belt" && <div className={base.task}><p>Stars picked: {picked.length} of 3</p></div>}
      {fb && <div className={base.feedback} role="status">{fb}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Clue 3: the Southern Cross as a compass                            */
/* ------------------------------------------------------------------ */
const SCALE = 5.2, POLE = { x: 200, y: 230 }, LAT = 34;
export function SouthCrossLab({ solved, onSolve, onTry }: LabProps) {
  const [rot, setRot] = useState(0);
  const [picked, setPicked] = useState<string[]>(solved ? CRUX.map(c => c.id) : []);
  const [step, setStep] = useState<"find" | "extend" | "south" | "done">(solved ? "done" : "find");
  const [mult, setMult] = useState(0.5);
  const [fb, setFb] = useState<string | null>(null);
  const all = [...CRUX, ...FALSE_CROSS, ...POINTERS];
  const P = (st: { ra: number; dec: number }) => { const p = southPolarXY(st, 187.5, SCALE, rot); return { x: POLE.x + p.x, y: POLE.y + p.y }; };
  const g = P(CRUX[2]), ac = P(CRUX[0]);
  const v = { x: ac.x - g.x, y: ac.y - g.y };
  const end = { x: ac.x + v.x * mult, y: ac.y + v.y * mult }; // measured beyond Acrux, the bottom star
  const missDeg = Math.hypot(end.x - POLE.x, end.y - POLE.y) / SCALE;
  function tap(id: string) {
    if (step !== "find") return;
    setFb(null);
    if (FALSE_CROSS.some(f => f.id === id)) { onTry(); setFb("That's the False Cross! It's bigger and a bit dimmer. The real Southern Cross is smaller, with two very bright Pointer stars beside it."); return; }
    if (POINTERS.some(f => f.id === id)) { onTry(); setFb("That's one of the two Pointer stars. They point at the real cross. Look just next to them!"); return; }
    const next = picked.includes(id) ? picked.filter(x => x !== id) : [...picked, id];
    setPicked(next);
    if (next.length === 4) setStep("extend");
  }
  function mark() {
    if (missDeg <= 4) { setFb(null); setStep("south"); return; }
    onTry();
    setFb(mult < 4.5 ? "Not far enough yet. Keep stretching the long arm of the cross." : "Too far! Shorten the line a little.");
  }
  const horizonY = POLE.y + LAT * SCALE;
  return (
    <div className={base.lab}>
      <div className={base.title}>🧭 SKY COMPASS</div>
      <Speaker who="nova">{{
        find: "This is the real southern sky. Find the Southern Cross: four bright stars in a small cross. Watch out, there's a look-alike!",
        extend: "Found it! Navigators use it to find south. Draw a line from the top star through the bottom star, then keep going past it until you reach the spot the whole sky turns around.",
        south: "That's the South Celestial Pole, the point the southern sky spins around. Now drop straight down to the horizon!",
        done: "That point on the horizon is south! Drag the time slider: the cross circles the pole all night, but the trick still works.",
      }[step]}</Speaker>
      <svg viewBox="0 0 400 430" className={s.sky} role="img" aria-label="Southern sky with the Southern Cross">
        <rect x="0" y={horizonY} width="400" height={430 - horizonY} className={s.ground} />
        {(step === "extend" || step === "south" || step === "done") && <>
          <line x1={g.x} y1={g.y} x2={end.x} y2={end.y} className={s.hopLine} />
          <circle cx={end.x} cy={end.y} r="5" fill="#ff8a65" />
        </>}
        {(step === "south" || step === "done") && <>
          <circle cx={POLE.x} cy={POLE.y} r="6" fill="none" stroke="#7ee08a" strokeWidth="2.5" />
          <text x={POLE.x + 10} y={POLE.y + 4} className={s.starName} textAnchor="start">sky's south pole</text>
        </>}
        {step === "done" && <>
          <line x1={POLE.x} y1={POLE.y} x2={POLE.x} y2={horizonY} className={s.dropLine} />
          <text x={POLE.x} y={horizonY + 22} className={s.southLabel}>SOUTH</text>
        </>}
        {all.map(st => { const p = P(st); return <StarDot key={st.id} {...p} mag={st.mag} on={picked.includes(st.id)} label={`${st.mag < 1 ? "Bright" : "Medium"} star`} onTap={step === "find" ? () => tap(st.id) : undefined} />; })}
        <text x="12" y={horizonY + 22} className={s.horizonLabel}>horizon (seen from Sydney)</text>
      </svg>
      {step === "find" && <div className={base.task}><p>Stars picked: {picked.length} of 4</p></div>}
      {step === "extend" && (
        <div className={base.task}>
          <label className={s.sliderRow}><span>Past the bottom star: {mult.toFixed(1)} × the cross's length</span>
            <input type="range" min={0} max={7} step={0.1} value={mult} onChange={e => { setMult(Number(e.target.value)); setFb(null); }} aria-label="How far to stretch the long arm of the cross" />
          </label>
          <Button className={s.go} onClick={mark}><Check size={16} /> Mark the spot</Button>
        </div>
      )}
      {step === "south" && <div className={base.task}><Button className={s.go} onClick={() => { setStep("done"); onSolve(); }}><Compass size={16} /> Drop down to the horizon</Button></div>}
      {step === "done" && (
        <div className={base.task}>
          <label className={s.sliderRow}><span>Time of night</span>
            <input type="range" min={-90} max={90} step={1} value={rot} onChange={e => setRot(Number(e.target.value))} aria-label="Time of night" />
          </label>
          <p>About 4½ cross-lengths past the bottom star gets you close. It's a quick trick that sailors used, not a perfect one!</p>
        </div>
      )}
      {fb && <div className={base.feedback} role="status">{fb}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Clue 4: the Big Dipper in 3D                                       */
/* ------------------------------------------------------------------ */
const RA0 = 186, DEC0 = 56;
function local(st: Star) {
  const p = xyz(st), r = Math.PI / 180;
  const u = { x: Math.cos(DEC0 * r) * Math.cos(RA0 * r), y: Math.cos(DEC0 * r) * Math.sin(RA0 * r), z: Math.sin(DEC0 * r) };
  const e = { x: -Math.sin(RA0 * r), y: Math.cos(RA0 * r), z: 0 };
  const n = { x: -Math.sin(DEC0 * r) * Math.cos(RA0 * r), y: -Math.sin(DEC0 * r) * Math.sin(RA0 * r), z: Math.cos(DEC0 * r) };
  const dot = (a: typeof u) => p.x * a.x + p.y * a.y + p.z * a.z;
  return { X: dot(e), Y: dot(n), Z: dot(u) };
}
export function DistanceLab({ solved, onSolve, onTry }: LabProps) {
  const [t, setT] = useState(solved ? 1 : 0);
  const [step, setStep] = useState<"predict" | "turn" | "near" | "far" | "done">(solved ? "done" : "predict");
  const [prediction, setPrediction] = useState<string | null>(null);
  const [fb, setFb] = useState<string | null>(null);
  const [tagged, setTagged] = useState<string[]>(solved ? ["merak", "dubhe"] : []);
  const pts = useMemo(() => DIPPER.map(st => { const l = local(st); return { st, sx: -l.X / l.Z, sy: -l.Y / l.Z, dist: st.ly! }; }), []);
  const W = 400, H = 260;
  const place = (p: typeof pts[0]) => {
    const skyX = 200 + p.sx * 640, distX = 40 + (p.dist / 130) * 340;
    return { x: skyX + (distX - skyX) * t, y: 130 + p.sy * 640 };
  };
  function turn(v: number) { setT(v); setFb(null); if (step === "turn" && v > 0.95) setStep("near"); }
  function tap(id: string) {
    if (step === "near") {
      if (id === "merak") { setTagged(["merak"]); setStep("far"); setFb(null); } else { onTry(); setFb("Look for the star closest to Earth, on the left of the distance ruler."); }
    } else if (step === "far") {
      if (id === "dubhe") { setTagged(["merak", "dubhe"]); setStep("done"); setFb(null); onSolve(); } else { onTry(); setFb("Which star is furthest to the right on the distance ruler?"); }
    }
  }
  const lines: [string, string][] = DIPPER_LINES;
  const byId = Object.fromEntries(pts.map(p => [p.st.id, place(p)]));
  return (
    <div className={base.lab}>
      <div className={base.title}>🛸 DEPTH VIEWER</div>
      <Speaker who="cosmo">{{
        predict: "From Earth, the Big Dipper's seven stars look like they sit side by side on a flat sky. Are they really all the same distance from us?",
        turn: "Let's fly our spacecraft round to the side. Slide all the way to see how far away each star really is.",
        near: "Whoa, the pattern falls apart! Tap the star that is closest to Earth.",
        far: "That's Merak, about 79 light-years away. Now tap the star that is furthest away.",
        done: "Dubhe is about 123 light-years away! The stars only make a dipper shape from where we stand. From another star, the picture would look different.",
      }[step]}</Speaker>
      <svg viewBox={`0 0 ${W} ${H}`} className={s.sky} role="img" aria-label="The Big Dipper stars, changing from the Earth view to a side view">
        {t > 0.5 && <>
          <line x1="40" y1={H - 24} x2="380" y2={H - 24} className={s.ruler} style={{ opacity: (t - 0.5) * 2 }} />
          {[0, 50, 100].map(d => <text key={d} x={40 + (d / 130) * 340} y={H - 8} className={s.rulerText} style={{ opacity: (t - 0.5) * 2 }}>{d === 0 ? "Earth" : `${d} ly`}</text>)}
        </>}
        {lines.map(([a, b], i) => <line key={i} x1={byId[a].x} y1={byId[a].y} x2={byId[b].x} y2={byId[b].y} className={s.lineCulture} style={{ opacity: Math.max(0, 1 - t * 1.6) }} />)}
        {pts.map(p => <StarDot key={p.st.id} {...byId[p.st.id]} mag={p.st.mag} on={tagged.includes(p.st.id)} label={p.st.name} onTap={step === "near" || step === "far" ? () => tap(p.st.id) : undefined} />)}
        {tagged.map(id => { const p = pts.find(q => q.st.id === id)!; return <text key={id} x={byId[id].x} y={byId[id].y - 12} className={s.starName}>{p.st.name} · {p.dist} ly</text>; })}
      </svg>
      {step === "predict" && (
        <div className={base.task}>
          <p><strong>Predict:</strong> are the seven stars all the same distance from Earth?</p>
          <div className={base.choices}>
            <Button variant="outline" onClick={() => { setPrediction("same"); setStep("turn"); }}>Yes, about the same</Button>
            <Button variant="outline" onClick={() => { setPrediction("different"); setStep("turn"); }}>No, different distances</Button>
          </div>
        </div>
      )}
      {step !== "predict" && (
        <div className={base.task}>
          <label className={s.sliderRow}><span>View from Earth</span>
            <input type="range" min={0} max={1} step={0.01} value={t} onChange={e => turn(Number(e.target.value))} aria-label="Fly round to the side view" />
            <span>Side view</span>
          </label>
          {step === "done" && !solved && prediction && <p>{prediction === "different" ? "Your prediction was right!" : "Surprise! They only look side by side."} A light-year is how far light travels in a year.</p>}
        </div>
      )}
      {fb && <div className={base.feedback} role="status">{fb}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Clue 5: constellation or asterism?                                 */
/* ------------------------------------------------------------------ */
const CARDS = [
  { id: "orion", name: "Orion", kind: "con", why: "Orion is one of the 88 official constellations." },
  { id: "belt", name: "Orion's Belt", kind: "ast", why: "The Belt is a small pattern inside Orion, so it's an asterism." },
  { id: "dipper", name: "The Big Dipper", kind: "ast", why: "The Big Dipper is a pattern inside Ursa Major, so it's an asterism." },
  { id: "ursa", name: "Ursa Major", kind: "con", why: "Ursa Major, the Great Bear, is an official constellation." },
  { id: "crux", name: "Crux", kind: "con", why: "Crux, the area of sky that holds the Southern Cross, is the smallest official constellation." },
  { id: "triangle", name: "The Summer Triangle", kind: "ast", why: "The Summer Triangle uses bright stars from three different constellations, so it's an asterism." },
] as const;
export function AtlasLab({ solved, onSolve, onTry }: LabProps) {
  const [answers, setAnswers] = useState<Record<string, string>>(solved ? Object.fromEntries(CARDS.map(c => [c.id, c.kind])) : {});
  const [fb, setFb] = useState<string | null>(null);
  const done = CARDS.every(c => answers[c.id] === c.kind);
  function answer(id: string, kind: "con" | "ast") {
    const card = CARDS.find(c => c.id === id)!;
    if (kind !== card.kind) { onTry(); setFb(`Not quite. ${card.why}`); return; }
    const next = { ...answers, [id]: kind };
    setAnswers(next); setFb(card.why);
    if (CARDS.every(c => next[c.id] === c.kind)) onSolve();
  }
  return (
    <div className={base.lab}>
      <div className={base.title}>🗺️ THE LOST ATLAS</div>
      <Speaker who="luna">{done
        ? "Atlas fixed! Astronomers split the whole sky into 88 constellations, like countries on a map. Asterisms are the smaller patterns people spot inside or across them."
        : "Our sky atlas lost its labels! A constellation is an official area of the sky. There are 88 of them. An asterism is a pattern people notice, like a shape inside a constellation. Sort each one."}</Speaker>
      <div className={s.cards}>
        {CARDS.map(c => (
          <div key={c.id} className={[s.card, answers[c.id] ? s.cardDone : ""].join(" ")}>
            <strong>{c.name}</strong>
            {answers[c.id]
              ? <span className={s.badge}>{answers[c.id] === "con" ? "Constellation" : "Asterism"}</span>
              : <div className={s.cardBtns}>
                  <button onClick={() => answer(c.id, "con")}>Constellation</button>
                  <button onClick={() => answer(c.id, "ast")}>Asterism</button>
                </div>}
          </div>
        ))}
      </div>
      {fb && <div className={base.feedback} role="status">{fb}</div>}
    </div>
  );
}
