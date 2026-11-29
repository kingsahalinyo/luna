import React from "react";
import {Link} from "react-router-dom";
import {ArrowLeft,ShieldCheck} from "lucide-react";
import s from "./help.module.css";

export default function PrivacyPage(){
 return <main className={s.page}><div className={s.container}>
  <Link className={s.back} to="/"><ArrowLeft size={17}/> Back to the Astro Clubhouse</Link>
  <div className={s.hero}><span className={s.emoji}>🛡️</span><span className={s.kicker}>INFORMATION FOR PARENTS & EDUCATORS</span><h1>Privacy and children's safety</h1><p>How the current Luna & Nova website handles progress and what still needs review before a mobile release.</p></div>
  <section className={s.grid} aria-label="Privacy details">
   <article className={s.card}><ShieldCheck aria-hidden="true"/><h2>Playing without an account</h2><p>The five current games do not ask children to register, enter their name or email, or send messages to other players.</p></article>
   <article className={s.card}><ShieldCheck aria-hidden="true"/><h2>Where stars are saved</h2><p>Episode progress and stars are saved in the browser's local storage on the device. This is not a cloud backup. Clearing browser data, switching browser or changing devices may remove progress.</p></article>
   <article className={s.card}><ShieldCheck aria-hidden="true"/><h2>Hosting and technical information</h2><p>The website is hosted using Floot. The published site may process technical requests and visitor analytics, such as page visits and a temporary session identifier. Those platform practices must be reviewed by the project owner before release as a children's mobile app.</p></article>
   <article className={s.card}><ShieldCheck aria-hidden="true"/><h2>External services and audio</h2><p>The game has no child-facing AI chat or automatic voice narration. The optional instrumental sounds are synthesized by your browser, not streamed from an external music or AI provider. Saved audio preferences remain in local browser storage. Future videos or character voice services would require separate privacy, licensing and child-safety review.</p></article>
   <article className={s.card}><ShieldCheck aria-hidden="true"/><h2>Science and outdoor safety</h2><p>The games are simplified learning activities. Outdoor stargazing should take place with a trusted adult in a safe location. Never look directly at the Sun through binoculars or a telescope without professionally appropriate solar observing equipment and supervision.</p></article>
   <article className={s.card}><ShieldCheck aria-hidden="true"/><h2>Project review status</h2><p>This page explains known behavior of the educational prototype. It is not a complete legal privacy policy or certification of child-privacy compliance. A responsible adult project owner must complete the required review and provide appropriate contact information before an official children's app release.</p></article>
  </section>
  <div className={s.actions}><Link to="/help">❔ Help and support</Link><Link to="/">🌟 Return to the game</Link></div>
 </div></main>;
}