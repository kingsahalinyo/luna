import { useState } from "react";
import { Luna, Nova, SUITS } from "../characters/Characters";
import { SpaceBackdrop } from "../ui/Backdrop";
import { MissionIcon, MoonPic } from "../ui/Art";
import { MOON_MISSIONS } from "../data/moonWorld";
import type { Mission } from "../data/types";
import { activeProfile, createProfile, selectProfile, totalStars, useSave, type Tier } from "../state/save";
import { sfx, speak } from "../audio/audio";

export function Title({ onPlay, onParents }: { onPlay: () => void; onParents: () => void }) {
  return (
    <div className="screen title">
      <SpaceBackdrop planet="moon" />
      <div className="title-cast">
        <div className="float-a">
          <Luna mood="cheer" size={200} />
        </div>
        <div className="float-b">
          <Nova mood="happy" size={170} />
        </div>
      </div>
      <h1 className="logo">
        <span>Luna</span> <em>&amp;</em> <span>Nova</span>
      </h1>
      <p className="tagline">Space Adventures</p>
      <button className="btn btn-big btn-play" onClick={onPlay}>
        ▶ Play
      </button>
      <button className="corner-link" onClick={onParents}>
        For grown-ups
      </button>
    </div>
  );
}

export function Profiles({ onDone, onBack }: { onDone: () => void; onBack: () => void }) {
  const save = useSave();
  const [making, setMaking] = useState(save.profiles.length === 0);
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [tier, setTier] = useState<Tier>("explorer");
  if (!making) {
    return (
      <div className="screen profiles">
        <SpaceBackdrop planet="none" />
        <button className="round-btn back" onClick={onBack} aria-label="Back">
          ⟵
        </button>
        <h2>Who's flying today?</h2>
        <div className="profile-list">
          {save.profiles.map((p) => (
            <button
              key={p.id}
              className="profile-card pop-in"
              onClick={() => {
                sfx.pop();
                selectProfile(p.id);
                onDone();
              }}
            >
              <Luna mood="happy" size={90} suit={p.suit} />
              <strong>{p.name}</strong>
              <span>
                ★ {totalStars(p)} · {p.tier === "explorer" ? "Explorer" : "Navigator"}
              </span>
            </button>
          ))}
          {save.profiles.length < 4 && (
            <button className="profile-card add" onClick={() => (sfx.tap(), setMaking(true), setStep(0))}>
              <span className="plus">+</span>
              <strong>New explorer</strong>
            </button>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className="screen profiles">
      <SpaceBackdrop planet="none" />
      <button className="round-btn back" onClick={() => (save.profiles.length ? setMaking(false) : onBack())} aria-label="Back">
        ⟵
      </button>
      {step === 0 && (
        <div className="make pop-in">
          <h2>What's your name, space explorer?</h2>
          <input
            className="name-input"
            value={name}
            maxLength={14}
            placeholder="Type your name"
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && setStep(1)}
            aria-label="Your name"
          />
          <p className="sub">Just a first name or a nickname. It stays on this device.</p>
          <div className="row">
            <button className="btn btn-ghost" onClick={() => (setName(""), setStep(1))}>
              Skip
            </button>
            <button className="btn btn-big" onClick={() => (sfx.tap(), setStep(1))}>
              Next ▶
            </button>
          </div>
        </div>
      )}
      {step === 1 && (
        <div className="make pop-in">
          <h2>How old are you?</h2>
          <div className="age-row">
            <button className={`age-card ${tier === "explorer" ? "on" : ""}`} onClick={() => (sfx.pop(), setTier("explorer"), setStep(2))}>
              <span className="age-nums">6 · 7 · 8</span>
              <strong>Explorer</strong>
              <span>Luna and Nova read everything out loud</span>
            </button>
            <button className={`age-card nav ${tier === "navigator" ? "on" : ""}`} onClick={() => (sfx.pop(), setTier("navigator"), setStep(2))}>
              <span className="age-nums">9 · 10 · 11 · 12</span>
              <strong>Navigator</strong>
              <span>Trickier missions and deeper science</span>
            </button>
          </div>
        </div>
      )}
      {step === 2 && (
        <div className="make pop-in">
          <h2>Pick your space suit colour</h2>
          <div className="suit-row">
            {Object.entries(SUITS).map(([id, s]) => (
              <button
                key={id}
                className="suit-card"
                onClick={() => {
                  sfx.success();
                  createProfile(name, tier, id);
                  onDone();
                }}
              >
                <Luna mood="cheer" size={110} suit={id} />
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function TopChip({ onParents }: { onParents?: () => void }) {
  const save = useSave();
  const p = activeProfile(save);
  if (!p) return null;
  return (
    <div className="top-chip">
      <span className="chip-name">{p.name}</span>
      <span className="chip-stars">★ {totalStars(p)}</span>
      {onParents && (
        <button className="gear" onClick={onParents} aria-label="Grown-ups and settings">
          ⚙
        </button>
      )}
    </div>
  );
}

export function Ship({ go, onParents, onSwitch }: { go: (s: "bridge" | "journal" | "workshop" | "sandbox") => void; onParents: () => void; onSwitch: () => void }) {
  const save = useSave();
  const p = activeProfile(save)!;
  const [novaLine, setNovaLine] = useState(0);
  const lines = [
    "Beep! Tap the Bridge to fly somewhere!",
    "Your Star Journal remembers everything you discover.",
    "Stars unlock new paint for me in the Workshop. Beep!",
    "Did you know? The Moon moves about 3.8 centimetres away from Earth every year.",
  ];
  const rooms = [
    { id: "bridge" as const, title: "Bridge", sub: "Fly to a world", cls: "r-bridge" },
    { id: "journal" as const, title: "Star Journal", sub: "Your discoveries", cls: "r-journal" },
    { id: "workshop" as const, title: "Workshop", sub: "Decorate Nova", cls: "r-workshop" },
    { id: "sandbox" as const, title: "Sandbox Deck", sub: "Free play toys", cls: "r-sandbox" },
  ];
  return (
    <div className="screen ship">
      <div className="ship-window">
        <SpaceBackdrop planet="earth" />
      </div>
      <TopChip onParents={onParents} />
      <button className="switch-btn" onClick={onSwitch}>
        Switch player
      </button>
      <h2 className="ship-title">The Skylark</h2>
      <div className="rooms">
        {rooms.map((r, i) => (
          <button key={r.id} className={`room ${r.cls} pop-in`} style={{ animationDelay: `${i * 80}ms` }} onClick={() => (sfx.pop(), go(r.id))}>
            <RoomIcon id={r.id} />
            <strong>{r.title}</strong>
            <span>{r.sub}</span>
          </button>
        ))}
      </div>
      <div className="ship-cast">
        <Luna mood="happy" size={150} suit={p.suit} />
        <button
          className="nova-tap"
          onClick={() => {
            sfx.beep();
            const n = (novaLine + 1) % lines.length;
            setNovaLine(n);
            speak(lines[n], "nova");
          }}
          aria-label="Talk to Nova"
        >
          <Nova mood="happy" size={130} paint={p.equipped.paint} topper={p.equipped.topper} />
          <span className="nova-says">{lines[novaLine]}</span>
        </button>
      </div>
    </div>
  );
}

function RoomIcon({ id }: { id: string }) {
  if (id === "bridge")
    return (
      <svg viewBox="0 0 60 60" width="64" height="64" aria-hidden="true">
        <circle cx="30" cy="30" r="8" fill="#ffd166" />
        <ellipse cx="30" cy="30" rx="24" ry="10" fill="none" stroke="#7ff7ff" strokeWidth="2.5" />
        <circle cx="52" cy="32" r="5" fill="#f4f1e4" />
      </svg>
    );
  if (id === "journal")
    return (
      <svg viewBox="0 0 60 60" width="64" height="64" aria-hidden="true">
        <rect x="12" y="8" width="36" height="44" rx="5" fill="#9b7bff" />
        <rect x="17" y="13" width="26" height="34" rx="3" fill="#fff6d6" />
        <path d="M30 18l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" fill="#ffd166" />
      </svg>
    );
  if (id === "workshop")
    return (
      <svg viewBox="0 0 60 60" width="64" height="64" aria-hidden="true">
        <circle cx="30" cy="30" r="14" fill="none" stroke="#ff8a3d" strokeWidth="7" strokeDasharray="6 4" />
        <circle cx="30" cy="30" r="6" fill="#ffd166" />
      </svg>
    );
  return (
    <svg viewBox="0 0 60 60" width="64" height="64" aria-hidden="true">
      <rect x="10" y="34" width="40" height="16" rx="4" fill="#2ec4b6" />
      <circle cx="22" cy="26" r="9" fill="#ff6b8b" />
      <rect x="32" y="16" width="14" height="18" rx="3" fill="#ffd166" />
    </svg>
  );
}

const DESTINATIONS = [
  { id: "moon", title: "The Moon", sub: "6 missions", open: true, x: 24, y: 58, size: 120, color: "#e9e6d8" },
  { id: "exo", title: "Exoplanet Observatory", sub: "Coming soon", open: false, x: 50, y: 28, size: 96, color: "#9b7bff" },
  { id: "stars", title: "Constellation Dome", sub: "Coming soon", open: false, x: 76, y: 56, size: 100, color: "#2ec4b6" },
  { id: "sun", title: "Sun Station", sub: "Coming soon", open: false, x: 52, y: 78, size: 80, color: "#ffbe3d" },
];

export function BridgeMap({ onWorld, onBack }: { onWorld: (id: string) => void; onBack: () => void }) {
  const save = useSave();
  const p = activeProfile(save)!;
  const [msg, setMsg] = useState("Where shall we fly, Navigator?");
  const moonStars = MOON_MISSIONS.reduce((a, m) => a + (p.stars[m.id] ?? 0), 0);
  return (
    <div className="screen bridge">
      <SpaceBackdrop planet="none" />
      <button className="round-btn back" onClick={onBack} aria-label="Back to ship">
        ⟵
      </button>
      <TopChip />
      <h2 className="screen-title">Bridge · Star Map</h2>
      <svg className="map-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M24 58 Q37 30 50 28 Q66 30 76 56 Q66 80 52 78 Q35 78 24 58" fill="none" stroke="#7ff7ff" strokeOpacity="0.3" strokeWidth="0.4" strokeDasharray="1.2 1.2" />
      </svg>
      {DESTINATIONS.map((d) => (
        <button
          key={d.id}
          className={`dest ${d.open ? "open" : "locked"}`}
          style={{ left: `${d.x}%`, top: `${d.y}%` }}
          onClick={() => {
            if (d.open) {
              sfx.whoosh();
              onWorld(d.id);
            } else {
              sfx.beep();
              const t = `Our ship is still learning the route to the ${d.title}. Coming soon!`;
              setMsg(t);
              speak(t, "nova");
            }
          }}
        >
          <span className="dest-planet" style={{ width: d.size, height: d.size, background: d.color }}>
            {d.id === "moon" && <MoonPic e={180} size={d.size} />}
            {!d.open && <span className="lock">🔒</span>}
          </span>
          <strong>{d.title}</strong>
          <span>{d.id === "moon" ? `★ ${moonStars} / 18` : d.sub}</span>
        </button>
      ))}
      <div className="bridge-nova">
        <Nova mood="happy" size={96} paint={p.equipped.paint} topper={p.equipped.topper} />
        <p>{msg}</p>
      </div>
    </div>
  );
}

export function missionUnlocked(m: Mission, stars: number) {
  return stars >= m.needsStars;
}

export function MoonWorld({ onMission, onBack }: { onMission: (m: Mission) => void; onBack: () => void }) {
  const save = useSave();
  const p = activeProfile(save)!;
  const stars = MOON_MISSIONS.reduce((a, m) => a + (p.stars[m.id] ?? 0), 0);
  const pos = [
    [13, 68],
    [27, 42],
    [42, 66],
    [56, 40],
    [71, 64],
    [85, 40],
  ];
  return (
    <div className="screen moonworld">
      <SpaceBackdrop planet="none" />
      <div className="moon-ground" />
      <button className="round-btn back" onClick={onBack} aria-label="Back to the star map">
        ⟵
      </button>
      <TopChip />
      <h2 className="screen-title">The Moon</h2>
      <svg className="map-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline points={pos.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="0.6" strokeDasharray="1.5 1.5" />
      </svg>
      {MOON_MISSIONS.map((m, i) => {
        const open = missionUnlocked(m, stars);
        const got = p.stars[m.id] ?? 0;
        const [x, y] = pos[i];
        return (
          <button
            key={m.id}
            className={`node ${open ? "open" : "locked"} ${got ? "done" : ""}`}
            style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 70}ms` }}
            onClick={() => {
              if (!open) {
                sfx.beep();
                speak(`Collect ${m.needsStars} stars to open this mission.`, "nova");
                return;
              }
              sfx.pop();
              onMission(m);
            }}
          >
            <span className="node-disc">
              {open ? <MissionIcon icon={m.icon} /> : <span className="lock">🔒</span>}
              <span className="node-num">{m.number}</span>
            </span>
            <strong>{m.title}</strong>
            {open ? (
              <span className="node-stars">
                {[0, 1, 2].map((k) => (
                  <b key={k} className={k < got ? "on" : ""}>
                    ★
                  </b>
                ))}
              </span>
            ) : (
              <span className="node-need">Need ★ {m.needsStars}</span>
            )}
          </button>
        );
      })}
      <div className="world-question">{stars === 0 ? "Start with Mission 1!" : `You have ★ ${stars} of 18 Moon stars`}</div>
    </div>
  );
}
