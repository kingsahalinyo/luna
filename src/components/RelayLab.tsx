import React, { useRef, useState } from "react";
import { Button } from "./Button";
import { Send, RotateCcw, Radio } from "lucide-react";
import { blockedByBody, roverCanSee, surfacePoint, Pt } from "../helpers/lineOfSight";
import base from "./MoonOrbitLab.module.css";
import s from "./RelayLab.module.css";

const COSMO_IMG = "/_cdn/static/687549f2-b1a6-4b30-9266-2600e76fe99d.webp";

const W = 420, H = 300;
const EARTH: Pt = { x: 34, y: 150 };
const R_EARTH = 18;
const MOON: Pt = { x: 268, y: 150 };
const R_MOON = 62;
/** Where Nova is parked, as an angle on the Moon (0 = straight away from Earth). */
const NOVA_SPOTS = [0, -68] as const;
const START: Pt = { x: 120, y: 60 };
const MARGIN = 12;

type Step = "direct" | "place" | "moved" | "done";
type Link = { earth: boolean; nova: boolean };

function clampRelay(p: Pt): Pt {
  let x = Math.max(MARGIN, Math.min(W - MARGIN, p.x));
  let y = Math.max(MARGIN, Math.min(H - MARGIN, p.y));
  // Keep the relay out of the Moon and Earth.
  for (const [c, r] of [[MOON, R_MOON + 14], [EARTH, R_EARTH + 14]] as const) {
    const d = Math.hypot(x - c.x, y - c.y);
    if (d < r) {
      const k = r / (d || 1);
      x = c.x + (x - c.x) * k;
      y = c.y + (y - c.y) * k;
    }
  }
  return { x, y };
}

function links(relay: Pt, novaDeg: number): Link {
  return {
    earth: !blockedByBody(EARTH, relay, MOON, R_MOON),
    nova: roverCanSee(MOON, R_MOON, novaDeg, relay),
  };
}

