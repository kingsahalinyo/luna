import { useEffect, useRef } from "react";
import Phaser from "phaser";
import { Bridge, type SceneOptions } from "./bridge";
import { H, W } from "./draw";
import { OrbitScene } from "./scenes/OrbitScene";
import { CatcherScene } from "./scenes/CatcherScene";
import { MonthScene } from "./scenes/MonthScene";
import { SameFaceScene } from "./scenes/SameFaceScene";
import { HopScene } from "./scenes/HopScene";
import { CraterScene } from "./scenes/CraterScene";

const SCENES: Record<string, new () => Phaser.Scene> = {
  orbit: OrbitScene,
  catcher: CatcherScene,
  month: MonthScene,
  sameface: SameFaceScene,
  hop: HopScene,
  craters: CraterScene,
};

/** Mounts one Phaser game running a single mission scene, and hands the bridge back to React. */
export function PhaserHost({ scene, options, onBridge, runKey }: { scene: string; options: SceneOptions; onBridge: (b: Bridge) => void; runKey: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const bridge = new Bridge(options);
    onBridge(bridge);
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: ref.current,
      width: W,
      height: H,
      backgroundColor: "#0b1033",
      scale: { mode: Phaser.Scale.NONE },
      render: { antialias: true },
      banner: false,
      audio: { noAudio: true },
      input: { activePointers: 2 },
      callbacks: {
        preBoot: (g) => {
          g.registry.set("bridge", bridge);
        },
        postBoot: (g) => {
          g.scene.add(scene, SCENES[scene], true);
        },
      },
    });
    // Handle for automated play-tests (read-only use).
    (window as unknown as { __lnGame?: Phaser.Game }).__lnGame = game;
    const onResize = () => game.scale.refresh();
    window.addEventListener("resize", onResize);
    const t = window.setTimeout(onResize, 50);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(t);
      game.destroy(true);
    };
    // runKey forces a fresh game when the child replays the mission
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, runKey]);
  return <div className="phaser-host" ref={ref} />;
}
