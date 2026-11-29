import React, { useState } from "react";
import { Button } from "./Button";
import { Check, Send, RotateCcw } from "lucide-react";
import base from "./MoonOrbitLab.module.css";
import s from "./ReportLab.module.css";

const IMG = {
  orbit: "/_cdn/static/5a8f615c-691a-4458-8d90-d06854c02b99.webp",
  cosmo: "/_cdn/static/687549f2-b1a6-4b30-9266-2600e76fe99d.webp",
  luna: "/_cdn/static/66eb3b3a-87be-436a-98bd-e087713b59a1.webp",
};

/** Snapshots from the child's own experiments in clues 2–4. */
type EvidenceId = "crescent" | "sunnyFar" | "blocked";
function Snapshot({ id }: { id: EvidenceId }) {
  if (id === "crescent") return (
    <svg viewBox="0 0 120 80" className={s.snap} aria-hidden="true">
      <rect width="120" height="80" fill="#0f0b33" />
      <circle cx="60" cy="40" r="10" fill="#4fa3f0" />
      <path d="M60,30 A10,10 0 0 1 60,50 Z" fill="#1b2f6b" />
      <path d="M70,30 L120,34 L120,46 L70,50 Z" fill="#8a80d6" opacity=".35" />
      <circle cx="30" cy="22" r="7" fill="#3a3270" /><path d="M30,15 A7,7 0 0 0 30,29 Z" fill="#fff6cf" />
      <g transform="translate(96,14)"><MoonGlyph /></g>
    </svg>
  );
  if (id === "sunnyFar") return (
    <svg viewBox="0 0 120 80" className={s.snap} aria-hidden="true">
      <rect width="120" height="80" fill="#0f0b33" />
      {[18, 40, 62].map(y => <line key={y} x1="4" y1={y} x2="20" y2={y} stroke="#ffd75e" strokeWidth="3" strokeLinecap="round" />)}
      <circle cx="56" cy="40" r="16" fill="#3a3270" /><path d="M56,24 A16,16 0 0 0 56,56 Z" fill="#fff6cf" />
      <circle cx="44" cy="40" r="4" fill="#ff8a65" stroke="#fff" strokeWidth="1.5" />
      <circle cx="100" cy="40" r="10" fill="#4fa3f0" />
      <text x="44" y="70" className={s.snapText}>Nova: daytime</text>
    </svg>
  );
  return (
    <svg viewBox="0 0 120 80" className={s.snap} aria-hidden="true">
      <rect width="120" height="80" fill="#0f0b33" />
      <circle cx="14" cy="40" r="9" fill="#4fa3f0" />
      <line x1="24" y1="40" x2="66" y2="40" stroke="#ff9a8f" strokeWidth="2" strokeDasharray="3 5" />
      <circle cx="66" cy="40" r="4" fill="#fff6b0" />
      <circle cx="88" cy="40" r="22" fill="#c9c3dc" />
      <circle cx="110" cy="40" r="4" fill="#ff8a65" stroke="#fff" strokeWidth="1.5" />
      <text x="60" y="74" className={s.snapText}>Blocked!</text>
    </svg>
  );
}
function MoonGlyph() {
  return <svg x="-12" y="-12" width="24" height="24" viewBox="-12 -12 24 24"><circle r="11" fill="#2b2457" /><path d="M0,-11 A11,11 0 0 1 0,11 A7,11 0 0 0 0,-11 Z" fill="#fffbe6" /></svg>;
}

const EVIDENCE: { id: EvidenceId; caption: string; from: string }[] = [
  { id: "crescent", caption: "A crescent Moon, far away from Earth's shadow", from: "Moon Orbit Lab" },
  { id: "sunnyFar", caption: "Nova in full sunshine at new Moon", from: "Far Side Lab" },
  { id: "blocked", caption: "A straight message stopped by the Moon", from: "Radio Relay Lab" },
];

const MYTHS: { who: keyof typeof IMG; text: string; busts: EvidenceId }[] = [
  { who: "orbit", text: "Earth's shadow makes the Moon's phases.", busts: "crescent" },
  { who: "orbit", text: "The far side of the Moon is always dark.", busts: "sunnyFar" },
  { who: "cosmo", text: "Radio can go straight through the Moon.", busts: "blocked" },
];

const CLAIMS = [
  { id: "broken", text: "Nova's radio broke." },
  { id: "blocked", text: "Nova drove behind the Moon, and the Moon blocked the straight radio path." },
  { id: "dark", text: "The far side is too dark for radio to work." },
] as const;

const CLUES = [
  { id: "noEarth", text: "From the far side, Nova's camera shows no Earth in the sky.", supports: true },
  { id: "phases", text: "The Moon has phases because we see different parts of its sunlit half.", supports: false },
  { id: "straight", text: "A message sent straight from Earth was stopped by the Moon.", supports: true },
  { id: "sunshine", text: "The far side gets sunshine too.", supports: false },
] as const;

type Step = "myths" | "claim" | "evidence" | "send" | "done";

