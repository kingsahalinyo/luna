import { useCallback, useEffect, useRef, useState } from "react";
import type { Mission } from "../data/types";
import { MOON_MISSIONS } from "../data/moonWorld";
import { Dialogue, useSpokenLine } from "../ui/Dialogue";
import { PredictArt } from "../ui/Art";
import { PhaserHost } from "../game/PhaserHost";
import type { Bridge, CompleteEvent, ProgressEvent, SayEvent } from "../game/bridge";
import { Luna, Nova } from "../characters/Characters";
import { activeProfile, patchActive, recordMission, useSave } from "../state/save";
import { sfx, stopSpeaking } from "../audio/audio";
import { SpaceBackdrop } from "../ui/Backdrop";

type Step = "hook" | "predict" | "play" | "result" | "reveal" | "word" | "done";

export function MissionRunner({ mission, sandbox = false, onExit, onNext }: { mission: Mission; sandbox?: boolean; onExit: () => void; onNext: (m: Mission) => void }) {
  const save = useSave();
  const p = activeProfile(save)!;
  const nav = p.tier === "navigator";
  const [step, setStep] = useState<Step>(sandbox ? "play" : "hook");
  const [pick, setPick] = useState<string | undefined>(p.predictions[mission.id]);
  const [result, setResult] = useState<CompleteEvent | null>(null);
  const [hints, setHints] = useState(0);
  const [runKey] = useState(0);

  const afterHook = () => setStep(mission.predict ? "predict" : "play");

  if (step === "hook") return <Dialogue key="hook" lines={mission.hook} onDone={afterHook} backdrop={<SpaceBackdrop />} />;
  if (step === "predict" && mission.predict)
    return (
      <PredictCard
        mission={mission}
        onPick={(id) => {
          setPick(id);
          patchActive((pr) => ({ ...pr, predictions: { ...pr.predictions, [mission.id]: id } }));
          setStep("play");
        }}
      />
    );
  if (step === "play")
    return (
      <Play
        mission={mission}
        sandbox={sandbox}
        runKey={runKey}
        onExit={onExit}
        onComplete={(r, h) => {
          setResult(r);
          setHints(h);
          setStep(mission.predict ? "result" : "reveal");
        }}
        prediction={pick}
      />
    );
  if (step === "result" && mission.predict) {
    const right = pick === mission.predict.correct;
    return <Dialogue key="result" lines={right ? mission.predict.right : mission.predict.wrong} onDone={() => setStep("reveal")} backdrop={<SpaceBackdrop />} />;
  }
  if (step === "reveal") return <Dialogue key="reveal" lines={mission.reveal} onDone={() => setStep("word")} backdrop={<SpaceBackdrop />} />;
  if (step === "word") return <WordMoment mission={mission} nav={nav} onDone={() => setStep("done")} />;
  if (step === "done" && result) return <Complete mission={mission} result={result} hints={hints} onExit={onExit} onNext={onNext} />;
  return null;
}

