import React from "react";
import {Link} from "react-router-dom";
import {ArrowLeft,BookOpen,HelpCircle,Volume2,Wifi,RefreshCcw,ShieldCheck} from "lucide-react";
import s from "./help.module.css";

export default function HelpPage(){
 return <main className={s.page}>
  <div className={s.container}>
   <Link to="/" className={s.back}><ArrowLeft size={17}/> Back to the Astro Clubhouse</Link>
   <div className={s.hero}><span className={s.emoji} aria-hidden="true">🚀</span><span className={s.kicker}>PARENTS, TEACHERS & EXPLORERS</span><h1>Mission support center</h1><p>Quick answers to help every space detective enjoy Luna & Nova.</p></div>
   <section className={s.grid} aria-label="Common questions">
    <article className={s.card}><BookOpen aria-hidden="true"/><h2>Where should we start?</h2><p>Visit the clubhouse and choose any of the five episodes. The lessons explore the Moon, exoplanets, constellations, stargazing and telescopes. Each has five interactive challenges.</p></article>
    <article className={s.card}><RefreshCcw aria-hidden="true"/><h2>Where did my stars go?</h2><p>Stars are saved on the device and browser used to play. Switching devices, clearing browser data, or using private browsing can remove that progress. You do not need an account.</p></article>
    <article className={s.card}><Volume2 aria-hidden="true"/><h2>How do I turn on sound?</h2><p>Select Sound in the lower corner to switch on the optional background tune or turn game effects on and off. Music starts off by default. The character dialogue is written on screen; robotic character read-aloud is no longer part of this version.</p></article>
    <article className={s.card}><Wifi aria-hidden="true"/><h2>Can I play without internet?</h2><p>The current website requires an internet connection for reliable access to its pages and artwork. An offline-capable native app is a future goal, not a feature we're promising yet.</p></article>
    <article className={s.card}><HelpCircle aria-hidden="true"/><h2>What if I get stuck?</h2><p>Try the hint button in the activity. If a page becomes unresponsive, return to the clubhouse and open the episode again. Stars you've saved should normally remain on this device.</p></article>
    <article className={s.card}><ShieldCheck aria-hidden="true"/><h2>Is it science class?</h2><p>These are simplified educational simulations, not scientific instruments. An adult or educator can help check understanding. Our scientific review and classroom pilot are still in progress.</p></article>
   </section>
   <div className={s.actions}><Link to="/">🌟 Explore the five episodes</Link><Link to="/activity-pack">🖍️ Printable activities</Link><Link to="/privacy">🛡️ Privacy information</Link></div>
  </div>
 </main>;
}