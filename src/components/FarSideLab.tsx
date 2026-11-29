import React, { useEffect, useRef, useState } from "react";
import { Button } from "./Button";
import { Play, Pause, Eye, Sun, Moon as MoonIcon, RotateCcw } from "lucide-react";
import { litPath, normalizeDeg } from "../helpers/moonPhase";
import base from "./MoonOrbitLab.module.css";
import s from "./FarSideLab.module.css";

const ORBIT_IMG = "/_cdn/static/5a8f615c-691a-4458-8d90-d06854c02b99.webp";
const SIDEREAL_DAYS = 27.3;

/** Spin choices: turns of the Moon for each trip around Earth. */
const SPINS = [
  { v: 0, label: "No spin" },
  { v: 0.5, label: "Half a turn" },
  { v: 1, label: "One turn" },
  { v: 2, label: "Two turns" },
] as const;

/**
 * Surface features on a simple Moon map. lon 0 = the side that faces Earth
 * (near side). Dark patches are the big lava plains ("maria") that make the
 * familiar near-side face; the far side is mostly craters.
 */
const FEATURES: { lon: number; lat: number; r: number; dark: boolean }[] = [
  { lon: -35, lat: 25, r: 0.26, dark: true },
  { lon: 5, lat: 30, r: 0.2, dark: true },
  { lon: 30, lat: 10, r: 0.22, dark: true },
  { lon: -15, lat: -15, r: 0.2, dark: true },
  { lon: 55, lat: 18, r: 0.1, dark: true },
  { lon: -10, lat: -50, r: 0.07, dark: false },
  { lon: 140, lat: 30, r: 0.12, dark: false },
  { lon: 200, lat: 40, r: 0.09, dark: false },
  { lon: 230, lat: -10, r: 0.14, dark: false },
  { lon: 160, lat: -40, r: 0.22, dark: true },
  { lon: 110, lat: -5, r: 0.08, dark: false },
  { lon: 260, lat: 20, r: 0.08, dark: false },
];
const NOVA = { lon: 180, lat: -15 };

const C = 180, R_ORBIT = 120, R_MOON = 20, R_EARTH = 28;

type Step = "spin" | "predict" | "test" | "done";

/** Sub-Earth longitude: which longitude of the Moon points at Earth. */
function subEarthLon(a: number, spin: number) { return normalizeDeg(a * (1 - spin)); }

function project(lon: number, lat: number, center: number, r: number) {
  const d = ((lon - center) * Math.PI) / 180, la = (lat * Math.PI) / 180;
  return { x: r * Math.cos(la) * Math.sin(d), y: -r * Math.sin(la), front: Math.cos(la) * Math.cos(d), squash: Math.abs(Math.cos(d)) };
}

/** Is a spot on the Moon in sunlight? Sun is to the left of the space view. */
function sunlit(lon: number, a: number, spin: number) {
  const subSolar = normalizeDeg(180 - spin * a - 180); // body-frame longitude facing the Sun
  return Math.cos(((lon - subSolar) * Math.PI) / 180) > 0;
}

