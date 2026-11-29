import React, { useEffect, useRef, useState } from "react";
import { Button } from "./Button";
import { Sun, SunDim } from "lucide-react";
import base from "./MoonOrbitLab.module.css";
import s from "./MoonSpotLab.module.css";

const IMG = {
  luna: "/_cdn/static/66eb3b3a-87be-436a-98bd-e087713b59a1.webp",
  orbit: "/_cdn/static/5a8f615c-691a-4458-8d90-d06854c02b99.webp",
};

type SkyId = "moon" | "venus" | "star" | "plane";
const SKY: { id: SkyId; x: number; y: number; label: string; says: string }[] = [
  { id: "star", x: 78, y: 22, label: "A twinkling dot", says: "That's a star: a faraway sun. Stars twinkle because our air wobbles their light." },
  { id: "venus", x: 22, y: 56, label: "A very bright steady dot near the horizon", says: "That's the planet Venus! Planets look like bright dots that hardly twinkle." },
  { id: "plane", x: 54, y: 32, label: "A dot with blinking lights", says: "Blinking red and green lights? That's an airplane, not a space object." },
  { id: "moon", x: 72, y: 60, label: "A curved, glowing shape", says: "" },
];

type Step = "spot" | "orbit" | "predict" | "test" | "done";

const W = 360, H = 240, EARTH = { x: 150, y: 120 }, RING = 70;