export function RelayLab({ solved, onSolve, onTry }: { solved: boolean; onSolve: () => void; onTry: () => void }) {
  const [step, setStep] = useState<Step>(solved ? "done" : "direct");
  const [relay, setRelay] = useState<Pt>(solved ? { x: 380, y: 24 } : START);
  const [spot, setSpot] = useState(0);
  const [sending, setSending] = useState<null | "direct" | "relay">(null);
  const [sendId, setSendId] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);

  const novaDeg = NOVA_SPOTS[spot];
  const nova = surfacePoint(MOON, R_MOON, novaDeg);
  const L = links(relay, novaDeg);
  const showRelay = step !== "direct";

  function toSvg(ev: React.PointerEvent): Pt | null {
    const box = svgRef.current?.getBoundingClientRect();
    if (!box) return null;
    return { x: ((ev.clientX - box.left) / box.width) * W, y: ((ev.clientY - box.top) / box.height) * H };
  }
  function moveRelay(p: Pt) { setRelay(clampRelay(p)); setFeedback(null); }
  function onDown(ev: React.PointerEvent<SVGSVGElement>) {
    if (!showRelay || sending) return;
    const p = toSvg(ev); if (!p) return;
    dragging.current = true;
    ev.currentTarget.setPointerCapture(ev.pointerId);
    moveRelay(p);
  }
  function onMove(ev: React.PointerEvent) {
    if (!dragging.current) return;
    const p = toSvg(ev); if (p) moveRelay(p);
  }
  function onUp() { dragging.current = false; }
  function onKey(ev: React.KeyboardEvent) {
    const d = ev.shiftKey ? 3 : 12;
    const m: Record<string, [number, number]> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] };
    const v = m[ev.key];
    if (v) { ev.preventDefault(); moveRelay({ x: relay.x + v[0], y: relay.y + v[1] }); }
  }

  function send(kind: "direct" | "relay") {
    setSending(kind); setSendId(i => i + 1); setFeedback(null);
    window.setTimeout(() => {
      setSending(null);
      if (kind === "direct") {
        onTry();
        setFeedback("Blocked! Radio can't pass through the Moon's rock. We need a messenger that both Earth and Nova can see.");
        setStep("place");
        return;
      }
      if (L.earth && L.nova) {
        if (step === "place") {
          setFeedback("Message delivered! Uh-oh, Nova is driving to a new crater near the Moon's south pole…");
          setSpot(1);
          setStep("moved");
        } else {
          setFeedback("Message delivered again! Your relay can see both Earth and Nova.");
          setStep("done");
          onSolve();
        }
        return;
      }
      onTry();
      if (!L.earth && !L.nova) setFeedback("Neither one can hear the relay. Move it so it has a clear view of Earth and of Nova.");
      else if (!L.earth) setFeedback("Nova heard the relay, but the Moon blocks the path to Earth. Move the relay further out so it can peek past the Moon.");
      else setFeedback("Earth reached the relay, but Nova can't see it. It's below Nova's horizon. Move it over Nova's side of the Moon.");
    }, 1500);
  }

  const cosmoSays: Record<Step, string> = {
    direct: "Easy! Radio goes through everything. Let's beam the message straight to Nova!",
    place: "Hmm, the Moon is in the way. Drag our relay spacecraft to a spot where Earth AND Nova can both see it.",
    moved: "Nova moved! The relay must still see both. Will your spot still work? Send a test, or move the relay first.",
    done: "Beep beep! Real space missions do this too. A relay spacecraft past the Moon passes messages to the far side.",
  };

  const lineCls = (ok: boolean) => [s.beam, ok ? s.beamOk : s.beamBad].join(" ");

  return (
    <div className={base.lab}>
      <div className={base.title}>🛰️ RADIO RELAY LAB</div>
      <div className={base.orbit}>
        <img src={COSMO_IMG} alt="" className={base.orbitFace} />
        <p>{cosmoSays[step]}</p>
      </div>

      <figure className={s.stage}>
        <figcaption>Side view <small>(not to scale: the Moon is really about 30 Earths away)</small></figcaption>
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className={[s.svg, showRelay ? s.draggable : ""].join(" ")}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
          role="img" aria-label="Earth on the left, the Moon on the right with Nova on its far side, and a relay spacecraft you can move">
          {[[60, 30], [200, 20], [390, 270], [150, 280], [330, 40], [20, 260]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.4" fill="#cfc7ff" opacity=".7" />)}
          {/* Earth */}
          <circle cx={EARTH.x} cy={EARTH.y} r={R_EARTH} fill="#4fa3f0" />
          <path d={`M${EARTH.x - 8},${EARTH.y - 10} q8,-4 12,4 q-2,8 -10,6 z`} fill="#5ccf8a" />
          <text x={EARTH.x} y={EARTH.y + R_EARTH + 16} className={s.label}>Earth</text>
          {/* Direct path: drawn under the Moon, which blocks it */}
          <line x1={EARTH.x + R_EARTH} y1={EARTH.y} x2={nova.x} y2={nova.y} className={s.direct} />
          {/* Moon */}
          <circle cx={MOON.x} cy={MOON.y} r={R_MOON} fill="#c9c3dc" />
          <circle cx={MOON.x - 20} cy={MOON.y - 18} r="12" fill="#b2abc9" />
          <circle cx={MOON.x + 14} cy={MOON.y + 22} r="16" fill="#b2abc9" />
          <circle cx={MOON.x + 26} cy={MOON.y - 30} r="7" fill="#b2abc9" />
          <text x={MOON.x} y={MOON.y + 4} className={s.moonLabel}>Moon</text>
          <text x={MOON.x - R_MOON - 4} y={MOON.y - R_MOON + 6} className={s.sideLabel} textAnchor="end">near side</text>
          <text x={MOON.x + R_MOON + 4} y={MOON.y - R_MOON + 6} className={s.sideLabel}>far side</text>

          {step === "direct" && <text x={(EARTH.x + MOON.x - R_MOON) / 2} y={EARTH.y - 8} className={s.label}>straight path?</text>}

          {showRelay && <>
            <line x1={EARTH.x} y1={EARTH.y} x2={relay.x} y2={relay.y} className={lineCls(L.earth)} />
            <line x1={nova.x} y1={nova.y} x2={relay.x} y2={relay.y} className={lineCls(L.nova)} />
          </>}

          {/* signal pulses */}
          {sending === "direct" && (
            <circle key={"d" + sendId} r="5" className={s.pulse}>
              <animateMotion dur="1.2s" fill="freeze" path={`M${EARTH.x + R_EARTH},${EARTH.y} L${MOON.x - R_MOON},${MOON.y}`} />
            </circle>
          )}
          {sending === "relay" && (
            <circle key={"r" + sendId} r="5" className={s.pulse}>
              <animateMotion dur="1.4s" fill="freeze"
                path={L.earth ? `M${EARTH.x},${EARTH.y} L${relay.x},${relay.y} ${L.nova ? `L${nova.x},${nova.y}` : ""}` : `M${EARTH.x},${EARTH.y} L${MOON.x - R_MOON},${MOON.y}`} />
            </circle>
          )}

          {/* Nova */}
          <g transform={`translate(${nova.x},${nova.y})`}>
            <circle r="9" fill="#ff8a65" stroke="#fff" strokeWidth="2" />
            <text y="4" className={s.novaGlyph}>🤖</text>
          </g>
          <text x={nova.x + (spot === 0 ? 4 : 14)} y={nova.y + (spot === 0 ? 24 : 18)} className={s.label} textAnchor={spot === 0 ? "middle" : "start"}>Nova</text>

          {/* Relay */}
          {showRelay && (
            <g transform={`translate(${relay.x},${relay.y})`} tabIndex={0} role="button" className={s.relay}
              aria-label={`Relay spacecraft. Earth link ${L.earth ? "clear" : "blocked"}, Nova link ${L.nova ? "clear" : "blocked"}. Use arrow keys to move it.`}
              onKeyDown={onKey}>
              <circle r="20" fill="transparent" />
              <circle r="15" className={s.relayGlow} />
              <rect x="-13" y="-4" width="9" height="8" rx="1" fill="#6fb6ff" />
              <rect x="4" y="-4" width="9" height="8" rx="1" fill="#6fb6ff" />
              <rect x="-4" y="-6" width="8" height="12" rx="2" fill="#ffe39a" />
              <path d="M0,-6 L0,-11 M-3,-11 L3,-11" stroke="#ffe39a" strokeWidth="2" />
            </g>
          )}
        </svg>
        {showRelay && (
          <div className={s.status}>
            <span className={L.earth ? s.ok : s.bad}>Earth ↔ relay: {L.earth ? "clear" : "blocked"}</span>
            <span className={L.nova ? s.ok : s.bad}>Relay ↔ Nova: {L.nova ? "clear" : "blocked"}</span>
          </div>
        )}
      </figure>

      {step === "direct" && (
        <div className={base.task}>
          <p>Cosmo wants to send the message straight to Nova. Try it and watch what happens.</p>
          <Button onClick={() => send("direct")} disabled={!!sending} className={s.sendBtn}><Send size={16} /> Send it straight</Button>
        </div>
      )}
      {(step === "place" || step === "moved") && (
        <div className={base.task}>
          <p>{step === "place" ? "Drag the relay spacecraft. The green lines show clear radio paths, and red means the path is blocked." : "Nova parked near the south pole. Check the lines, move the relay if you need to, then send a test."}</p>
          <Button onClick={() => send("relay")} disabled={!!sending} className={s.sendBtn}><Radio size={16} /> Send through the relay</Button>
        </div>
      )}
      {step === "done" && (
        <div className={base.task}>
          <p>Radio travels in straight lines, so the Moon's rock blocks it. A relay needs a clear view of both ends. Radio is fast, though: a message takes only about 1.3 seconds to cross from Earth to the Moon.</p>
          <div className={base.bonus}>
            <strong>Real mission</strong>
            <p>In 2019, China's Chang'e 4 landed on the far side of the Moon. Its messages went through a relay spacecraft called Queqiao, which flew in a loop beyond the Moon where it could see both the lander and Earth.</p>
          </div>
        </div>
      )}

      {feedback && <div className={base.feedback} role="status">{feedback}</div>}
      {step !== "direct" && step !== "done" && (
        <Button variant="ghost" size="sm" className={base.restart} onClick={() => { setStep("direct"); setRelay(START); setSpot(0); setFeedback(null); }}>
          <RotateCcw size={14} /> Start the lab again
        </Button>
      )}
    </div>
  );
}
