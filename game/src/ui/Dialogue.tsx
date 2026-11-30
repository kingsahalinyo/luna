import { useEffect, useRef, useState } from "react";
import { Luna, Nova } from "../characters/Characters";
import type { Line } from "../data/types";
import { sfx, speak, stopSpeaking } from "../audio/audio";
import { activeProfile, useSave } from "../state/save";

/** Pick the right line text for this child's age tier. */
export function lineText(l: Line, navigator: boolean, name = "Navigator") {
  return (navigator && l.nav ? l.nav : l.text).replace(/\{name\}/g, name);
}

/** Typewriter + voice. Returns the visible text and whether the speaker is still talking. */
export function useSpokenLine(text: string, who: Line["who"], key: string | number, reduced: boolean) {
  const [shown, setShown] = useState(reduced ? text : "");
  const [voiceOn, setVoiceOn] = useState(false);
  useEffect(() => {
    setShown(reduced ? text : "");
    let i = 0;
    let typing: number | undefined;
    if (!reduced) {
      typing = window.setInterval(() => {
        i += 2;
        setShown(text.slice(0, i));
        if (i >= text.length) window.clearInterval(typing);
      }, 28);
    }
    setVoiceOn(true);
    const stop = speak(text, who, () => setVoiceOn(false));
    return () => {
      if (typing) window.clearInterval(typing);
      stop();
    };
  }, [text, who, key, reduced]);
  const typing = shown.length < text.length;
  return { shown, typing, talking: typing || voiceOn, finish: () => setShown(text) };
}

export function Dialogue({ lines, onDone, backdrop }: { lines: Line[]; onDone: () => void; backdrop?: React.ReactNode }) {
  const save = useSave();
  const p = activeProfile(save);
  const nav = p?.tier === "navigator";
  const [i, setI] = useState(0);
  const line = lines[i];
  const text = line ? lineText(line, nav, p?.name) : "";
  const spoken = useSpokenLine(text, line?.who ?? "narrator", i, save.settings.reducedMotion);
  const doneRef = useRef(false);

  const next = () => {
    if (spoken.typing) {
      spoken.finish();
      return;
    }
    sfx.tap();
    stopSpeaking();
    if (i + 1 >= lines.length) {
      if (!doneRef.current) {
        doneRef.current = true;
        onDone();
      }
    } else setI(i + 1);
  };

  if (!line) return null;
  const lunaTalk = line.who === "luna";
  const novaTalk = line.who === "nova";
  return (
    <div className="dialogue" onClick={next} role="button" aria-label="Next">
      {backdrop}
      <div className={`cast ${line.who === "narrator" ? "dim" : ""}`}>
        <div className={`cast-slot left ${lunaTalk ? "speaking" : "listening"}`}>
          <Luna mood={lunaTalk ? line.mood ?? "happy" : "calm"} talking={lunaTalk && spoken.talking} size={190} suit={p?.suit ?? "lilac"} />
        </div>
        <div className={`cast-slot right ${novaTalk ? "speaking" : "listening"}`}>
          <Nova mood={novaTalk ? line.mood ?? "happy" : "calm"} talking={novaTalk && spoken.talking} size={170} paint={p?.equipped.paint} topper={p?.equipped.topper} />
        </div>
      </div>
      {line.who === "kid" ? (
        <div className="postcard pop-in" key={i}>
          <div className="postcard-tag">Message from Earth</div>
          <p>{spoken.shown}</p>
        </div>
      ) : (
        <div className={`bubble bubble-${line.who} pop-in`} key={i}>
          {line.who !== "narrator" && <div className="bubble-name">{line.who === "luna" ? "Luna" : "Nova"}</div>}
          <p>{spoken.shown}</p>
        </div>
      )}
      <div className="tap-hint">{spoken.typing ? "" : i + 1 >= lines.length ? "Tap to continue ▶" : "Tap ▶"}</div>
      <button
        className="skip"
        onClick={(e) => {
          e.stopPropagation();
          stopSpeaking();
          if (!doneRef.current) {
            doneRef.current = true;
            onDone();
          }
        }}
      >
        Skip
      </button>
    </div>
  );
}