function PredictCard({ mission, onPick }: { mission: Mission; onPick: (id: string) => void }) {
  const save = useSave();
  const q = mission.predict!;
  const spoken = useSpokenLine(q.question, "luna", mission.id, save.settings.reducedMotion);
  const [chosen, setChosen] = useState<string | null>(null);
  return (
    <div className="screen predict">
      <SpaceBackdrop />
      <div className="predict-head">
        <div className="predict-luna">
          <Luna mood="think" talking={spoken.talking} size={120} suit={activeProfile(save)?.suit} />
        </div>
        <div>
          <div className="pill">Pause &amp; Predict</div>
          <h2>{q.question}</h2>
          <p className="sub">There's no wrong guess. Scientists guess first, then test!</p>
        </div>
      </div>
      <div className={`predict-options n${q.options.length}`}>
        {q.options.map((o, i) => (
          <button
            key={o.id}
            className={`predict-option pop-in ${chosen === o.id ? "chosen" : ""}`}
            style={{ animationDelay: `${i * 90}ms` }}
            onClick={() => {
              if (chosen) return;
              sfx.pop();
              stopSpeaking();
              setChosen(o.id);
              window.setTimeout(() => onPick(o.id), 650);
            }}
          >
            <div className="predict-art">
              <PredictArt art={o.art} />
            </div>
            <span>{o.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Play({ mission, sandbox, runKey, onExit, onComplete, prediction }: { mission: Mission; sandbox: boolean; runKey: number; onExit: () => void; onComplete: (r: CompleteEvent, hints: number) => void; prediction?: string }) {
  const save = useSave();
  const p = activeProfile(save)!;
  const nav = p.tier === "navigator";
  const bridgeRef = useRef<Bridge | null>(null);
  const [say, setSay] = useState<SayEvent | null>(null);
  const [sayKey, setSayKey] = useState(0);
  const [prog, setProg] = useState<ProgressEvent | null>(null);
  const [, setHintLevel] = useState(0);
  const [hintPulse, setHintPulse] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const hintRef = useRef(0);

  const hintsTotal = useRef(0);
  const giveHint = useCallback((auto = false) => {
    if (!auto) hintsTotal.current++;
    const next = Math.min(2, hintRef.current + 1);
    hintRef.current = next;
    setHintLevel(next);
    setHintPulse(false);
    bridgeRef.current?.emit("hint", next);
  }, []);

  const onBridge = useCallback(
    (b: Bridge) => {
      bridgeRef.current = b;
      hintRef.current = 0;
      b.on("say", (s) => {
        setSay(s);
        setSayKey((k) => k + 1);
      });
      b.on("progress", (pr) => {
        setProg(pr);
        // a new step resets the hint ladder
        hintRef.current = 0;
        setHintLevel(0);
      });
      b.on("stuck", () => {
        if (nav) setHintPulse(true);
        else giveHint(true);
      });
      b.on("complete", (r) => {
        if (sandbox) return;
        onComplete(r, hintsTotal.current);
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [nav, sandbox],
  );

  return (
    <div className="screen play">
      <PhaserHost
        scene={mission.scene}
        runKey={runKey}
        onBridge={onBridge}
        options={{ tier: p.tier, sandbox, prediction, reducedMotion: save.settings.reducedMotion, paint: p.equipped.paint }}
      />
      <div className="hud">
        <button className="round-btn" aria-label="Back to ship" onClick={() => (sandbox ? onExit() : setConfirmExit(true))}>
          ⟵
        </button>
        <div className="hud-title">
          <div className="hud-mission">{sandbox ? "Sandbox" : `Mission ${mission.number}`}</div>
          <div className="hud-name">{mission.title}</div>
        </div>
        {prog && !sandbox && (
          <div className="hud-progress" aria-label={`Step ${prog.done} of ${prog.total}`}>
            {Array.from({ length: prog.total }).map((_, i) => (
              <span key={i} className={i < prog.done ? "on" : i === prog.done ? "now" : ""} />
            ))}
          </div>
        )}
        {!sandbox && (
          <button className={`hint-btn ${hintPulse ? "pulse" : ""}`} onClick={() => (sfx.tap(), giveHint())} aria-label="Hint">
            <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
              <path d="M20 5a11 11 0 0 0-6 20v4h12v-4a11 11 0 0 0-6-20z" fill="#ffd166" />
              <rect x="14" y="31" width="12" height="4" rx="2" fill="#fff6d6" />
            </svg>
            <span>Hint</span>
          </button>
        )}
      </div>
      {say && <Coach key={sayKey} say={say} />}
      {confirmExit && (
        <div className="modal-wrap" onClick={() => setConfirmExit(false)}>
          <div className="modal pop-in" onClick={(e) => e.stopPropagation()}>
            <Nova mood="think" size={110} paint={p.equipped.paint} topper={p.equipped.topper} />
            <h3>Go back to the ship?</h3>
            <p>You can try this mission again any time.</p>
            <div className="row">
              <button className="btn btn-ghost" onClick={() => setConfirmExit(false)}>
                Keep playing
              </button>
              <button className="btn" onClick={onExit}>
                Back to ship
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Coach({ say }: { say: SayEvent }) {
  const save = useSave();
  const p = activeProfile(save);
  const spoken = useSpokenLine(say.text, say.who, say.text, save.settings.reducedMotion);
  const [faded, setFaded] = useState(false);
  useEffect(() => {
    if (spoken.talking) return;
    const t = window.setTimeout(() => setFaded(true), 4500);
    return () => window.clearTimeout(t);
  }, [spoken.talking]);
  return (
    <div className={`coach coach-${say.who} slide-up ${faded ? "faded" : ""}`}>
      <div className="coach-face">
        {say.who === "luna" ? (
          <Luna mood={say.mood ?? "happy"} talking={spoken.talking} size={84} suit={p?.suit} />
        ) : (
          <Nova mood={say.mood ?? "happy"} talking={spoken.talking} size={84} paint={p?.equipped.paint} topper={p?.equipped.topper} />
        )}
      </div>
      <p>{spoken.shown}</p>
    </div>
  );
}

function WordMoment({ mission, nav, onDone }: { mission: Mission; nav: boolean; onDone: () => void }) {
  const save = useSave();
  const meaning = nav && mission.word.navMeaning ? mission.word.navMeaning : mission.word.meaning;
  const spoken = useSpokenLine(`${mission.word.word}. ${meaning}`, "luna", mission.id, save.settings.reducedMotion);
  return (
    <div className="screen word">
      <SpaceBackdrop />
      <div className="pill">New space word</div>
      <h1 className="big-word" aria-label={mission.word.word}>
        {mission.word.word.split("").map((ch, i) => (
          <span key={i} style={{ animationDelay: `${i * 70}ms` }}>
            {ch === " " ? " " : ch}
          </span>
        ))}
      </h1>
      <p className="word-meaning">{meaning}</p>
      <div className="word-luna">
        <Luna mood="cheer" talking={spoken.talking} size={130} suit={activeProfile(save)?.suit} />
      </div>
      <button className="btn btn-big" onClick={() => (sfx.tap(), stopSpeaking(), onDone())}>
        Got it!
      </button>
    </div>
  );
}

function Complete({ mission, result, hints, onExit, onNext }: { mission: Mission; result: CompleteEvent; hints: number; onExit: () => void; onNext: (m: Mission) => void }) {
  const save = useSave();
  const p = activeProfile(save)!;
  const fewHints = hints <= 1;
  const stars = 1 + (fewHints ? 1 : 0) + (result.bonus ? 1 : 0);
  const saved = useRef(false);
  const [shownStars, setShownStars] = useState(0);
  useEffect(() => {
    if (!saved.current) {
      saved.current = true;
      recordMission(mission.id, stars, { id: mission.id, missionId: mission.id, evidence: result.evidence });
    }
    let n = 0;
    const t = window.setInterval(() => {
      n++;
      if (n <= stars) sfx.star(n - 1);
      setShownStars(Math.min(n, stars));
      if (n >= stars) window.clearInterval(t);
    }, 450);
    return () => window.clearInterval(t);
  }, [mission.id, stars, result.evidence]);
  const idx = MOON_MISSIONS.findIndex((m) => m.id === mission.id);
  const next = MOON_MISSIONS[idx + 1];
  return (
    <div className="screen complete">
      <SpaceBackdrop />
      <div className="confetti" aria-hidden="true">
        {Array.from({ length: save.settings.reducedMotion ? 0 : 26 }).map((_, i) => (
          <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 9) * 0.15}s`, background: ["#ffd166", "#ff6b8b", "#7ff7ff", "#9b7bff"][i % 4] }} />
        ))}
      </div>
      <h1>Mission complete!</h1>
      <div className="stars-row">
        {[0, 1, 2].map((i) => (
          <svg key={i} viewBox="0 0 40 40" className={`big-star ${i < shownStars ? "lit" : ""}`} aria-hidden="true">
            <path d="M20 3l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" />
          </svg>
        ))}
      </div>
      <ul className="star-reasons">
        <li className="lit">★ Mission solved</li>
        <li className={fewHints ? "lit" : ""}>★ {fewHints ? "Solved with one hint or none" : "Try again with fewer hints"}</li>
        <li className={result.bonus ? "lit" : ""}>★ {result.bonusLabel}</li>
      </ul>
      <div className="journal-card pop-in">
        <div className="pill small">Added to your Star Journal</div>
        <strong>{mission.journal.title}</strong>
        <p>{mission.journal.fact}</p>
        <p className="evidence">You: {result.evidence}</p>
      </div>
      {mission.sky && <p className="sky-note">Sky mission: {mission.sky}</p>}
      <div className="row bottom-row">
        <button className="btn btn-ghost" onClick={onExit}>
          Moon map
        </button>
        {next && (
          <button className="btn btn-big" onClick={() => onNext(next)}>
            Next mission ▶
          </button>
        )}
      </div>
      <p className="break-note">Great work, {p.name}! This is a good place for a break.</p>
      <div className="complete-nova">
        <Nova mood="cheer" size={110} paint={p.equipped.paint} topper={p.equipped.topper} />
      </div>
    </div>
  );
}

