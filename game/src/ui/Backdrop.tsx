/** CSS starfield backdrop used behind menus and story scenes. */
const STARS = Array.from({ length: 70 }, (_, i) => ({
  x: (i * 137.5) % 100,
  y: (i * 61.8) % 100,
  s: 1 + (i % 3),
  d: (i % 7) * 0.6,
}));

export function SpaceBackdrop({ planet }: { planet?: "moon" | "earth" | "none" }) {
  return (
    <div className="backdrop" aria-hidden="true">
      {STARS.map((s, i) => (
        <i key={i} className="star" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${s.d}s` }} />
      ))}
      {planet !== "none" && <div className={`bd-planet ${planet ?? "moon"}`} />}
    </div>
  );
}
