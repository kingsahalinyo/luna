/** Small original picture icons for prediction cards and the map. */
import { litPath } from "../science/moonPhase";

export function MoonPic({ e, size = 60, red = false }: { e: number; size?: number; red?: boolean }) {
  const r = 26;
  return (
    <svg viewBox="-30 -30 60 60" width={size} height={size} aria-hidden="true">
      <circle r={r} fill="#3a3f66" />
      <path d={litPath(e, r)} fill={red ? "#c8553d" : "#f4f1e4"} />
      <circle cx={-8} cy={-7} r={4.5} fill="#000" opacity={0.08} />
      <circle cx={7} cy={8} r={3.5} fill="#000" opacity={0.08} />
      <circle r={r} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={1.5} />
    </svg>
  );
}

function Rover({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-14} y={-10} width={28} height={10} rx={4} fill="#f2f4ff" />
      <rect x={-10} y={-24} width={20} height={13} rx={5} fill="#f2f4ff" />
      <rect x={-7} y={-21} width={14} height={8} rx={3} fill="#1b1f4a" />
      <circle cx={-9} cy={2} r={4} fill="#2b2f55" />
      <circle cx={0} cy={2} r={4} fill="#2b2f55" />
      <circle cx={9} cy={2} r={4} fill="#2b2f55" />
    </g>
  );
}

export function PredictArt({ art }: { art: string }) {
  const box = (children: React.ReactNode) => (
    <svg viewBox="0 0 160 110" width="100%" height="100%" aria-hidden="true">
      <rect width="160" height="110" rx="14" fill="#0b1033" />
      {children}
    </svg>
  );
  switch (art) {
    case "shadow":
      return box(
        <>
          <circle cx={36} cy={55} r={20} fill="#2f7de1" />
          <path d="M36 35 L150 45 L150 65 L36 75z" fill="#000" opacity={0.6} />
          <circle cx={120} cy={55} r={14} fill="#f4f1e4" />
          <path d="M106 55 a14 14 0 0 0 28 0 z" fill="#3a3f66" opacity={0.9} />
        </>,
      );
    case "angle":
      return box(
        <>
          <circle cx={22} cy={55} r={16} fill="#ffd166" />
          {[35, 55, 75].map((y) => (
            <line key={y} x1={40} y1={y} x2={70} y2={y} stroke="#fff2c0" strokeWidth={3} opacity={0.6} />
          ))}
          <circle cx={100} cy={55} r={22} fill="#3a3f66" />
          <path d="M100 33 a22 22 0 0 0 0 44 z" fill="#f4f1e4" />
          <circle cx={145} cy={55} r={7} fill="#2f7de1" />
          <line x1={138} y1={55} x2={124} y2={55} stroke="#7ff7ff" strokeWidth={2} strokeDasharray="3 3" />
        </>,
      );
    case "clouds":
      return box(
        <>
          <circle cx={80} cy={50} r={26} fill="#f4f1e4" />
          <g fill="#cfd8ff">
            <circle cx={70} cy={66} r={16} />
            <circle cx={92} cy={62} r={20} />
            <circle cx={112} cy={70} r={14} />
            <rect x={60} y={66} width={62} height={18} rx={9} />
          </g>
        </>,
      );
    case "week":
    case "month":
    case "year": {
      const n = art === "week" ? 7 : art === "month" ? 30 : 365;
      const label = art === "week" ? "7 days" : art === "month" ? "about 30 days" : "365 days";
      const cells = art === "year" ? 48 : n;
      return box(
        <>
          {Array.from({ length: cells }).map((_, i) => (
            <rect key={i} x={14 + (i % 12) * 11} y={14 + Math.floor(i / 12) * 11} width={8} height={8} rx={2} fill={art === "year" ? "#9b7bff" : "#7ff7ff"} opacity={0.85} />
          ))}
          <text x={80} y={98} textAnchor="middle" fill="#ffe8a3" fontSize={16} fontWeight={700}>
            {label}
          </text>
        </>,
      );
    }
    case "dark":
      return box(
        <>
          <circle cx={80} cy={55} r={30} fill="#1a1c33" stroke="#555a8a" strokeWidth={2} />
          <text x={80} y={62} textAnchor="middle" fontSize={20} fill="#8890c8">
            ?
          </text>
        </>,
      );
    case "sunny":
      return box(
        <>
          <circle cx={30} cy={55} r={16} fill="#ffd166" />
          <circle cx={100} cy={55} r={30} fill="#3a3f66" />
          <path d="M100 25 a30 30 0 0 0 0 60 z" fill="#f4f1e4" />
          <Rover x={78} y={50} s={0.8} />
        </>,
      );
    case "higher":
    case "same":
    case "lower": {
      const h = art === "higher" ? 70 : art === "same" ? 30 : 12;
      return box(
        <>
          <rect x={0} y={92} width={160} height={18} fill="#9a978c" />
          <Rover x={40} y={88} s={0.9} />
          <Rover x={115} y={88 - h} s={0.9} />
          <line x1={40} y1={60} x2={40} y2={52} stroke="#2f7de1" strokeWidth={4} />
          <text x={40} y={22} textAnchor="middle" fill="#bfe6ff" fontSize={12}>
            Earth
          </text>
          <text x={115} y={22} textAnchor="middle" fill="#ffe8a3" fontSize={12}>
            Moon
          </text>
        </>,
      );
    }
    case "more":
      return box(
        <>
          <circle cx={60} cy={60} r={28} fill="#9a978c" />
          {[
            [110, 20],
            [130, 40],
            [100, 50],
            [140, 75],
            [115, 85],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={5} fill="#c9b9a6" />
          ))}
        </>,
      );
    case "air":
      return box(
        <>
          <circle cx={45} cy={55} r={30} fill="#2f7de1" />
          <circle cx={45} cy={55} r={38} fill="none" stroke="#9fd3ff" strokeWidth={5} opacity={0.6} />
          <circle cx={120} cy={55} r={24} fill="#9a978c" />
          <circle cx={112} cy={48} r={5} fill="#6f6c62" />
          <circle cx={128} cy={63} r={4} fill="#6f6c62" />
          <circle cx={122} cy={44} r={3} fill="#6f6c62" />
        </>,
      );
    case "soft":
      return box(
        <>
          <path d="M40 80 L120 80 L120 40 z" fill="#ffd166" />
          <circle cx={100} cy={65} r={5} fill="#e0a92e" />
          <circle cx={112} cy={55} r={4} fill="#e0a92e" />
        </>,
      );
    default:
      return box(null);
  }
}

