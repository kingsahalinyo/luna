/**
 * Luna and Nova as code-drawn vector characters.
 * Original designs: Luna is a young astronomer in a lilac suit with a crescent badge;
 * Nova is her small six-wheeled rover with a screen face.
 * Mouths flip between shapes while a line is spoken (simple "limited animation" lip flap).
 */
import { useEffect, useState } from "react";
import { PAINTS } from "../data/cosmetics";

export type Mood = "happy" | "wow" | "think" | "oops" | "cheer" | "calm";

const MOUTHS = ["rest", "a", "e", "o", "a", "rest", "e"] as const;
type Mouth = (typeof MOUTHS)[number];

function useMouth(talking: boolean): Mouth {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!talking) {
      setI(0);
      return;
    }
    const t = window.setInterval(() => setI((n) => (n + 1 + Math.floor(Math.random() * 2)) % MOUTHS.length), 110);
    return () => window.clearInterval(t);
  }, [talking]);
  return talking ? MOUTHS[i] : "rest";
}

export const SUITS: Record<string, { main: string; dark: string; label: string }> = {
  lilac: { main: "#9b7bff", dark: "#6a4fd6", label: "Lilac" },
  coral: { main: "#ff7a6b", dark: "#d4523f", label: "Coral" },
  teal: { main: "#2ec4b6", dark: "#1a8f85", label: "Teal" },
  sun: { main: "#ffbe3d", dark: "#d99211", label: "Sunny" },
};

