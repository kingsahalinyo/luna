import React from "react";
import {Link} from "react-router-dom";
import {ArrowLeft,BookOpen,Compass,ShieldCheck,GraduationCap} from "lucide-react";
import s from "./help.module.css";

export default function AboutProject(){
 return <main className={s.page}><div className={s.container}>
  <Link to="/" className={s.back}><ArrowLeft size={17}/> Back to the Astro Clubhouse</Link>
  <div className={s.hero}><span className={s.emoji}>⭐</span><span className={s.kicker}>ABOUT LUNA & NOVA</span><h1>Big questions. Little explorers.</h1><p>An independent, story-driven astronomy learning project created to make the universe easier to explore for children.</p></div>
  <section className={s.grid}>
   <article className={s.card}><Compass aria-hidden="true"/><h2>Our mission</h2><p>Help children ages 7–11 encounter astronomy through friendly characters, science puzzles, simplified simulations and curious questions—not memorization alone.</p></article>
   <article className={s.card}><BookOpen aria-hidden="true"/><h2>What's inside?</h2><p>Five playable adventures cover the Moon, possible exoplanet transits, constellations, stargazing and telescopes. Each has five challenges and a collectible award. A printable activity pack supports learning away from the screen.</p></article>
   <article className={s.card}><GraduationCap aria-hidden="true"/><h2>Who created the project?</h2><p>Luna & Nova is independently developed by its educational project creator. Public creator identity and official contact details will be added only when approved for publication. This prototype is not owned or endorsed by NASA, the IAU or SAAO.</p></article>
   <article className={s.card}><ShieldCheck aria-hidden="true"/><h2>Review and collaboration</h2><p>The project is in prototype review. We're seeking feedback from astronomy professionals, teachers and supervised child testers. Simplified scenes are learning models, not research-grade simulations. No institutional review or partnership is claimed.</p></article>
  </section>
  <div className={s.actions}><Link to="/pilot-feedback">📝 First-time visitor feedback</Link><Link to="/science-sources">🔭 Explore science sources</Link><Link to="/help">❔ Help and support</Link><Link to="/privacy">🛡️ Privacy information</Link></div>
 </div></main>;
}