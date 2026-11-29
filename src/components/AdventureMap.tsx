import React from "react";
import {Link} from "react-router-dom";
import {ArrowRight,Compass,Star,Trophy} from "lucide-react";
import {Button} from "./Button";
import s from "./AdventureMap.module.css";

type Props={onMoonStart:()=>void;stars:[number,number,number,number,number]};

const episodes=[
 {number:1,title:"Where Did Nova Go?",topic:"The Moon",emoji:"🌙",description:"Discover Moon phases, the far side, and how a space relay works.",image:"/_cdn/static/a5121d7b-7099-4c80-8ecf-31bbeeeed321.webp",url:"/"},
 {number:2,title:"The Invisible Planet",topic:"Exoplanets",emoji:"🪐",description:"Spot starlight dips and investigate a possible planet around another star.",image:"/_cdn/static/195cc5e0-9340-41e3-ab15-b5fc5c703b35.webp",url:"/episode-2"},
 {number:3,title:"The Lost Star Map",topic:"Constellations",emoji:"✨",description:"Find Orion's Belt and the Southern Cross while exploring star patterns.",image:"/_cdn/static/eed95172-2c75-49d8-8e6f-513e5b88d55f.webp",url:"/episode-3"},
 {number:4,title:"Night Sky Treasure Hunt",topic:"Stargazing",emoji:"🌌",description:"Explore light pollution, star colors and the changing night sky.",image:"/_cdn/static/137487ed-9799-4f1f-82bb-5cb630745bdc.webp",url:"/episode-4"},
 {number:5,title:"The Great Telescope Lab",topic:"Telescopes",emoji:"🔭",description:"Build a telescope, focus the Moon and experiment with light.",image:"/_cdn/static/bcfba3a7-a692-4111-82af-ccb5066518ab.webp",url:"/episode-5"},
] as const;

export function AdventureMap({onMoonStart,stars}:Props){
 const earned=stars.reduce((sum,v)=>sum+v,0);
 return <section id="adventure-map" className={s.map} aria-labelledby="adventure-map-title">
   <div className={s.heading}>
     <div className={s.eyebrow}><Compass size={16} aria-hidden="true"/> YOUR SPACE ADVENTURE MAP</div>
     <h2 id="adventure-map-title">Choose your next <em>cosmic mission!</em></h2>
     <p>Five adventures. Five different space mysteries. Pick one to begin, or continue where you left off!</p>
     <div className={s.score} aria-label={earned+" out of 25 stars earned"}><Star size={17} fill="currentColor" aria-hidden="true"/><strong>{earned} / 25</strong> stars collected on this device</div>
   </div>
   <div className={s.cards}>
     {episodes.map((ep,i)=>{
      const count=stars[i];const done=count===5;
      return <article className={s.card} key={ep.number} aria-label={"Episode "+ep.number+", "+ep.topic}>
       <div className={s.picture}><img loading="lazy" src={ep.image} alt={ep.title+" illustrated astronomy adventure"}/><span className={s.number}>EPISODE {String(ep.number).padStart(2,"0")}</span></div>
       <div className={s.content}>
         <span className={s.topic}>{ep.emoji} {ep.topic}</span>
         <h3>{ep.title}</h3>
         <p>{ep.description}</p>
         <div className={s.stars} aria-label={count+" of five stars earned"}><span aria-hidden="true">{"★".repeat(count)}{"☆".repeat(5-count)}</span><small>{done?"Mission complete!":count?count+" / 5 stars saved":"5 fun challenges"}</small></div>
         {ep.number===1
         ?<Button className={s.play} onClick={onMoonStart}>{done?"See your Moon award":count?"Continue Moon mission":"Play Moon mission"}<ArrowRight size={17} aria-hidden="true"/></Button>
         :<Link className={s.play} to={ep.url}>{done?"See your award":count?"Continue mission":"Play this mission"} <ArrowRight size={17} aria-hidden="true"/></Link>}
       </div>
      </article>
     })}
   </div>
   <div className={s.challenge}>
     <div className={s.challengeIcon}><Trophy size={29} aria-hidden="true"/></div>
     <div><span>THE BONUS FINAL ADVENTURE</span><h3>Ultimate Cosmic Challenge</h3><p>Ten fresh questions mixing ideas from all five missions. No timer, no grades—just more discoveries!</p></div>
     <Link to="/final-challenge">Explore the final quiz <ArrowRight size={18} aria-hidden="true"/></Link>
   </div>
   <p className={s.below}>🏅 Each episode has its own printable certificate. Choose any order—every mission has something new to teach you.</p>
 </section>;
}