export function Luna({
  mood = "happy",
  talking = false,
  size = 220,
  suit = "lilac",
  flip = false,
}: {
  mood?: Mood;
  talking?: boolean;
  size?: number;
  suit?: string;
  flip?: boolean;
}) {
  const mouth = useMouth(talking);
  const s = SUITS[suit] ?? SUITS.lilac;
  const brow = mood === "think" ? "M62 70 q10 -8 20 -2 M108 66 q10 -4 20 4" : mood === "oops" ? "M62 66 q10 4 20 0 M108 66 q10 -4 20 0" : "M62 66 q10 -6 20 0 M108 66 q10 -6 20 0";
  const eyesWide = mood === "wow";
  const happyEyes = mood === "cheer";
  return (
    <svg
      className={`char luna mood-${mood} ${talking ? "talking" : ""}`}
      viewBox="0 0 190 260"
      width={size}
      height={(size * 260) / 190}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
    >
      <g className="char-body">
        {/* backpack */}
        <rect x="36" y="140" width="118" height="70" rx="22" fill="#d9dcf5" />
        {/* legs */}
        <rect x="64" y="200" width="24" height="44" rx="10" fill={s.main} />
        <rect x="102" y="200" width="24" height="44" rx="10" fill={s.main} />
        <ellipse cx="74" cy="246" rx="20" ry="11" fill="#2b2f55" />
        <ellipse cx="116" cy="246" rx="20" ry="11" fill="#2b2f55" />
        {/* torso */}
        <rect x="52" y="134" width="86" height="84" rx="30" fill={s.main} />
        <rect x="58" y="196" width="74" height="10" rx="5" fill={s.dark} />
        {/* crescent badge */}
        <circle cx="95" cy="168" r="14" fill="#fff6d6" />
        <circle cx="101" cy="164" r="12" fill={s.main} />
        {/* arms */}
        <g className={mood === "cheer" ? "arm-wave" : "arm-rest"} style={{ transformOrigin: "136px 148px" }}>
          <rect x="130" y="142" width="22" height="54" rx="11" fill={s.main} transform={mood === "cheer" ? "rotate(-140 140 150)" : "rotate(-12 140 150)"} />
          <circle cx={mood === "cheer" ? 158 : 150} cy={mood === "cheer" ? 112 : 196} r="11" fill="#f3f3ff" />
        </g>
        <g style={{ transformOrigin: "56px 148px" }}>
          <rect x="38" y="142" width="22" height="54" rx="11" fill={s.main} transform={mood === "think" ? "rotate(150 50 150)" : "rotate(12 50 150)"} />
          <circle cx={mood === "think" ? 62 : 40} cy={mood === "think" ? 110 : 196} r="11" fill="#f3f3ff" />
        </g>
        {/* head */}
        <g className="char-head">
          {/* hair puffs */}
          <circle cx="44" cy="52" r="24" fill="#3b2418" />
          <circle cx="146" cy="52" r="24" fill="#3b2418" />
          <circle cx="95" cy="86" r="56" fill="#a86b48" />
          <path d="M40 80 q8 -52 55 -52 q47 0 55 52 q-20 -26 -55 -28 q-35 2 -55 28z" fill="#3b2418" />
          {/* eyes */}
          <g className="eyes">
            {happyEyes ? (
              <path d="M62 90 q10 -12 20 0 M108 90 q10 -12 20 0" stroke="#1c1433" strokeWidth="5" fill="none" strokeLinecap="round" />
            ) : (
              <>
                <ellipse cx="72" cy="90" rx={eyesWide ? 12 : 10} ry={eyesWide ? 14 : 12} fill="#fff" />
                <ellipse cx="118" cy="90" rx={eyesWide ? 12 : 10} ry={eyesWide ? 14 : 12} fill="#fff" />
                <circle cx={mood === "think" ? 76 : 73} cy={mood === "think" ? 86 : 92} r="6.5" fill="#1c1433" />
                <circle cx={mood === "think" ? 122 : 119} cy={mood === "think" ? 86 : 92} r="6.5" fill="#1c1433" />
                <circle cx="75" cy="89" r="2" fill="#fff" />
                <circle cx="121" cy="89" r="2" fill="#fff" />
              </>
            )}
          </g>
          <path d={brow} stroke="#2a180f" strokeWidth="4" fill="none" strokeLinecap="round" />
          <ellipse cx="60" cy="108" rx="9" ry="6" fill="#ff8d8d" opacity="0.5" />
          <ellipse cx="130" cy="108" rx="9" ry="6" fill="#ff8d8d" opacity="0.5" />
          <LunaMouth mouth={mouth} mood={mood} />
        </g>
        {/* helmet glass */}
        <circle cx="95" cy="84" r="74" fill="#bfe6ff" opacity="0.16" stroke="#e9f6ff" strokeWidth="5" />
        <path d="M42 50 q18 -30 50 -36" stroke="#fff" strokeWidth="6" fill="none" opacity="0.6" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function LunaMouth({ mouth, mood }: { mouth: Mouth; mood: Mood }) {
  if (mouth === "a") return <ellipse cx="95" cy="118" rx="12" ry="10" fill="#5a1f2b" />;
  if (mouth === "o") return <ellipse cx="95" cy="118" rx="8" ry="9" fill="#5a1f2b" />;
  if (mouth === "e") return <rect x="83" y="113" width="24" height="9" rx="4.5" fill="#5a1f2b" />;
  if (mood === "wow") return <ellipse cx="95" cy="118" rx="8" ry="10" fill="#5a1f2b" />;
  if (mood === "oops") return <path d="M82 120 q6 -6 13 0 q7 6 13 0" stroke="#5a1f2b" strokeWidth="4" fill="none" strokeLinecap="round" />;
  if (mood === "think") return <path d="M86 118 h18" stroke="#5a1f2b" strokeWidth="4" strokeLinecap="round" />;
  return <path d="M80 112 q15 16 30 0" stroke="#5a1f2b" strokeWidth="4.5" fill={mood === "cheer" ? "#5a1f2b" : "none"} strokeLinecap="round" />;
}

export function Nova({
  mood = "happy",
  talking = false,
  size = 170,
  paint = "classic",
  topper = "none",
  flip = false,
}: {
  mood?: Mood;
  talking?: boolean;
  size?: number;
  paint?: string;
  topper?: string;
  flip?: boolean;
}) {
  const mouth = useMouth(talking);
  const p = PAINTS[paint] ?? PAINTS.classic;
  const eye = (cx: number) => {
    if (mood === "cheer" || mood === "happy") return <path d={`M${cx - 10} 72 q10 -14 20 0`} stroke="#7ff7ff" strokeWidth="6" fill="none" strokeLinecap="round" />;
    if (mood === "wow") return <circle cx={cx} cy={68} r="11" fill="#7ff7ff" />;
    if (mood === "oops") return <path d={cx < 100 ? `M${cx - 9} 60 l16 8 l-16 8` : `M${cx + 9} 60 l-16 8 l16 8`} stroke="#7ff7ff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    if (mood === "think") return <rect x={cx - 10} y={64} width="20" height="7" rx="3.5" fill="#7ff7ff" />;
    return <rect x={cx - 6} y={58} width="12" height="20" rx="6" fill="#7ff7ff" />;
  };
  const mouthW = mouth === "rest" ? 18 : mouth === "e" ? 30 : 22;
  const mouthH = mouth === "rest" ? 4 : mouth === "o" ? 12 : 8;
  return (
    <svg
      className={`char nova mood-${mood} ${talking ? "talking" : ""}`}
      viewBox="0 0 200 200"
      width={size}
      height={size}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
    >
      <g className="char-body">
        {/* wheels */}
        {[52, 100, 148].map((x) => (
          <g key={x} className="wheel">
            <circle cx={x} cy="176" r="18" fill="#2b2f55" />
            <circle cx={x} cy="176" r="7" fill="#8890c8" />
          </g>
        ))}
        <rect x="30" y="148" width="140" height="14" rx="7" fill="#5b628f" />
        {/* body */}
        <rect x="36" y="110" width="128" height="50" rx="18" fill={p.body} stroke={p.dark} strokeWidth="4" />
        <rect x="52" y="122" width="34" height="22" rx="6" fill="#3a3f78" />
        <rect x="56" y="126" width="26" height="6" rx="3" fill="#ffd166" />
        <circle cx="140" cy="134" r="9" fill="#ff6b8b" />
        {/* neck */}
        <rect x="92" y="96" width="16" height="20" rx="6" fill={p.dark} />
        {/* head */}
        <g className="char-head">
          <rect x="44" y="30" width="112" height="72" rx="30" fill={p.body} stroke={p.dark} strokeWidth="4" />
          <rect x="56" y="40" width="88" height="52" rx="22" fill="#1b1f4a" />
          <g className="eyes">
            {eye(80)}
            {eye(120)}
          </g>
          <rect x={100 - mouthW / 2} y={82 - mouthH / 2} width={mouthW} height={mouthH} rx={mouthH / 2} fill="#7ff7ff" opacity={0.9} />
          {/* antenna */}
          <line x1="128" y1="32" x2="140" y2="8" stroke={p.dark} strokeWidth="4" strokeLinecap="round" />
          {topper === "star" ? (
            <path d="M140 -4 l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1z" fill="#ffd166" className="antenna-light" />
          ) : topper === "ring" ? (
            <g className="antenna-light">
              <circle cx="140" cy="6" r="8" fill="#ffb86b" />
              <ellipse cx="140" cy="6" rx="15" ry="4" fill="none" stroke="#ffe0b0" strokeWidth="2.5" />
            </g>
          ) : topper === "flower" ? (
            <g className="antenna-light">
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx={140 + 7 * Math.cos((a * Math.PI) / 180)} cy={6 + 7 * Math.sin((a * Math.PI) / 180)} r="5" fill="#ff8fc7" />
              ))}
              <circle cx="140" cy="6" r="4" fill="#ffd166" />
            </g>
          ) : (
            <circle cx="140" cy="6" r="7" fill="#ff6b8b" className="antenna-light" />
          )}
        </g>
      </g>
    </svg>
  );
}