export function ReportLab({ solved, onSolve, onTry }: { solved: boolean; onSolve: () => void; onTry: () => void }) {
  const [step, setStep] = useState<Step>(solved ? "done" : "myths");
  const [myth, setMyth] = useState(0);
  const [busted, setBusted] = useState<number[]>([]);
  const [claim, setClaim] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  function pickEvidence(id: EvidenceId) {
    const m = MYTHS[myth];
    if (id !== m.busts) {
      onTry();
      setFeedback(id === "crescent" ? "That photo is about Moon shapes. Which experiment tested this idea?"
        : id === "sunnyFar" ? "That photo is about sunshine on the far side. Which experiment tested this idea?"
        : "That photo is about radio. Which experiment tested this idea?");
      return;
    }
    setFeedback(null);
    const next = [...busted, myth];
    setBusted(next);
    if (myth + 1 < MYTHS.length) setMyth(myth + 1);
    else window.setTimeout(() => setStep("claim"), 900);
  }

  function chooseClaim(id: string) {
    setClaim(id);
    if (id !== "blocked") {
      onTry();
      setFeedback(id === "broken" ? "Hmm, Nova's radio worked again once the relay was in place. So it wasn't broken." : "You busted that myth yourself! The far side gets sunshine, and radio doesn't need light anyway.");
      return;
    }
    setFeedback(null);
    setStep("evidence");
  }

  function toggleClue(id: string) {
    setFeedback(null);
    setPicked(p => (p.includes(id) ? p.filter(x => x !== id) : p.length >= 2 ? [p[1], id] : [...p, id]));
  }
  function checkEvidence() {
    const wrong = picked.filter(id => !CLUES.find(c => c.id === id)!.supports);
    if (wrong.length === 0 && picked.length === 2) { setStep("send"); return; }
    onTry();
    setFeedback(wrong.length
      ? "That clue is true, but does it explain why the radio went quiet? Pick the clues that show the signal couldn't get through."
      : "Pick two clues.");
  }

  function sendReport() {
    setSending(true);
    window.setTimeout(() => { setSending(false); setStep("done"); onSolve(); }, 1600);
  }

  function restart() {
    setStep("myths"); setMyth(0); setBusted([]); setClaim(null); setPicked([]); setFeedback(null);
  }

  return (
    <div className={base.lab}>
      <div className={base.title}>🔎 MISSION REPORT</div>

      {step === "myths" && (
        <>
          <div className={base.orbit}>
            <img src={IMG.luna} alt="" className={base.orbitFace} />
            <p>Before we tell Captain Cosmo, let's bust the wrong ideas from today. Match each idea to the experiment that proved it wrong.</p>
          </div>
          <div className={s.mythCard}>
            <img src={IMG[MYTHS[myth].who]} alt="" />
            <div>
              <small>Myth {myth + 1} of {MYTHS.length} · {MYTHS[myth].who === "orbit" ? "Orbit" : "Cosmo"} said</small>
              <strong>“{MYTHS[myth].text}”</strong>
            </div>
            {busted.includes(myth) && <span className={s.stamp}>BUSTED</span>}
          </div>
          <p className={s.ask}>Which of your experiment photos proves this wrong?</p>
          <div className={s.evidenceGrid}>
            {EVIDENCE.map(e => (
              <button key={e.id} className={s.evidence} onClick={() => pickEvidence(e.id)} disabled={busted.includes(myth)}>
                <Snapshot id={e.id} />
                <span>{e.caption}</span>
                <small>{e.from}</small>
              </button>
            ))}
          </div>
          <div className={s.bustedRow}>{MYTHS.map((m, i) => <span key={i} className={busted.includes(i) ? s.dotOn : s.dot} aria-label={busted.includes(i) ? "Myth busted" : "Not busted yet"} />)}</div>
        </>
      )}

      {step === "claim" && (
        <>
          <div className={base.orbit}>
            <img src={IMG.cosmo} alt="" className={base.orbitFace} />
            <p>Great myth busting, Detective! Now, your report. Why did Nova's radio go quiet?</p>
          </div>
          <div className={s.options}>
            {CLAIMS.map(c => (
              <button key={c.id} className={[s.option, claim === c.id && c.id !== "blocked" ? s.optionWrong : ""].join(" ")} onClick={() => chooseClaim(c.id)}>{c.text}</button>
            ))}
          </div>
        </>
      )}

      {step === "evidence" && (
        <>
          <div className={base.orbit}>
            <img src={IMG.cosmo} alt="" className={base.orbitFace} />
            <p>A good report needs evidence. Pick the TWO clues that show the signal couldn't reach Nova. Careful: some clues are true but don't explain this!</p>
          </div>
          <div className={s.options}>
            {CLUES.map(c => (
              <button key={c.id} role="checkbox" aria-checked={picked.includes(c.id)} className={[s.option, picked.includes(c.id) ? s.optionOn : ""].join(" ")} onClick={() => toggleClue(c.id)}>
                <span className={s.box}>{picked.includes(c.id) ? "✓" : ""}</span>{c.text}
              </button>
            ))}
          </div>
          <Button onClick={checkEvidence} disabled={picked.length !== 2} className={s.go}><Check size={16} /> Check my evidence</Button>
        </>
      )}

      {(step === "send" || step === "done") && (
        <div className={s.report}>
          <div className={s.reportHead}>OFFICIAL DETECTIVE REPORT</div>
          <p><b>What happened:</b> Nova drove behind the Moon, and the Moon blocked the straight radio path.</p>
          <p><b>Evidence:</b> From the far side, Nova can't see Earth in the sky. A message sent straight from Earth was stopped by the Moon.</p>
          <p><b>How we fixed it:</b> A relay spacecraft that can see both Earth and Nova passes the messages along.</p>
          <p><b>Myths busted:</b> 3 of 3</p>
          {step === "send" && (
            <Button onClick={sendReport} disabled={sending} className={s.go}><Send size={16} /> {sending ? "Sending through the relay…" : "Send report to Captain Cosmo"}</Button>
          )}
          {step === "done" && <div className={s.received}>📡 Report received! Nova says hi from the far side!</div>}
          {sending && <div className={s.beam} aria-hidden="true"><span /></div>}
        </div>
      )}

      {feedback && <div className={base.feedback} role="status">{feedback}</div>}
      {step !== "done" && (step !== "myths" || busted.length > 0) && (
        <Button variant="ghost" size="sm" onClick={restart} className={base.restart}><RotateCcw size={14} /> Start the report again</Button>
      )}
    </div>
  );
}

