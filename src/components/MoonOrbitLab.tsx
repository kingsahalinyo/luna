import React, { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "./Button";
import { Check, RotateCcw, Sun, Eye } from "lucide-react";
import {
  litPath, phaseName, angleGap, isWaxing, litFraction, daysSinceNew,
  inEarthShadow, normalizeDeg,
} from "../helpers/moonPhase";
import s from "./MoonOrbitLab.module.css";

const ORBIT_IMG = "/_cdn/static/5a8f615c-691a-4458-8d90-d06854c02b99.webp";

/** Target Moon pictures the child must recreate. Names stay hidden until solved. */
const TARGETS = [180, 90, 40, 270] as const;
const TOLERANCE = 20;

const C = 180;      // centre of the orbit view (viewBox 0 0 360 360)
const R_ORBIT = 122;
const R_MOON = 17;
const R_EARTH = 28;

type Step = "explore" | "match" | "predict" | "test" | "done";

function moonXY(e: number) {
  const a = (e * Math.PI) / 180;
  return { x: C - R_ORBIT * Math.cos(a), y: C + R_ORBIT * Math.sin(a) };
}

/** The Moon as Luna sees it from Earth. */
export function MoonView({ elongation, size = 150, eclipsed = false, label }: { elongation: number; size?: number; eclipsed?: boolean; label: string }) {
  const r = size / 2 - 6;
  const d = litPath(elongation, r);
  return (
    <svg className={s.moonView} viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`} width={size} height={size} role="img" aria-label={label}>
      <defs>
        <radialGradient id={`lit-${size}`} cx="40%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#fffbe6" />
          <stop offset="100%" stopColor="#e7dfb6" />
        </radialGradient>
      </defs>
      <circle r={r} fill="#2b2457" stroke="#4b4290" strokeWidth="1.5" />
      {eclipsed
        ? <circle r={r} fill="#a3482f" opacity="0.9" />
        : d && <path d={d} fill={`url(#lit-${size})`} />}
      <circle cx={-r * 0.3} cy={-r * 0.25} r={r * 0.14} fill="#00000014" />
      <circle cx={r * 0.25} cy={r * 0.3} r={r * 0.2} fill="#00000012" />
      <circle cx={r * 0.35} cy={-r * 0.4} r={r * 0.09} fill="#00000012" />
    </svg>
  );
}

export function MoonOrbitLab({ solved, onSolve, onTry }: { solved: boolean; onSolve: () => void; onTry: () => void }) {
  const [e, setE] = useState(30);
  const [step, setStep] = useState<Step>(solved ? "done" : "explore");
  const [explored, setExplored] = useState(0);
  const [target, setTarget] = useState(0);
  const [found, setFound] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<"yes" | "no" | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);
  const last = useRef(e);

  const showShadow = step === "test" || step === "done";
  const eclipsed = showShadow && inEarthShadow(e);

  const moveTo = useCallback((next: number) => {
    const n = normalizeDeg(Math.round(next));
    const delta = angleGap(n, last.current);
    last.current = n;
    setE(n);
    setFeedback(null);
    setExplored(x => Math.min(360, x + delta));
  }, []);

  function pointerAngle(ev: React.PointerEvent) {
    const svg = svgRef.current;
    if (!svg) return null;
    const box = svg.getBoundingClientRect();
    const px = ((ev.clientX - box.left) / box.width) * 360;
    const py = ((ev.clientY - box.top) / box.height) * 360;
    return (Math.atan2(py - C, -(px - C)) * 180) / Math.PI;
  }
  function onDown(ev: React.PointerEvent<SVGSVGElement>) {
    const a = pointerAngle(ev);
    if (a === null) return;
    dragging.current = true;
    ev.currentTarget.setPointerCapture(ev.pointerId);
    moveTo(a);
  }
  function onMove(ev: React.PointerEvent) {
    if (!dragging.current) return;
    const a = pointerAngle(ev);
    if (a !== null) moveTo(a);
  }
  function onUp() { dragging.current = false; }
  function onKey(ev: React.KeyboardEvent) {
    const step = ev.shiftKey ? 2 : 10;
    if (ev.key === "ArrowRight" || ev.key === "ArrowUp") { ev.preventDefault(); moveTo(e + step); }
    if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") { ev.preventDefault(); moveTo(e - step); }
  }

  // Exploration unlocks the matching tasks after one full trip round Earth.
  useEffect(() => {
    if (step === "explore" && explored >= 330) setStep("match");
  }, [explored, step]);

  // Testing Orbit's idea: the child makes a crescent and looks at the shadow.
  const crescentNow = litFraction(e) > 0.03 && litFraction(e) < 0.3;
  useEffect(() => {
    if (step === "test" && crescentNow) {
      setStep("done");
      onSolve();
    }
  }, [step, crescentNow, onSolve]);

  function check() {
    const want = TARGETS[target];
    if (angleGap(e, want) <= TOLERANCE) {
      const nextFound = [...found, want];
      setFound(nextFound);
      setFeedback(`Yes! That's a ${phaseName(want).toLowerCase()}.`);
      if (target + 1 < TARGETS.length) setTarget(target + 1);
      else setStep("predict");
      return;
    }
    onTry();
    const wantWax = isWaxing(want) || want === 180;
    const haveWax = isWaxing(e);
    if (want !== 180 && wantWax !== haveWax) {
      setFeedback("The bright side is on the wrong side. Try the other side of Earth.");
    } else if (litFraction(e) > litFraction(want)) {
      setFeedback("Luna sees too much light. Move the Moon a little closer to the Sun's side.");
    } else {
      setFeedback("Luna sees too little light. Move the Moon a little further from the Sun.");
    }
  }

  function restart() {
    setStep("explore"); setExplored(0); setTarget(0); setFound([]);
    setFeedback(null); setPrediction(null);
  }

  const pos = moonXY(e);
  const orbitSays: Record<Step, string> = {
    explore: "I bet Earth's shadow makes the dark part of the Moon. Drag the Moon all the way around Earth and watch!",
    match: "Can you make the Moon look like Luna's photo? Drag it, then press Check.",
    predict: "Here's my big idea: a crescent Moon is the Moon hiding in Earth's shadow. What do you predict?",
    test: "Earth's shadow is showing now. Make a thin crescent Moon and see if it's in the shadow.",
    done: "Oh! The crescent is nowhere near the shadow. The Moon's shape comes from how much of its sunny half faces us.",
  };

  return (
    <div className={s.lab}>
      <div className={s.title}>🌙 MOON ORBIT LAB</div>

      <div className={s.orbit}>
        <img src={ORBIT_IMG} alt="" className={s.orbitFace} />
        <p>{orbitSays[step]}</p>
      </div>

      <div className={s.views}>
        <figure className={s.space}>
          <figcaption>Space view, from above <small>(not to scale)</small></figcaption>
          <svg
            ref={svgRef}
            viewBox="0 0 360 360"
            className={s.orbitSvg}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <defs>
              <linearGradient id="shadowFade" x1="0" x2="1">
                <stop offset="0" stopColor="#8a80d6" stopOpacity="0.45" />
                <stop offset="1" stopColor="#8a80d6" stopOpacity="0.08" />
              </linearGradient>
            </defs>
            {/* sunlight from the left */}
            {[60, 120, 180, 240, 300].map(y => (
              <g key={y} className={s.ray}>
                <line x1="4" y1={y} x2="24" y2={y} />
                <path d={`M24,${y - 5} L32,${y} L24,${y + 5}`} />
              </g>
            ))}
            <text x="8" y="26" className={s.sunLabel}>☀ Sunlight</text>
            {showShadow && (
              <path d={`M${C},${C - R_EARTH} L360,${C - R_EARTH + 12} L360,${C + R_EARTH - 12} L${C},${C + R_EARTH} Z`} fill="url(#shadowFade)" stroke="#a59ce0" strokeDasharray="3 5" strokeWidth="1.2" />
            )}
            {showShadow && <text x="300" y={C - R_EARTH - 6} className={s.shadowLabel}>Earth's shadow</text>}
            <circle cx={C} cy={C} r={R_ORBIT} className={s.ring} />
            {/* Earth: day side faces the Sun */}
            <circle cx={C} cy={C} r={R_EARTH} fill="#1b2f6b" />
            <path d={`M${C},${C - R_EARTH} A${R_EARTH},${R_EARTH} 0 0 0 ${C},${C + R_EARTH} Z`} fill="#4fa3f0" />
            {/* Moon: its sunlit half always faces the Sun */}
            <g
              transform={`translate(${pos.x},${pos.y})`}
              className={s.moonHandle}
              tabIndex={0}
              role="slider"
              aria-label="The Moon. Use the arrow keys to move it around Earth."
              aria-valuemin={0}
              aria-valuemax={359}
              aria-valuenow={e}
              aria-valuetext={`Moon moved ${e} degrees around Earth`}
              onKeyDown={onKey}
            >
              <circle r={R_MOON + 12} fill="transparent" />
              <circle r={R_MOON + 5} className={s.handleGlow} />
              <circle r={R_MOON} fill={eclipsed ? "#a3482f" : "#3a3270"} />
              {!eclipsed && <path d={`M0,${-R_MOON} A${R_MOON},${R_MOON} 0 0 0 0,${R_MOON} Z`} fill="#fff6cf" />}
            </g>
          </svg>
        </figure>

        <figure className={s.sky}>
          <figcaption><Eye size={14} /> What Luna sees from Earth</figcaption>
          <MoonView elongation={e} eclipsed={eclipsed} label={eclipsed ? "The Moon looks dim and coppery red" : `The Moon with ${Math.round(litFraction(e) * 100)} percent of its face lit`} />
          <div className={s.readout}>
            <span>{eclipsed ? "In Earth's shadow" : `${Math.round(litFraction(e) * 100)}% lit`}</span>
            <span>about {Math.round(daysSinceNew(e))} days after new Moon</span>
          </div>
          {step === "done" && <strong className={s.phaseName}>{eclipsed ? "Lunar eclipse!" : phaseName(e)}</strong>}
        </figure>
      </div>

      {step === "explore" && (
        <div className={s.task}>
          <p>Drag the Moon around Earth. Watch how the Moon looks to Luna.</p>
          <div className={s.meter} role="progressbar" aria-valuenow={Math.round(explored)} aria-valuemin={0} aria-valuemax={330} aria-label="How far you have moved the Moon">
            <span style={{ width: `${Math.min(100, (explored / 330) * 100)}%` }} />
          </div>
          <small>Take the Moon on one whole trip around Earth.</small>
        </div>
      )}

      {step === "match" && (
        <div className={s.task}>
          <div className={s.matchRow}>
            <div className={s.photo}>
              <span>Luna's photo {target + 1} of {TARGETS.length}</span>
              <MoonView elongation={TARGETS[target]} size={96} label="The Moon shape to copy" />
            </div>
            <div className={s.matchCopy}>
              <p>Move the Moon so Luna sees this shape.</p>
              <Button onClick={check}><Check size={16} /> Check my Moon</Button>
            </div>
          </div>
          <div className={s.found}>{found.map(f => <span key={f}><MoonView elongation={f} size={34} label={phaseName(f)} />{phaseName(f)}</span>)}</div>
        </div>
      )}

      {step === "predict" && (
        <div className={s.task}>
          <p><strong>Predict:</strong> when Luna sees a thin crescent Moon, is the Moon inside Earth's shadow?</p>
          <div className={s.choices}>
            <Button variant="outline" onClick={() => { setPrediction("yes"); setStep("test"); setFeedback(null); }}>Yes, it's in the shadow</Button>
            <Button variant="outline" onClick={() => { setPrediction("no"); setStep("test"); setFeedback(null); }}>No, it's not in the shadow</Button>
          </div>
        </div>
      )}

      {step === "test" && (
        <div className={s.task}>
          <p><strong>Test it:</strong> drag the Moon until Luna sees a thin crescent. You predicted “{prediction === "yes" ? "in the shadow" : "not in the shadow"}”.</p>
        </div>
      )}

      {step === "done" && (
        <div className={s.task}>
          {!solved && prediction && <p>{prediction === "no" ? "Your prediction was right!" : "Great test! Scientists change their ideas when the evidence says so."}</p>}
          <p><Sun size={14} /> The Sun always lights half of the Moon. The phase is how much of that sunny half faces Earth.</p>
          <div className={s.bonus}>
            <strong>Bonus: eclipse lab</strong>
            <p>Drag the Moon into Earth's shadow. That makes a lunar eclipse, and it can only happen at full Moon. It doesn't happen every month, because the Moon's path is tilted a little, so it usually passes above or below the shadow.</p>
          </div>
        </div>
      )}

      {feedback && <div className={s.feedback} role="status">{feedback}</div>}
      {step !== "explore" && step !== "done" && (
        <Button variant="ghost" size="sm" onClick={restart} className={s.restart}><RotateCcw size={14} /> Start the lab again</Button>
      )}
    </div>
  );
}
