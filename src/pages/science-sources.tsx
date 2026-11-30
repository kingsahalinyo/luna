import React from "react";
import {Link} from "react-router-dom";
import {ArrowLeft,ExternalLink,BookOpen} from "lucide-react";
import s from "./help.module.css";

const refs=[
 {episode:"Episode 1 · The Moon",explain:"Moon phases and the far side",items:[
  {label:"NASA — Top Moon Questions",url:"https://science.nasa.gov/moon/top-moon-questions/"},
  {label:"NASA — Moon Phases",url:"https://science.nasa.gov/moon/moon-phases/"}
 ]},
 {episode:"Episode 2 · Exoplanets",explain:"Transits, starlight and light curves",items:[
  {label:"NASA — What's a Transit?",url:"https://science.nasa.gov/exoplanets/whats-a-transit/"},
  {label:"NASA — Exoplanet Watch",url:"https://science.nasa.gov/citizen-science/exoplanet-watch/background/"}
 ]},
 {episode:"Episode 3 · Constellations",explain:"Official constellations, star patterns and the Southern Cross",items:[
  {label:"International Astronomical Union — The Constellations",url:"https://www.iau.org/IAU/Astronomy-FAQs/Constellations.aspx"},
  {label:"IAU — The 88 Constellations",url:"https://iauarchive.eso.org/public/themes/constellations/"}
 ]},
 {episode:"Episode 4 · Stargazing",explain:"Light pollution, star colors and our moving sky",items:[
  {label:"NASA — Check Your Sky Quality with Orion",url:"https://science.nasa.gov/solar-system/skywatching/night-sky-network/check-your-sky-quality-with-orion/"},
  {label:"NASA — Stars in an Exoplanet World",url:"https://science.nasa.gov/exoplanets/stars/"},
  {label:"NASA — Eclipses FAQ: Earth Rotation",url:"https://science.nasa.gov/eclipses/faq/"}
 ]},
 {episode:"Episode 5 · Telescopes",explain:"Lenses, mirrors, focus and gathering light",items:[
  {label:"NASA — Telescopes 101",url:"https://science.nasa.gov/universe/telescopes-101/"},
  {label:"NASA Space Place — How Do Telescopes Work?",url:"https://spaceplace.nasa.gov/telescopes/en/"}
 ]}
];

export default function ScienceSources(){
 return <main className={s.page}><div className={s.container}>
  <Link to="/" className={s.back}><ArrowLeft size={17}/> Back to the Astro Clubhouse</Link>
  <div className={s.hero}><span className={s.emoji}>🔭</span><span className={s.kicker}>OUR SCIENCE READING LIST</span><h1>Explore the real astronomy</h1><p>Trusted public reference material behind the subjects we introduce. These are reading sources, not endorsements or proof that the whole game has been independently reviewed.</p></div>
  <section className={s.grid} aria-label="Astronomy references">
    {refs.map(group=><article className={s.card} key={group.episode}><BookOpen aria-hidden="true"/><h2>{group.episode}</h2><p>{group.explain}</p><ul style={{lineHeight:1.6,paddingLeft:20,marginBottom:0,marginTop:12}}>{group.items.map(item=><li key={item.url} style={{marginBottom:9}}><a href={item.url} target="_blank" rel="noopener noreferrer" style={{color:"#5031a1",fontWeight:750,textDecoration:"underline"}}>{item.label} <ExternalLink size={13} aria-hidden="true" style={{display:"inline"}}/></a></li>)}</ul></article>)}
  </section>
  <div className={s.actions}><Link to="/help">❔ Help and support</Link><Link to="/">🌟 Play the adventures</Link></div>
 </div></main>;
}