function LunaView({ a, spin, size = 150 }: { a: number; spin: number; size?: number }) {
  const r = size / 2 - 6;
  const center = subEarthLon(a, spin);
  const elong = normalizeDeg(a - 180);
  const lit = litPath(elong, r);
  const night = `M0,${-r}A${r},${r} 0 1 1 0,${r}A${r},${r} 0 1 1 0,${-r}Z ${lit}`;
  const nova = project(NOVA.lon, NOVA.lat, center, r);
  return (
    <svg className={base.moonView} viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`} width={size} height={size} role="img"
      aria-label={nova.front > 0 ? "Luna can see the side of the Moon where Nova is" : "Luna sees the Moon's near side. Nova is out of sight"}>
      <circle r={r} fill="#ece6c8" />
      {FEATURES.map((f, i) => {
        const p = project(f.lon, f.lat, center, r);
        if (p.front <= 0) return null;
        return <ellipse key={i} cx={p.x} cy={p.y} rx={f.r * r * p.squash} ry={f.r * r} fill={f.dark ? "#9d97b8" : "none"} stroke={f.dark ? "none" : "#b7b1c9"} strokeWidth={f.dark ? 0 : 2} opacity={0.85} />;
      })}
      {nova.front > 0 && <text x={nova.x} y={nova.y} className={s.novaDot}>🤖</text>}
      {lit !== "" && <path d={night} fill="#1c1640" opacity="0.55" fillRule="evenodd" />}
      {lit === "" && <circle r={r} fill="#1c1640" opacity="0.55" />}
      <circle r={r} fill="none" stroke="#4b4290" strokeWidth="1.5" />
    </svg>
  );
}

export function FarSideLab({ solved, onSolve, onTry }: { solved: boolean; onSolve: () => void; onTry: () => void }) {
  const [a, setA] = useState(0);         // orbit angle: 0 = right of Earth (full Moon side), 180 = between Earth and Sun (new Moon)
  const [spin, setSpin] = useState(solved ? 1 : 0);
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState<Step>(solved ? "done" : "spin");
  const [result, setResult] = useState<string | null>(null);
  const [triedSpins, setTriedSpins] = useState<number[]>([]);
  const [prediction, setPrediction] = useState<"day" | "night" | null>(null);
  const trip = useRef<{ start: number; from: number; to: number; ms: number; lons: number[] } | null>(null);
  const raf = useRef(0);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  function animate(to: number, ms: number, done: (lons: number[]) => void) {
    cancelAnimationFrame(raf.current);
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    trip.current = { start: performance.now(), from: a, to, ms: reduce ? Math.min(ms, 1200) : ms, lons: [] };
    setPlaying(true);
    const tick = (now: number) => {
      const t = trip.current!;
      const k = Math.min(1, (now - t.start) / t.ms);
      const cur = t.from + (t.to - t.from) * k;
      t.lons.push(subEarthLon(cur, spin));
      setA(cur);
      if (k < 1) raf.current = requestAnimationFrame(tick);
      else { setPlaying(false); setA(normalizeDeg(t.to)); done(t.lons); }
    };
    raf.current = requestAnimationFrame(tick);
  }

  function playTrip() {
    if (playing) { cancelAnimationFrame(raf.current); setPlaying(false); return; }
    setResult(null);
    animate(a + 360, 6000, lons => {
      if (step !== "spin") return;
      const first = lons[0];
      const drift = Math.max(...lons.map(l => { const d = Math.abs(l - first); return d > 180 ? 360 - d : d; }));
      setTriedSpins(t => (t.includes(spin) ? t : [...t, spin]));
      if (drift < 5) {
        setResult("The same face pointed at Luna the whole trip! One turn for every trip around Earth.");
        setStep("predict");
      } else {
        onTry();
        setResult(spin === 0
          ? "Luna saw the Moon's face slide away, and even saw Nova's side! A Moon with no spin can't keep one face toward Earth."
          : "The face still slid around. Try a different spin.");
      }
    });
  }

  function testIt() {
    // Fly to new Moon: the Moon between Earth and the Sun.
    const target = a <= 180 ? 180 : 540;
    animate(target, 2500, () => { setStep("done"); onSolve(); });
  }

  const pos = { x: C + R_ORBIT * Math.cos((a * Math.PI) / 180), y: C - R_ORBIT * Math.sin((a * Math.PI) / 180) };
  const bodyAngle = spin * a + 180; // direction (deg) the near side points, in space
  const novaDay = sunlit(NOVA.lon, a, spin);
  const novaSeesEarth = Math.cos(((NOVA.lon - subEarthLon(a, spin)) * Math.PI) / 180) > 0;
  const days = (normalizeDeg(a) / 360) * SIDEREAL_DAYS;

  const orbitSays: Record<Step, string> = {
    spin: "I know why we never see Nova's side: the Moon doesn't spin at all! Press play and let's check.",
    predict: "Okay, the Moon spins once per trip. But the far side must be dark all the time. That's why it's called the dark side, right?",
    test: "Let's fly to new Moon, when the Moon is between Earth and the Sun, and look at Nova's side.",
    done: "Whoa, Nova is in full sunshine! The far side gets day and night too. It's far, not dark. But Nova can't see Earth from there…",
  };

  return (
    <div className={base.lab}>
      <div className={base.title}>🚀 FAR SIDE LAB</div>
      <div className={base.orbit}>
        <img src={ORBIT_IMG} alt="" className={base.orbitFace} />
        <p>{orbitSays[step]}</p>
      </div>

      <div className={base.views}>
        <figure className={base.space}>
          <figcaption>Space view, from above <small>(not to scale)</small></figcaption>
          <svg viewBox="0 0 360 360" className={s.spaceSvg} role="img" aria-label="Earth in the middle, the Moon going around it, sunlight from the left">
            {[60, 120, 180, 240, 300].map(y => (
              <g key={y} className={base.ray}><line x1="4" y1={y} x2="24" y2={y} /><path d={`M24,${y - 5} L32,${y} L24,${y + 5}`} /></g>
            ))}
            <text x="8" y="26" className={base.sunLabel}>☀ Sunlight</text>
            <circle cx={C} cy={C} r={R_ORBIT} className={base.ring} />
            <circle cx={C} cy={C} r={R_EARTH} fill="#1b2f6b" />
            <path d={`M${C},${C - R_EARTH} A${R_EARTH},${R_EARTH} 0 0 0 ${C},${C + R_EARTH} Z`} fill="#4fa3f0" />
            <g transform={`translate(${pos.x},${pos.y})`}>
              <circle r={R_MOON} fill="#3a3270" />
              <path d={`M0,${-R_MOON} A${R_MOON},${R_MOON} 0 0 0 0,${R_MOON} Z`} fill="#fff6cf" />
              <g transform={`rotate(${-bodyAngle})`}>
                {/* near-side marker (the "face") and Nova on the far side */}
                <circle cx={R_MOON - 5} cy={0} r={4} fill="#4fa3f0" stroke="#fff" strokeWidth="1.5" />
                <circle cx={-(R_MOON - 5)} cy={0} r={4} fill="#ff8a65" stroke="#fff" strokeWidth="1.5" />
              </g>
            </g>
          </svg>
          <div className={s.legend}><span><i className={s.keyFace} /> Near-side face</span><span><i className={s.keyNova} /> Nova</span></div>
        </figure>

        <figure className={base.sky}>
          <figcaption><Eye size={14} /> What Luna sees from Earth</figcaption>
          <LunaView a={a} spin={spin} />
          <div className={base.readout}><span>Day {Math.round(days)}</span><span>of a {SIDEREAL_DAYS}-day trip</span></div>
        </figure>
      </div>

      <div className={s.novaCam} aria-live="polite">
        <strong>🤖 Nova's camera</strong>
        <span className={novaDay ? s.day : s.night}>{novaDay ? <><Sun size={14} /> Daytime</> : <><MoonIcon size={14} /> Night</>}</span>
        <span className={novaSeesEarth ? s.day : s.night}>{novaSeesEarth ? "Earth is in the sky" : "No Earth in the sky"}</span>
      </div>

      {step === "spin" && (
        <div className={base.task}>
          <p>How fast does the Moon spin? Pick a spin, then play one trip around Earth. Find the spin that keeps the same face toward Luna.</p>
          <div className={s.spinRow} role="radiogroup" aria-label="How many times the Moon spins in one trip around Earth">
            {SPINS.map(o => (
              <button key={o.v} role="radio" aria-checked={spin === o.v} disabled={playing}
                className={[s.spinBtn, spin === o.v ? s.spinOn : "", triedSpins.includes(o.v) && o.v !== 1 ? s.spinTried : ""].join(" ")}
                onClick={() => { setSpin(o.v); setResult(null); }}>{o.label}</button>
            ))}
          </div>
          <Button onClick={playTrip} className={s.playBtn}>{playing ? <><Pause size={16} /> Pause</> : <><Play size={16} /> Play one trip</>}</Button>
        </div>
      )}

      {step === "predict" && (
        <div className={base.task}>
          <p><strong>Predict:</strong> at new Moon, the Moon is between Earth and the Sun. Will Nova, on the far side, be in daylight or darkness?</p>
          <div className={base.choices}>
            <Button variant="outline" onClick={() => { setPrediction("night"); setResult(null); setStep("test"); }}>Darkness</Button>
            <Button variant="outline" onClick={() => { setPrediction("day"); setResult(null); setStep("test"); }}>Daylight</Button>
          </div>
        </div>
      )}

      {step === "test" && (
        <div className={base.task}>
          <p><strong>Test it:</strong> you predicted {prediction === "day" ? "daylight" : "darkness"}. Fly to new Moon and check Nova's camera.</p>
          <Button onClick={testIt} disabled={playing} className={s.playBtn}><Play size={16} /> Fly to new Moon</Button>
        </div>
      )}

      {step === "done" && (
        <div className={base.task}>
          {!solved && prediction && <p>{prediction === "day" ? "Your prediction was right!" : "Surprise! Testing ideas is how scientists find out."}</p>}
          <p>The Moon turns once for every trip around Earth, so the same side always faces us. The far side gets just as much sunshine. We just never see it from Earth.</p>
          <div className={s.spinRow}>
            <Button variant="ghost" size="sm" onClick={playTrip} className={base.restart}>{playing ? <><Pause size={14} /> Pause</> : <><Play size={14} /> Watch a whole trip</>}</Button>
          </div>
        </div>
      )}

      {result && <div className={base.feedback} role="status">{result}</div>}
      {step !== "spin" && step !== "done" && (
        <Button variant="ghost" size="sm" onClick={() => { setStep("spin"); setSpin(0); setResult(null); setTriedSpins([]); setPrediction(null); }} className={base.restart}><RotateCcw size={14} /> Start the lab again</Button>
      )}
    </div>
  );
}