export function MissionIcon({ icon, size = 54 }: { icon: string; size?: number }) {
  const s = { width: size, height: size };
  switch (icon) {
    case "phases":
      return (
        <svg viewBox="0 0 60 60" {...s} aria-hidden="true">
          <g transform="translate(16 30)">
            <circle r={11} fill="#3a3f66" />
            <path d={litPath(60, 11)} fill="#f4f1e4" />
          </g>
          <g transform="translate(44 30)">
            <circle r={11} fill="#f4f1e4" />
          </g>
        </svg>
      );
    case "camera":
      return (
        <svg viewBox="0 0 60 60" {...s} aria-hidden="true">
          <rect x={8} y={18} width={44} height={30} rx={6} fill="#ff6b8b" />
          <rect x={20} y={12} width={16} height={8} rx={3} fill="#ff6b8b" />
          <circle cx={30} cy={33} r={10} fill="#1b1f4a" />
          <circle cx={30} cy={33} r={5} fill="#f4f1e4" />
        </svg>
      );
    case "calendar":
      return (
        <svg viewBox="0 0 60 60" {...s} aria-hidden="true">
          <rect x={10} y={12} width={40} height={38} rx={6} fill="#f2f4ff" />
          <rect x={10} y={12} width={40} height={10} rx={4} fill="#9b7bff" />
          <text x={30} y={44} textAnchor="middle" fontSize={16} fontWeight={800} fill="#1b1f4a">
            29
          </text>
        </svg>
      );
    case "face":
      return (
        <svg viewBox="0 0 60 60" {...s} aria-hidden="true">
          <circle cx={30} cy={30} r={20} fill="#f4f1e4" />
          <circle cx={23} cy={26} r={3} fill="#6f6c62" />
          <circle cx={37} cy={26} r={3} fill="#6f6c62" />
          <path d="M22 36 q8 7 16 0" stroke="#6f6c62" strokeWidth={3} fill="none" strokeLinecap="round" />
          <path d="M48 12 a26 26 0 0 1 4 30" stroke="#7ff7ff" strokeWidth={3} fill="none" />
        </svg>
      );
    case "jump":
      return (
        <svg viewBox="0 0 60 60" {...s} aria-hidden="true">
          <rect x={4} y={50} width={52} height={6} fill="#9a978c" />
          <Rover x={30} y={30} s={1} />
          <path d="M18 46 q12 -10 24 0" stroke="#ffd166" strokeWidth={3} fill="none" strokeDasharray="3 3" />
        </svg>
      );
    case "crater":
      return (
        <svg viewBox="0 0 60 60" {...s} aria-hidden="true">
          <circle cx={30} cy={32} r={22} fill="#a8a598" />
          <ellipse cx={26} cy={30} rx={9} ry={6} fill="#6f6c62" />
          <ellipse cx={39} cy={40} rx={5} ry={3.5} fill="#6f6c62" />
          <circle cx={48} cy={10} r={4} fill="#c9b9a6" />
          <line x1={56} y1={2} x2={50} y2={8} stroke="#ffd166" strokeWidth={2} />
        </svg>
      );
    default:
      return null;
  }
}
