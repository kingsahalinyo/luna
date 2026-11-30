import { useEffect, useLayoutEffect, useState } from "react";
import { BridgeMap, MoonWorld, Profiles, Ship, Title, missionUnlocked } from "./screens/Menus";
import { Journal, SandboxDeck, Workshop } from "./screens/Rooms";
import { Parents } from "./screens/Parents";
import { MissionRunner } from "./screens/MissionRunner";
import { Dialogue } from "./ui/Dialogue";
import { SpaceBackdrop } from "./ui/Backdrop";
import { MOON_MISSIONS, WORLD_INTRO, missionById } from "./data/moonWorld";
import { activeProfile, patchActive, selectProfile, useSave } from "./state/save";
import { startMusic, stopSpeaking, unlockAudio } from "./audio/audio";
import { H, W } from "./game/draw";

type Screen =
  | { name: "title" }
  | { name: "profiles" }
  | { name: "ship" }
  | { name: "bridge" }
  | { name: "intro" }
  | { name: "world" }
  | { name: "mission"; id: string; sandbox: boolean; key: number }
  | { name: "journal" }
  | { name: "workshop" }
  | { name: "sandbox" }
  | { name: "parents"; back: Screen };

function useStageScale() {
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / W, window.innerHeight / H));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  return scale;
}

function safePush() {
  try {
    window.history.pushState(null, "");
  } catch {
    /* some embedded viewers block history changes */
  }
}

export function App() {
  const save = useSave();
  const scale = useStageScale();
  const [screen, setScreen] = useState<Screen>({ name: "title" });
  const profile = activeProfile(save);

  useEffect(() => {
    document.documentElement.classList.toggle("reduced-motion", save.settings.reducedMotion);
  }, [save.settings.reducedMotion]);

  // Android hardware back button / browser back: step back inside the game instead of leaving.
  useEffect(() => {
    const onBack = () => {
      setScreen((s) => {
        if (s.name === "mission") return { name: s.sandbox ? "sandbox" : "world" };
        if (s.name === "world" || s.name === "intro") return { name: "bridge" };
        if (["bridge", "journal", "workshop", "sandbox"].includes(s.name)) return { name: "ship" };
        if (s.name === "parents") return s.back;
        return { name: "title" };
      });
      safePush();
    };
    safePush();
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, []);

  const go = (s: Screen) => {
    stopSpeaking();
    setScreen(s);
  };

  const parents = () => go({ name: "parents", back: screen });

  let body: React.ReactNode = null;
  if (screen.name !== "title" && screen.name !== "profiles" && screen.name !== "parents" && !profile) {
    body = <Profiles onDone={() => go({ name: "ship" })} onBack={() => go({ name: "title" })} />;
  } else
    switch (screen.name) {
      case "title":
        body = (
          <Title
            onPlay={() => {
              unlockAudio();
              startMusic();
              go(profile ? { name: "ship" } : { name: "profiles" });
            }}
            onParents={() => (unlockAudio(), parents())}
          />
        );
        break;
      case "profiles":
        body = <Profiles onDone={() => go({ name: "ship" })} onBack={() => go({ name: "title" })} />;
        break;
      case "ship":
        body = (
          <Ship
            go={(r) => go({ name: r })}
            onParents={parents}
            onSwitch={() => {
              selectProfile(null);
              go({ name: "profiles" });
            }}
          />
        );
        break;
      case "bridge":
        body = <BridgeMap onBack={() => go({ name: "ship" })} onWorld={() => go(profile?.seenWorldIntro.moon ? { name: "world" } : { name: "intro" })} />;
        break;
      case "intro":
        body = (
          <Dialogue
            lines={WORLD_INTRO}
            backdrop={<SpaceBackdrop planet="moon" />}
            onDone={() => {
              patchActive((p) => ({ ...p, seenWorldIntro: { ...p.seenWorldIntro, moon: true } }));
              go({ name: "world" });
            }}
          />
        );
        break;
      case "world":
        body = <MoonWorld onBack={() => go({ name: "bridge" })} onMission={(m) => go({ name: "mission", id: m.id, sandbox: false, key: Date.now() })} />;
        break;
      case "mission": {
        const m = missionById(screen.id)!;
        body = (
          <MissionRunner
            key={screen.key}
            mission={m}
            sandbox={screen.sandbox}
            onExit={() => go(screen.sandbox ? { name: "sandbox" } : { name: "world" })}
            onNext={(n) => {
              const p = activeProfile();
              const stars = MOON_MISSIONS.reduce((a, x) => a + (p?.stars[x.id] ?? 0), 0);
              go(missionUnlocked(n, stars) ? { name: "mission", id: n.id, sandbox: false, key: Date.now() } : { name: "world" });
            }}
          />
        );
        break;
      }
      case "journal":
        body = <Journal onBack={() => go({ name: "ship" })} />;
        break;
      case "workshop":
        body = <Workshop onBack={() => go({ name: "ship" })} />;
        break;
      case "sandbox":
        body = <SandboxDeck onBack={() => go({ name: "ship" })} onPlay={(m) => go({ name: "mission", id: m.id, sandbox: true, key: Date.now() })} />;
        break;
      case "parents":
        body = <Parents onBack={() => go(screen.back)} />;
        break;
    }

  return (
    <div className="viewport" onPointerDown={unlockAudio}>
      <div className="stage" style={{ width: W, height: H, transform: `translate(-50%, -50%) scale(${scale})` }}>
        {body}
      </div>
      <div className="rotate-hint">
        <div className="rotate-phone" />
        <p>Turn your device sideways to play!</p>
      </div>
    </div>
  );
}
