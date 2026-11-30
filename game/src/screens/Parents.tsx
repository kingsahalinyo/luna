import { useMemo, useState } from "react";
import { MOON_MISSIONS } from "../data/moonWorld";
import { deleteProfile, patchProfile, setSettings, totalStars, useSave } from "../state/save";
import { refreshMusic, sfx } from "../audio/audio";

/** Grown-up gate: a sum most 6-8 year olds can't do yet, answered on a keypad. */
function Gate({ onPass, onBack }: { onPass: () => void; onBack: () => void }) {
  const [a, b] = useMemo(() => [6 + Math.floor(Math.random() * 4), 6 + Math.floor(Math.random() * 4)], []);
  const [entry, setEntry] = useState("");
  const [wrong, setWrong] = useState(false);
  const press = (d: string) => {
    const next = (entry + d).slice(0, 3);
    setEntry(next);
    setWrong(false);
    if (next.length >= String(a * b).length) {
      if (Number(next) === a * b) onPass();
      else {
        setWrong(true);
        setEntry("");
      }
    }
  };
  return (
    <div className="screen parents gate">
      <button className="round-btn back" onClick={onBack} aria-label="Back">
        ⟵
      </button>
      <h2>For grown-ups</h2>
      <p>
        To continue, what is {a} × {b}?
      </p>
      <div className="gate-entry">{entry || " "}</div>
      {wrong && <p className="muted">That's not it. Try again.</p>}
      <div className="keypad">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((d) => (
          <button key={d} onClick={() => press(d)}>
            {d}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Parents({ onBack }: { onBack: () => void }) {
  const [passed, setPassed] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const save = useSave();
  if (!passed) return <Gate onPass={() => setPassed(true)} onBack={onBack} />;
  const s = save.settings;
  const toggle = (k: keyof typeof s) => {
    sfx.tap();
    setSettings({ [k]: !s[k] });
    if (k === "music") window.setTimeout(refreshMusic, 0);
  };
  return (
    <div className="screen parents">
      <button className="round-btn back" onClick={onBack} aria-label="Back">
        ⟵
      </button>
      <h2>Grown-ups' corner</h2>
      <div className="parents-cols">
        <section>
          <h3>Sound and comfort</h3>
          {(
            [
              ["voice", "Read lines aloud (device voice)"],
              ["music", "Music"],
              ["sfx", "Sound effects"],
              ["reducedMotion", "Reduce motion"],
            ] as const
          ).map(([k, t]) => (
            <label key={k} className="toggle">
              <input type="checkbox" checked={s[k]} onChange={() => toggle(k)} />
              <span>{t}</span>
            </label>
          ))}
          <h3>Privacy</h3>
          <p className="small">
            Everything stays on this device. There are no ads, no purchases, no accounts, no chat, and nothing is sent over the internet. Deleting a player removes their progress.
          </p>
        </section>
        <section>
          <h3>Players</h3>
          {save.profiles.length === 0 && <p className="small">No players yet.</p>}
          {save.profiles.map((p) => {
            const done = MOON_MISSIONS.filter((m) => (p.stars[m.id] ?? 0) > 0);
            return (
              <div key={p.id} className="parent-player">
                <div className="pp-head">
                  <strong>{p.name}</strong>
                  <span>★ {totalStars(p)}</span>
                </div>
                <div className="row">
                  <label className="small">
                    Level:{" "}
                    <select value={p.tier} onChange={(e) => patchProfile(p.id, (pr) => ({ ...pr, tier: e.target.value as typeof pr.tier }))}>
                      <option value="explorer">Explorer (6-8): read aloud, auto hints</option>
                      <option value="navigator">Navigator (9-12): harder tasks, more detail</option>
                    </select>
                  </label>
                  <button
                    className="btn btn-ghost small-btn"
                    onClick={() => {
                      if (confirmId === p.id) {
                        deleteProfile(p.id);
                        setConfirmId(null);
                      } else setConfirmId(p.id);
                    }}
                  >
                    {confirmId === p.id ? `Tap again to delete ${p.name}` : "Delete"}
                  </button>
                </div>
                <p className="small">Learned so far:</p>
                <ul className="small learned">
                  {done.length === 0 && <li>Nothing yet. Mission 1 is a great start.</li>}
                  {done.map((m) => (
                    <li key={m.id}>
                      <b>{m.journal.title}:</b> {m.journal.fact}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
