import { useMemo, useState } from "react";
import { Nova } from "../characters/Characters";
import { DECALS, PAINTS, TOPPERS } from "../data/cosmetics";
import { MOON_MISSIONS } from "../data/moonWorld";
import type { Mission } from "../data/types";
import { MissionIcon, MoonPic } from "../ui/Art";
import { SpaceBackdrop } from "../ui/Backdrop";
import { TopChip, missionUnlocked } from "./Menus";
import { activeProfile, patchActive, totalStars, useSave } from "../state/save";
import { angleGap } from "../science/moonPhase";
import { moonElongationOn } from "../science/today";
import { sfx, speak } from "../audio/audio";
import { kidPhaseName } from "../game/scenes/OrbitScene";

export function Journal({ onBack }: { onBack: () => void }) {
  const save = useSave();
  const p = activeProfile(save)!;
  const [tab, setTab] = useState<"found" | "sky">("found");
  const moonStars = MOON_MISSIONS.reduce((a, m) => a + (p.stars[m.id] ?? 0), 0);
  return (
    <div className="screen journal">
      <SpaceBackdrop planet="none" />
      <button className="round-btn back" onClick={onBack} aria-label="Back to ship">
        ⟵
      </button>
      <TopChip />
      <h2 className="screen-title">Star Journal</h2>
      <div className="tabs">
        <button className={tab === "found" ? "on" : ""} onClick={() => (sfx.tap(), setTab("found"))}>
          Discoveries
        </button>
        <button className={tab === "sky" ? "on" : ""} onClick={() => (sfx.tap(), setTab("sky"))}>
          Sky Log
        </button>
      </div>
      {tab === "found" ? (
        <div className="journal-grid">
          {MOON_MISSIONS.map((m) => {
            const entry = p.journal.find((j) => j.missionId === m.id);
            const open = missionUnlocked(m, moonStars);
            return (
              <div key={m.id} className={`jcard ${entry ? "found" : open ? "known" : "unknown"}`}>
                <div className="jcard-icon">{entry || open ? <MissionIcon icon={m.icon} size={44} /> : <span className="q">?</span>}</div>
                {entry ? (
                  <>
                    <strong>{m.journal.title}</strong>
                    <p>{m.journal.fact}</p>
                    <p className="evidence">{entry.evidence}</p>
                  </>
                ) : open ? (
                  <>
                    <strong>{m.question}</strong>
                    <p className="muted">Not discovered yet. Play “{m.title}” to find out!</p>
                  </>
                ) : (
                  <>
                    <strong>???</strong>
                    <p className="muted">A mystery for later.</p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <SkyLog />
      )}
    </div>
  );
}

const SKY_CHOICES = [30, 90, 135, 180, 225, 270, 330];

function SkyLog() {
  const save = useSave();
  const p = activeProfile(save)!;
  const today = new Date().toISOString().slice(0, 10);
  const real = useMemo(() => moonElongationOn(new Date()), []);
  const logged = p.sky.find((s) => s.date === today);
  const choose = (e: number) => {
    sfx.pop();
    patchActive((pr) => ({ ...pr, sky: [...pr.sky.filter((s) => s.date !== today), { date: today, seen: e }] }));
    const near = e >= 0 && angleGap(e, real) <= 50;
    speak(e < 0 ? "No problem! The Moon isn't always in the sky when we look. Try again another day." : near ? "Great spotting! That matches our telescope." : "Interesting! Let's compare with our telescope.", "luna");
  };
  return (
    <div className="skylog">
      <div className="sky-ask">
        <h3>Sky mission: look for the Moon today or tonight</h3>
        <p className="sub">What shape did you see? (Ask a grown-up to help, and never look at the Sun.)</p>
        <div className="sky-choices">
          {SKY_CHOICES.map((e) => (
            <button key={e} className={`sky-choice ${logged?.seen === e ? "on" : ""}`} onClick={() => choose(e)} aria-label={kidPhaseName(e)}>
              <MoonPic e={e} size={64} />
              <span>{kidPhaseName(e)}</span>
            </button>
          ))}
          <button className={`sky-choice ${logged?.seen === -1 ? "on" : ""}`} onClick={() => choose(-1)}>
            <span className="cloud">☁</span>
            <span>Couldn't see it</span>
          </button>
        </div>
      </div>
      {logged && (
        <div className="sky-compare pop-in">
          <div>
            <MoonPic e={real} size={110} />
          </div>
          <div>
            <strong>Our telescope says today's Moon is about: {kidPhaseName(real)}</strong>
            <p>
              {logged.seen < 0
                ? "The Moon is up in the daytime on some days and only late at night on others. Keep looking!"
                : angleGap(logged.seen, real) <= 50
                  ? "Your sighting matches! You're a real Moon watcher."
                  : "Not quite the same. Clouds, the time of night, or a tricky shape can fool us. Try again tomorrow!"}
            </p>
            <p className="muted">Sightings logged: {p.sky.length}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function Workshop({ onBack }: { onBack: () => void }) {
  const save = useSave();
  const p = activeProfile(save)!;
  const stars = totalStars(p);
  const [tab, setTab] = useState<"paint" | "topper" | "decal">("paint");
  const table = tab === "paint" ? PAINTS : tab === "topper" ? TOPPERS : DECALS;
  return (
    <div className="screen workshop">
      <SpaceBackdrop planet="none" />
      <button className="round-btn back" onClick={onBack} aria-label="Back to ship">
        ⟵
      </button>
      <TopChip />
      <h2 className="screen-title">Workshop</h2>
      <div className="ws-stage">
        <div className="ws-nova">
          <Nova mood="cheer" size={230} paint={p.equipped.paint} topper={p.equipped.topper} />
          {p.equipped.decal !== "none" && <span className={`decal decal-${p.equipped.decal}`} />}
        </div>
        <p className="muted">Stars you earn unlock new looks. You never lose them.</p>
      </div>
      <div className="ws-panel">
        <div className="tabs">
          {(["paint", "topper", "decal"] as const).map((t) => (
            <button key={t} className={tab === t ? "on" : ""} onClick={() => (sfx.tap(), setTab(t))}>
              {t === "paint" ? "Paint" : t === "topper" ? "Antenna" : "Sticker"}
            </button>
          ))}
        </div>
        <div className="ws-items">
          {Object.entries(table).map(([id, item]) => {
            const unlocked = stars >= item.cost;
            const on = p.equipped[tab] === id;
            return (
              <button
                key={id}
                className={`ws-item ${on ? "on" : ""} ${unlocked ? "" : "locked"}`}
                onClick={() => {
                  if (!unlocked) {
                    sfx.beep();
                    speak(`Earn ${item.cost} stars to unlock this. You have ${stars}.`, "nova");
                    return;
                  }
                  sfx.pop();
                  patchActive((pr) => ({ ...pr, equipped: { ...pr.equipped, [tab]: id } }));
                }}
              >
                {tab === "paint" && <span className="swatch" style={{ background: (item as unknown as { body: string }).body }} />}
                <span>{item.label}</span>
                {!unlocked && <em>★ {item.cost}</em>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function SandboxDeck({ onBack, onPlay }: { onBack: () => void; onPlay: (m: Mission) => void }) {
  const save = useSave();
  const p = activeProfile(save)!;
  const toys = [
    { id: "moon-shapes", title: "Moon Orbit Toy", sub: "Move the Moon, see its shape, make an eclipse" },
    { id: "phase-catcher", title: "Moon Camera", sub: "Snap any Moon shape you like" },
    { id: "moon-month", title: "Moon Month Board", sub: "Arrange all eight Moon shapes" },
    { id: "crater-maker", title: "Crater Lab", sub: "Drop rocks on the Moon and Earth" },
  ];
  return (
    <div className="screen sandbox">
      <SpaceBackdrop planet="none" />
      <button className="round-btn back" onClick={onBack} aria-label="Back to ship">
        ⟵
      </button>
      <TopChip />
      <h2 className="screen-title">Sandbox Deck</h2>
      <p className="sub center">Finish a mission to unlock its toy. No goals here, just play!</p>
      <div className="toy-grid">
        {toys.map((t) => {
          const m = MOON_MISSIONS.find((x) => x.id === t.id)!;
          const open = (p.stars[t.id] ?? 0) > 0;
          return (
            <button
              key={t.id}
              className={`toy ${open ? "" : "locked"}`}
              onClick={() => {
                if (!open) {
                  sfx.beep();
                  speak(`Finish the ${m.title} mission to unlock this toy.`, "nova");
                  return;
                }
                sfx.pop();
                onPlay(m);
              }}
            >
              <MissionIcon icon={m.icon} size={70} />
              <strong>{t.title}</strong>
              <span>{open ? t.sub : `Finish “${m.title}” to unlock`}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
