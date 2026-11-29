import React, { useMemo, useRef, useState } from "react";
import { Button } from "./Button";
import { Check, Eye, RotateCcw, Send, FastForward } from "lucide-react";
import { transitBrightness, dipDepth, lightCurve } from "../helpers/transit";
import base from "./MoonOrbitLab.module.css";
import s from "./ExoplanetLabs.module.css";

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

/* ------------------------------------------------------------------ */
/* Shared: a brightness-over-time graph                               */
/* ------------------------------------------------------------------ */
type Series = { pts: { t: number; b: number }[]; color: string; dashed?: boolean; dots?: boolean; label?: string };
function Graph({ series, tMin, tMax, bMin, xLabel, marks = [], shadeFrom, onPick, height = 150, ariaLabel }: {
  series: Series[]; tMin: number; tMax: number; bMin: number; xLabel: string;
  marks?: { t: number; color: string; label?: string }[]; shadeFrom?: number; onPick?: (t: number) => void; height?: number; ariaLabel: string;
}) {
  const W = 400, H = height, L = 44, R = 10, T = 10, B = 28;
  const x = (t: number) => L + ((t - tMin) / (tMax - tMin)) * (W - L - R);
  const y = (b: number) => T + ((1 - b) / (1 - bMin)) * (H - T - B);
  const ref = useRef<SVGSVGElement>(null);
  function click(ev: React.PointerEvent) {
    if (!onPick || !ref.current) return;
    const box = ref.current.getBoundingClientRect();
    const px = ((ev.clientX - box.left) / box.width) * W;
    onPick(tMin + ((px - L) / (W - L - R)) * (tMax - tMin));
  }
  const ticks = [1, (1 + bMin) / 2, bMin];
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className={[s.graph, onPick ? s.pickable : ""].join(" ")} onPointerDown={click} role="img" aria-label={ariaLabel}>
      <rect x={L} y={T} width={W - L - R} height={H - T - B} className={s.plot} />
      {shadeFrom !== undefined && <rect x={x(shadeFrom)} y={T} width={x(tMax) - x(shadeFrom)} height={H - T - B} className={s.future} />}
      {ticks.map(b => (
        <g key={b}>
          <line x1={L} x2={W - R} y1={y(b)} y2={y(b)} className={s.grid} />
          <text x={L - 4} y={y(b) + 3} className={s.tick} textAnchor="end">{(b * 100).toFixed(b === 1 ? 0 : 1)}%</text>
        </g>
      ))}
      <text x={(L + W - R) / 2} y={H - 6} className={s.tick} textAnchor="middle">{xLabel}</text>
      {series.map((sr, i) => sr.dots
        ? <g key={i}>{sr.pts.map((p, j) => <circle key={j} cx={x(p.t)} cy={y(p.b)} r="2" fill={sr.color} />)}</g>
        : <path key={i} d={sr.pts.map((p, j) => `${j ? "L" : "M"}${x(p.t).toFixed(1)},${y(p.b).toFixed(1)}`).join("")} fill="none" stroke={sr.color} strokeWidth="3" strokeDasharray={sr.dashed ? "5 5" : undefined} strokeLinejoin="round" strokeLinecap="round" />)}
      {marks.map((m, i) => (
        <g key={i}>
          <line x1={x(m.t)} x2={x(m.t)} y1={T} y2={H - B} stroke={m.color} strokeWidth="2" strokeDasharray="4 3" />
          {m.label && <text x={x(m.t)} y={T + 11} className={s.markLabel} textAnchor="middle" fill={m.color}>{m.label}</text>}
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Clue 1: who makes the light?                                       */
/* ------------------------------------------------------------------ */
export function StarLightLab({ solved, onSolve, onTry }: LabProps) {
  const [angle, setAngle] = useState(200);
  const [moved, setMoved] = useState(solved ? 360 : 0);
  const [done, setDone] = useState(solved);
  const [fb, setFb] = useState<string | null>(null);
  const ref = useRef<SVGSVGElement>(null);
  const drag = useRef(false);
  const last = useRef(angle);
  const C = { x: 180, y: 120 }, RING = 88;
  function setFrom(ev: React.PointerEvent) {
    const b = ref.current!.getBoundingClientRect();
    const px = ((ev.clientX - b.left) / b.width) * 360, py = ((ev.clientY - b.top) / b.height) * 240;
    const a = (Math.atan2(-(py - C.y), px - C.x) * 180) / Math.PI;
    let d = Math.abs(a - last.current); if (d > 180) d = 360 - d;
    last.current = a; setAngle(a); setMoved(m => Math.min(360, m + d)); setFb(null);
  }
  function key(ev: React.KeyboardEvent) {
    if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
    ev.preventDefault();
    const a = angle + (ev.key === "ArrowLeft" ? 15 : -15);
    last.current = a; setAngle(a); setMoved(m => Math.min(360, m + 15));
  }
  const rad = (angle * Math.PI) / 180;
  const P = { x: C.x + RING * Math.cos(rad), y: C.y - RING * Math.sin(rad) };
  const toStar = (Math.atan2(C.y - P.y, C.x - P.x) * 180) / Math.PI; // screen angle pointing at the star
  const ready = moved >= 200;
  function pick(id: "star" | "planet" | "both") {
    if (id === "star") { setDone(true); setFb(null); onSolve(); return; }
    onTry();
    setFb(id === "planet" ? "Look again: the planet's bright side always turns toward the star. Its light comes from somewhere else!" : "Only one of them glows all over. The other is bright only on the side facing it.");
  }
  return (
    <div className={base.lab}>
      <div className={base.title}>💡 LIGHT DETECTIVE</div>
      <Speaker who={done ? "luna" : "orbit"}>{done
        ? "The star makes its own light. The planet only reflects starlight. Planets are dim and sit right next to their dazzling star, so telescopes usually can't see them. That's why our planet is invisible!"
        : "This planet shines just like the star, I'm sure of it! Drag the planet around its star and watch its bright side."}</Speaker>
      <figure className={base.space} style={{ marginTop: 12 }}>
        <figcaption>Space view, from above <small>(not to scale)</small></figcaption>
        <svg ref={ref} viewBox="0 0 360 240" className={s.wide}
          onPointerDown={e => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); setFrom(e); }}
          onPointerMove={e => drag.current && setFrom(e)} onPointerUp={() => (drag.current = false)} onPointerCancel={() => (drag.current = false)}>
          <circle cx={C.x} cy={C.y} r="30" fill="#ffd75e" />
          <circle cx={C.x} cy={C.y} r="30" fill="none" stroke="#fff3b8" strokeWidth="4" opacity=".6" />
          <text x={C.x} y={C.y + 48} className={s.svgLabel}>Star</text>
          <circle cx={C.x} cy={C.y} r={RING} className={base.ring} />
          <g transform={`translate(${P.x},${P.y})`} tabIndex={0} role="slider" aria-label="Planet. Use left and right arrows to move it around the star."
            aria-valuenow={Math.round(((angle % 360) + 360) % 360)} aria-valuemin={0} aria-valuemax={359} onKeyDown={key} className={s.handle}>
            <circle r="22" fill="transparent" />
            <circle r="14" fill="#30406e" />
            <path d="M0,-14 A14,14 0 0 1 0,14 Z" fill="#7fd0ff" transform={`rotate(${toStar})`} />
          </g>
          <text x={P.x} y={P.y + 28} className={s.svgLabel}>Planet</text>
        </svg>
      </figure>
      {!done && (ready ? (
        <div className={base.task}>
          <p><strong>Your turn:</strong> which one makes its own light?</p>
          <div className={base.choices}>
            <Button variant="outline" onClick={() => pick("star")}>The star</Button>
            <Button variant="outline" onClick={() => pick("planet")}>The planet</Button>
            <Button variant="outline" onClick={() => pick("both")}>Both of them</Button>
          </div>
        </div>
      ) : (
        <div className={base.task}>
          <p>Drag the planet at least halfway around its star.</p>
          <div className={base.meter}><span style={{ width: `${(moved / 200) * 100}%` }} /></div>
        </div>
      ))}
      {fb && <div className={base.feedback} role="status">{fb}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Clue 2: make a transit                                             */
/* ------------------------------------------------------------------ */
const SIZES = [
  { id: "small", ratio: 0.1, label: "Small" },
  { id: "big", ratio: 0.26, label: "Big" },
] as const;
const SX = 200, SR = 58, PATH_MIN = 30, PATH_MAX = 370;

export function TransitLab({ solved, onSolve, onTry }: LabProps) {
  const [sizeIdx, setSizeIdx] = useState(0);
  const [px, setPx] = useState(PATH_MIN);
  const [rec, setRec] = useState<Record<number, (number | null)[]>>({ 0: [], 1: [] });
  const [step, setStep] = useState<"cross" | "predict" | "test" | "done">(solved ? "done" : "cross");
  const [prediction, setPrediction] = useState<string | null>(null);
  const [fb, setFb] = useState<string | null>(null);
  const ratio = SIZES[sizeIdx].ratio;
  const pr = ratio * SR;
  const b = transitBrightness((px - SX) / SR, ratio);

  function move(v: number) {
    setPx(v);
    setFb(null);
    const slot = Math.round((v - PATH_MIN) / 4);
    const arr = [...(rec[sizeIdx] || [])];
    arr[slot] = transitBrightness((v - SX) / SR, ratio);
    setRec({ ...rec, [sizeIdx]: arr });
    checkComplete(arr);
  }
  function crossed(arr: (number | null)[]) {
    const idx = arr.map((v, i) => (v == null ? -1 : i)).filter(i => i >= 0);
    if (!idx.length) return false;
    const lo = PATH_MIN + Math.min(...idx) * 4, hi = PATH_MIN + Math.max(...idx) * 4;
    return lo < SX - SR - pr && hi > SX + SR + pr && idx.length > 40;
  }
  function checkComplete(arr: (number | null)[]) {
    if (!crossed(arr)) return;
    if (step === "cross" && sizeIdx === 0) { setStep("predict"); }
    if (step === "test" && sizeIdx === 1) { setStep("done"); onSolve(); }
  }
  function choosePrediction(p: string) {
    setPrediction(p); setSizeIdx(1); setPx(PATH_MIN); setStep("test");
  }
  const toSeries = (i: number, color: string): Series => ({
    color, dots: true,
    pts: (rec[i] || []).map((v, j) => (v == null ? null : { t: PATH_MIN + j * 4, b: v })).filter(Boolean) as { t: number; b: number }[],
  });
  const series = [toSeries(0, "#7fd0ff"), ...(step === "test" || step === "done" ? [toSeries(1, "#ffb86b")] : [])];
  const ref = useRef<SVGSVGElement>(null);
  const drag = useRef(false);
  function fromPointer(ev: React.PointerEvent) {
    const box = ref.current!.getBoundingClientRect();
    move(Math.max(PATH_MIN, Math.min(PATH_MAX, ((ev.clientX - box.left) / box.width) * 400)));
  }

  return (
    <div className={base.lab}>
      <div className={base.title}>🪐 TRANSIT LAB</div>
      <Speaker who={step === "predict" || step === "test" ? "orbit" : "luna"}>{{
        cross: "We can't see the planet, but we CAN measure the star's light. Slide the planet all the way across the star and watch the graph.",
        predict: "Look, the light dipped a tiny bit! Now Orbit has a question…",
        test: "A bigger planet! Slide it all the way across and compare the two dips.",
        done: "The bigger planet blocks more starlight, so its dip is deeper. The size of the dip tells us the size of the planet!",
      }[step]}</Speaker>
      <figure className={s.scope}>
        <figcaption><Eye size={14} /> Telescope view <small>(planet sizes exaggerated)</small></figcaption>
        <svg ref={ref} viewBox="0 0 400 150" className={s.scopeSvg}
          onPointerDown={e => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); fromPointer(e); }}
          onPointerMove={e => drag.current && fromPointer(e)} onPointerUp={() => (drag.current = false)} onPointerCancel={() => (drag.current = false)}>
          <circle cx={SX} cy="75" r={SR} fill="#ffd75e" />
          <circle cx={px} cy="75" r={pr} fill="#120d33" />
        </svg>
        <label className={s.sliderRow}>
          <span>Planet position</span>
          <input type="range" min={PATH_MIN} max={PATH_MAX} step={2} value={px} onChange={e => move(Number(e.target.value))} aria-label="Slide the planet across the star" />
        </label>
        <div className={s.meterRow}><strong>{(b * 100).toFixed(1)}%</strong><span>star brightness</span></div>
      </figure>
      <Graph series={series} tMin={PATH_MIN} tMax={PATH_MAX} bMin={0.92} xLabel="planet position →" ariaLabel="Star brightness as the planet crosses" />
      <div className={s.legend}><span><i style={{ background: "#7fd0ff" }} /> Small planet</span>{(step === "test" || step === "done") && <span><i style={{ background: "#ffb86b" }} /> Big planet</span>}</div>
      {step === "predict" && (
        <div className={base.task}>
          <p><strong>Predict:</strong> if a bigger planet crossed the star, would the dip be…</p>
          <div className={base.choices}>
            {["deeper", "the same", "smaller"].map(p => <Button key={p} variant="outline" onClick={() => choosePrediction(p)}>{p[0].toUpperCase() + p.slice(1)}</Button>)}
          </div>
        </div>
      )}
      {step === "done" && !solved && prediction && <div className={base.task}><p>{prediction === "deeper" ? "Your prediction was right!" : "Surprise! The test showed a deeper dip. That's science!"} A giant planet like Jupiter would dim a star like our Sun by only about 1%.</p></div>}
      {fb && <div className={base.feedback} role="status">{fb}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Clue 3: match the telescope's curve to find the planet's size      */
/* ------------------------------------------------------------------ */
const TARGETS = [0.22, 0.1];
function noisy(pts: { t: number; b: number }[], seed: number) {
  let x = seed;
  return pts.map(p => { x = (x * 9301 + 49297) % 233280; return { t: p.t, b: p.b + ((x / 233280) - 0.5) * 0.004 }; });
}
function transitPts(ratio: number) {
  const pts: { t: number; b: number }[] = [];
  for (let t = -2; t <= 2.0001; t += 0.05) pts.push({ t, b: transitBrightness(t, ratio) });
  return pts;
}

export function CurveMatchLab({ solved, onSolve, onTry }: LabProps) {
  const [ti, setTi] = useState(solved ? 1 : 0);
  const [guess, setGuess] = useState(0.16);
  const [matched, setMatched] = useState<number[]>(solved ? [0, 1] : []);
  const [fb, setFb] = useState<string | null>(null);
  const target = TARGETS[ti];
  const data = useMemo(() => noisy(transitPts(target), 7 + ti * 13), [target, ti]);
  const done = matched.length === TARGETS.length;
  function check() {
    if (Math.abs(guess - target) <= 0.02) {
      const m = [...matched, ti];
      setMatched(m);
      if (ti + 1 < TARGETS.length) { setTi(ti + 1); setGuess(0.16); setFb("Match! That hidden planet is a big one. Here's another telescope recording…"); }
      else { setFb(null); onSolve(); }
      return;
    }
    onTry();
    setFb(guess > target ? "Your dip is too deep. Try a smaller planet." : "Your dip is too shallow. Try a bigger planet.");
  }
  return (
    <div className={base.lab}>
      <div className={base.title}>📈 LIGHT CURVE LAB</div>
      <Speaker who="nova">{done
        ? "Beep-beep! You measured two invisible planets just from starlight. The second one is about Jupiter's size if its star is like our Sun."
        : `Telescope recording ${ti + 1} of ${TARGETS.length}! The dots are real measurements. Change the planet size until your model line fits the dots.`}</Speaker>
      <Graph series={[{ pts: data, color: "#ffe39a", dots: true }, { pts: transitPts(guess), color: "#ff8a65" }]} tMin={-2} tMax={2} bMin={0.94} xLabel="time →" ariaLabel="Telescope measurements with your model line" />
      <div className={s.legend}><span><i style={{ background: "#ffe39a" }} /> Telescope data</span><span><i style={{ background: "#ff8a65" }} /> Your model planet</span></div>
      {!done && (
        <div className={base.task}>
          <div className={s.sizeRow}>
            <svg viewBox="0 0 120 70" className={s.sizePic} aria-hidden="true">
              <circle cx="60" cy="35" r="32" fill="#ffd75e" />
              <circle cx="60" cy="35" r={32 * guess} fill="#120d33" />
            </svg>
            <label className={s.sliderRow}>
              <span>Planet size</span>
              <input type="range" min={0.04} max={0.3} step={0.01} value={guess} onChange={e => { setGuess(Number(e.target.value)); setFb(null); }} aria-label="Model planet size" />
            </label>
          </div>
          <Button onClick={check} className={s.go}><Check size={16} /> Check my fit</Button>
        </div>
      )}
      {fb && <div className={base.feedback} role="status">{fb}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Clue 4: does it repeat?                                            */
/* ------------------------------------------------------------------ */
const NIGHTS = 28, SEEN = 21, PERIOD = 7, FIRST = 4, RATIO = 0.16;
const DIPS = [4, 11, 18];
export function RepeatLab({ solved, onSolve, onTry }: LabProps) {
  const all = useMemo(() => noisy(lightCurve(NIGHTS, PERIOD, FIRST, RATIO, 0.1), 3), []);
  const [marks, setMarks] = useState<number[]>(solved ? DIPS : []);
  const [guess, setGuess] = useState<number | null>(solved ? 25 : null);
  const [revealed, setRevealed] = useState(solved);
  const [fb, setFb] = useState<string | null>(null);
  const stage = marks.length < 3 ? "mark" : revealed ? "done" : "predict";
  const shown = revealed ? all : all.filter(p => p.t <= SEEN);
  function pick(t: number) {
    setFb(null);
    if (stage === "mark") {
      if (t > SEEN) { setFb("No data there yet. Mark the dips the telescope already recorded."); return; }
      const hit = DIPS.find(d => Math.abs(d - t) < 1);
      if (hit === undefined) { onTry(); setFb("The light stays steady there. Tap right on the bottom of a dip."); return; }
      if (!marks.includes(hit)) setMarks(m => [...m, hit].sort((a, b) => a - b));
      return;
    }
    if (stage === "predict") {
      if (t <= SEEN) { setFb("Tap in the shaded part: the nights we haven't watched yet."); return; }
      setGuess(Math.round(t));
    }
  }
  function watch() {
    if (guess === null) return;
    if (Math.abs(guess - (FIRST + 3 * PERIOD)) <= 1) { setRevealed(true); setFb(null); onSolve(); return; }
    onTry();
    setFb(guess < 25 ? "Too early! The dips come every 7 nights. Count 7 nights after the last one." : "Too late! Count 7 nights after the last dip.");
  }
  const gaps = marks.length >= 2 ? marks.slice(1).map((m, i) => m - marks[i]) : [];
  return (
    <div className={base.lab}>
      <div className={base.title}>🔁 REPEAT CHECKER</div>
      <Speaker who="cosmo">{{
        mark: "One dip isn't enough. Clouds, a passing comet or a telescope glitch could cause one. Here are 21 nights of data. Tap each dip to mark it.",
        predict: `The dips came ${gaps.join(" and ")} nights apart. If a planet is circling, when will the next dip come? Tap your prediction in the shaded part, then keep watching.`,
        done: "It dipped right when you predicted! A planet circling its star every 7 days explains it. That's a strong clue, but not proof, until other scientists check it too.",
      }[stage]}</Speaker>
      <Graph series={[{ pts: shown, color: "#ffe39a", dots: true }]} tMin={0} tMax={NIGHTS} bMin={0.96} xLabel="night number →" onPick={pick} shadeFrom={revealed ? undefined : SEEN}
        marks={[...marks.map(m => ({ t: m, color: "#7ee08a", label: `night ${m}` })), ...(guess !== null ? [{ t: guess, color: "#ff8a65", label: "next?" }] : [])]}
        height={170} ariaLabel="Star brightness over 28 nights" />
      {stage === "mark" && <div className={base.task}><p>Dips marked: {marks.length} of 3</p></div>}
      {stage === "predict" && (
        <div className={base.task}>
          <p>{guess === null ? "Tap the graph where you think the next dip will be." : `Your prediction: night ${guess}.`}</p>
          <Button onClick={watch} disabled={guess === null} className={s.go}><FastForward size={16} /> Keep watching</Button>
        </div>
      )}
      {fb && <div className={base.feedback} role="status">{fb}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Clue 5: the discovery report                                       */
/* ------------------------------------------------------------------ */
const CLAIMS = [
  { id: "proof", text: "We have PROOF that a planet is there." },
  { id: "clue", text: "We found strong clues of a planet that circles its star every 7 days." },
  { id: "broken", text: "The star is broken and keeps switching off." },
] as const;
const EVIDENCE = [
  { id: "repeat", text: "The dips repeat every 7 nights, just as predicted.", ok: true },
  { id: "glare", text: "Stars are much brighter than planets.", ok: false },
  { id: "same", text: "Every dip has the same depth, like the same planet passing each time.", ok: true },
  { id: "reflect", text: "Planets reflect light from their star.", ok: false },
] as const;

export function DiscoveryReportLab({ solved, onSolve, onTry }: LabProps) {
  const [step, setStep] = useState<"claim" | "evidence" | "send" | "done">(solved ? "done" : "claim");
  const [picked, setPicked] = useState<string[]>([]);
  const [fb, setFb] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  function claim(id: string) {
    if (id === "clue") { setFb(null); setStep("evidence"); return; }
    onTry();
    setFb(id === "proof" ? "Careful, detective! Dips are clues. Real astronomers check other causes and get more observations before they're sure." : "If the star switched off, all its light would vanish. The dips were tiny, regular and all the same depth.");
  }
  function toggle(id: string) { setFb(null); setPicked(p => (p.includes(id) ? p.filter(x => x !== id) : p.length >= 2 ? [p[1], id] : [...p, id])); }
  function check() {
    const bad = picked.filter(id => !EVIDENCE.find(e => e.id === id)!.ok);
    if (!bad.length && picked.length === 2) { setStep("send"); return; }
    onTry();
    setFb("That's true, but does it show a planet is circling THIS star? Choose the clues from your own measurements.");
  }
  return (
    <div className={base.lab}>
      <div className={base.title}>📝 DISCOVERY REPORT</div>
      {step === "claim" && <>
        <Speaker who="cosmo">Time to report to Space Headquarters. What should we say we found?</Speaker>
        <div className={s.options}>{CLAIMS.map(c => <button key={c.id} className={s.option} onClick={() => claim(c.id)}>{c.text}</button>)}</div>
      </>}
      {step === "evidence" && <>
        <Speaker who="cosmo">A careful claim! Now pick the TWO clues from your measurements that back it up.</Speaker>
        <div className={s.options}>{EVIDENCE.map(e => (
          <button key={e.id} role="checkbox" aria-checked={picked.includes(e.id)} className={[s.option, picked.includes(e.id) ? s.optionOn : ""].join(" ")} onClick={() => toggle(e.id)}>
            <span className={s.box}>{picked.includes(e.id) ? "✓" : ""}</span>{e.text}
          </button>
        ))}</div>
        <Button onClick={check} disabled={picked.length !== 2} className={s.go}><Check size={16} /> Check my evidence</Button>
      </>}
      {(step === "send" || step === "done") && (
        <div className={s.report}>
          <div className={s.reportHead}>DISCOVERY REPORT · CANDIDATE PLANET</div>
          <p><b>What we found:</b> strong clues of a planet that circles its star every 7 days.</p>
          <p><b>How:</b> we watched the star's light. It dipped a little each time the planet passed in front.</p>
          <p><b>Evidence:</b> the dips repeat every 7 nights, as predicted, and each dip has the same depth.</p>
          <p><b>Next step:</b> other scientists observe it too before we call it confirmed.</p>
          {step === "send" && <Button onClick={() => { setSending(true); window.setTimeout(() => { setSending(false); setStep("done"); onSolve(); }, 1400); }} disabled={sending} className={s.go}><Send size={16} /> {sending ? "Sending…" : "Send to Space Headquarters"}</Button>}
          {step === "done" && <div className={s.received}>📡 Report received! Your candidate planet is on the watch list.</div>}
        </div>
      )}
      {fb && <div className={base.feedback} role="status">{fb}</div>}
      {step === "evidence" && <Button variant="ghost" size="sm" className={base.restart} onClick={() => { setStep("claim"); setPicked([]); setFb(null); }}><RotateCcw size={14} /> Start the report again</Button>}
    </div>
  );
}