export function MoonSpotLab({ solved, onSolve, onTry }: { solved: boolean; onSolve: () => void; onTry: () => void }) {
  const [step, setStep] = useState<Step>(solved ? "done" : "spot");
  const [said, setSaid] = useState<string | null>(null);
  const [wrongs, setWrongs] = useState<SkyId[]>([]);
  const [moon, setMoon] = useState({ x: 320, y: 200 });
  const [orbiting, setOrbiting] = useState(solved);
  const [angle, setAngle] = useState(0);
  const [sunOn, setSunOn] = useState(true);
  const [prediction, setPrediction] = useState<"shine" | "dark" | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);

  // Gentle orbit once the Moon is placed.
  useEffect(() => {
    if (!orbiting) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    let raf = 0, last = performance.now();
    const tick = (now: number) => { setAngle(a => a + (now - last) * 0.03); last = now; raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [orbiting]);

  function tapSky(id: SkyId) {
    if (id === "moon") { setSaid(null); setStep("orbit"); return; }
    onTry();
    setWrongs(w => (w.includes(id) ? w : [...w, id]));
    setSaid(SKY.find(o => o.id === id)!.says);
  }

  function toSvg(ev: React.PointerEvent) {
    const b = svgRef.current!.getBoundingClientRect();
    return { x: ((ev.clientX - b.left) / b.width) * W, y: ((ev.clientY - b.top) / b.height) * H };
  }
  function down(ev: React.PointerEvent<SVGSVGElement>) {
    if (step !== "orbit") return;
    dragging.current = true; ev.currentTarget.setPointerCapture(ev.pointerId); setMoon(toSvg(ev)); setSaid(null);
  }
  function move(ev: React.PointerEvent) { if (dragging.current) setMoon(toSvg(ev)); }
  function up() {
    if (!dragging.current) return;
    dragging.current = false;
    tryPlace(moon);
  }
  function tryPlace(p: { x: number; y: number }) {
    const d = Math.hypot(p.x - EARTH.x, p.y - EARTH.y);
    if (Math.abs(d - RING) < 26) {
      setAngle((Math.atan2(-(p.y - EARTH.y), p.x - EARTH.x) * 180) / Math.PI);
      setOrbiting(true);
      setStep("predict");
      setSaid(null);
    } else if (d < RING - 26) {
      setSaid("Too close! The Moon goes around Earth on its path. Drop it on the dotted ring.");
    } else {
      setSaid(p.x < 60 ? "That's too close to the Sun! Our Moon travels around Earth." : "Drop the Moon on the dotted ring around Earth.");
    }
  }
  function keyPlace(ev: React.KeyboardEvent) {
    if (step !== "orbit") return;
    if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); tryPlace({ x: EARTH.x + RING, y: EARTH.y }); }
  }

  function predict(p: "shine" | "dark") { setPrediction(p); setStep("test"); }
  function toggleSun() {
    const next = !sunOn;
    setSunOn(next);
    if (!next && step === "test") { setStep("done"); onSolve(); }
  }

  const a = (angle * Math.PI) / 180;
  const mPos = orbiting ? { x: EARTH.x + RING * Math.cos(a), y: EARTH.y - RING * Math.sin(a) } : moon;

  return (
    <div className={base.lab}>
      <div className={base.title}>🔭 SKY SPOTTER</div>
      <div className={base.orbit}>
        <img src={step === "predict" || step === "test" ? IMG.orbit : IMG.luna} alt="" className={base.orbitFace} />
        <p>{{
          spot: "It's evening on Earth. Lots of things shine in the sky. Which one is our Moon?",
          orbit: "Found it! Now drag the Moon to its home path in space.",
          predict: "I know! The Moon glows all by itself, like a giant night lamp!",
          test: "Let's test Orbit's idea. Switch the Sun off and watch the Moon.",
          done: "The Moon went dark! It has no light of its own. Moonlight is sunlight bouncing off the Moon's rocks.",
        }[step]}</p>
      </div>

      {step === "spot" && (
        <div className={s.sky} role="group" aria-label="Evening sky">
          <div className={s.hills} />
          {SKY.map(o => (
            <button key={o.id} className={[s.skyObj, s[o.id], wrongs.includes(o.id) ? s.checked : ""].join(" ")}
              style={{ left: `${o.x}%`, top: `${o.y}%` }} onClick={() => tapSky(o.id)} aria-label={o.label}>
              {o.id === "moon" && <svg viewBox="-20 -20 40 40" aria-hidden="true"><circle r="17" fill="#2b2457" opacity=".35" /><path d="M0,-17 A17,17 0 0 1 0,17 A9,17 0 0 0 0,-17 Z" fill="#fffbe6" /></svg>}
            </button>
          ))}
        </div>
      )}

      {step !== "spot" && (
        <figure className={base.space} style={{ marginTop: 12 }}>
          <figcaption>Space view <small>(not to scale)</small></figcaption>
          <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className={s.spaceSvg} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            {/* Sun */}
            <g className={sunOn ? "" : s.sunOff}>
              <circle cx="10" cy={EARTH.y} r="44" fill={sunOn ? "#ffd75e" : "#3a3270"} />
            </g>
            <text x="14" y="34" className={s.svgLabel}>Sun</text>
            <circle cx={EARTH.x} cy={EARTH.y} r={RING} className={base.ring} />
            <circle cx={EARTH.x} cy={EARTH.y} r="22" fill="#1b2f6b" />
            {sunOn && <path d={`M${EARTH.x},${EARTH.y - 22} A22,22 0 0 0 ${EARTH.x},${EARTH.y + 22} Z`} fill="#4fa3f0" />}
            <text x={EARTH.x} y={EARTH.y + 40} className={s.svgLabel}>Earth</text>
            <g transform={`translate(${mPos.x},${mPos.y})`} className={[s.moonG, step === "orbit" ? s.grab : ""].join(" ")} tabIndex={step === "orbit" ? 0 : -1}
              role={step === "orbit" ? "button" : undefined} aria-label={step === "orbit" ? "The Moon. Press Enter to place it on its path around Earth." : undefined} onKeyDown={keyPlace}>
              <circle r="22" fill="transparent" />
              <circle r="12" fill="#3a3270" />
              {sunOn && <path d="M0,-12 A12,12 0 0 0 0,12 Z" fill="#fff6cf" />}
              {step === "orbit" && <circle r="17" className={s.pulseRing} />}
            </g>
            <text x={mPos.x} y={mPos.y + 26} className={s.svgLabel}>Moon</text>
          </svg>
        </figure>
      )}

      {step === "predict" && (
        <div className={base.task}>
          <p><strong>Predict:</strong> if the Sun switched off, would the Moon still shine?</p>
          <div className={base.choices}>
            <Button variant="outline" onClick={() => predict("shine")}>Yes, it would still shine</Button>
            <Button variant="outline" onClick={() => predict("dark")}>No, it would go dark</Button>
          </div>
        </div>
      )}
      {step === "test" && (
        <div className={base.task}>
          <p>You predicted it would {prediction === "shine" ? "still shine" : "go dark"}. Only in a game can we switch off the Sun!</p>
          <Button onClick={toggleSun} className={s.sunBtn}><SunDim size={16} /> Switch off the Sun</Button>
        </div>
      )}
      {step === "done" && (
        <div className={base.task}>
          {!solved && <p>{prediction === "dark" ? "Your prediction was right!" : "Surprise! Good scientists test their ideas."}</p>}
          <p>The Moon is a rocky ball that travels around Earth. It is Earth's natural satellite. It shines only because the Sun lights it up.</p>
          <Button variant="ghost" size="sm" onClick={() => setSunOn(v => !v)} className={base.restart}><Sun size={14} /> {sunOn ? "Switch the Sun off" : "Switch the Sun back on"}</Button>
        </div>
      )}

      {said && <div className={base.feedback} role="status">{said}</div>}
    </div>
  );
}
