import {AwardPdfButton} from "../components/AwardPdfButton";
import {SahyamAwardPreview} from "../components/SahyamAwardPreview";
const CERTIFICATE={"title":"Exoplanet Detective","episode":"The Invisible Planet Mystery","achievement":"Five science challenges completed","stars":"5 / 5 stars","filename":"Sahyam-Exoplanet-Detective"};
import React,{useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {Button} from "../components/Button";
import {ExoplanetComicScene,StarCelebration} from "../components/SpaceStoryScenes";
import {ArrowLeft,ArrowRight,BookOpen,Check,Lightbulb,Printer,RotateCcw,Rocket,Sparkles,Star,Volume2,VolumeX,Play} from "lucide-react";
import s from "./episode-2.module.css";
import {playGameSound,playGameEffect} from "../helpers/gameAudio";
import {StarLightLab,TransitLab,CurveMatchLab,RepeatLab,DiscoveryReportLab} from "../components/ExoplanetLabs";

const ART={
 luna:"/_cdn/static/66eb3b3a-87be-436a-98bd-e087713b59a1.webp",
 nova:"/_cdn/static/56f312d5-e236-4f70-af15-0d82e072097e.webp",
 orbit:"/_cdn/static/5a8f615c-691a-4458-8d90-d06854c02b99.webp",
 cosmo:"/_cdn/static/687549f2-b1a6-4b30-9266-2600e76fe99d.webp",
 cover:"/_cdn/static/195cc5e0-9340-41e3-ab15-b5fc5c703b35.webp",
 room:"/_cdn/static/85e81b40-dc3c-458c-b0e4-bd09363737e8.webp"
} as const;
type Character="luna"|"nova"|"orbit"|"cosmo";
type View="intro"|"play"|"done";
const STAGES=[
 {short:"STAR",title:"A star is blinking!",caption:"Find the light",voice:"luna" as Character,line:"Our telescope found a faraway star with a planet. Which one makes its own light?",challenge:"Drag the planet around its star, then decide who makes the light.",hint:"A star makes its own light. A planet mostly reflects light.",fact:"Stars make their own light. Planets shine mostly by reflecting starlight.",award:"Star Spotter"},
 {short:"TRANSIT",title:"A tiny space shadow",caption:"Make a planet transit",voice:"orbit" as Character,line:"What if a planet passed in front of our star? Slide it across and watch the starlight!",challenge:"Slide the planet across its star and record the dip, then test a bigger planet.",hint:"Try sliding the planet toward the middle of the glowing star.",fact:"A planet passing in front of its star from our viewpoint can block a little starlight. That is called a transit.",award:"Transit Tracker"},
 {short:"LIGHT",title:"Read the light clues",caption:"Discover a light curve",voice:"nova" as Character,line:"Beep-beep! The telescope recorded real dips. Can we work out how big the hidden planet is?",challenge:"Fit your model planet to the telescope data to measure the hidden planet.",hint:"Look for a line going down and then back up.",fact:"A light curve shows brightness over time. Transits can make small dips in a star's light curve.",award:"Light-Curve Wizard"},
 {short:"REPEAT",title:"Did it happen again?",caption:"Spot a repeating pattern",voice:"cosmo" as Character,line:"A single dip does not prove a planet is there. Let's check whether it happens again, and when.",challenge:"Mark the dips, then predict the night of the next one.",hint:"Look for dips spaced by equal amounts of time.",fact:"Repeating dips can suggest an orbiting planet, but astronomers must also check other causes.",award:"Orbit Investigator"},
 {short:"REPORT",title:"The big discovery!",caption:"Write a discovery report",voice:"luna" as Character,line:"We found clues to a possible invisible planet! Let's write a careful report for Space Headquarters.",challenge:"Write a careful discovery report backed by your own measurements.",hint:"Start with the planet, then what it crossed, then what happened to the starlight.",fact:"An exoplanet is a planet beyond our solar system. Transit signals are clues to exoplanets, not proof by themselves.",award:"Exoplanet Detective"}
] as const;
const STICKERS=["🌟","🪐","📉","🔭","🏆"];
function Avatar({who,large=false,celebrate=false}:{who:Character;large?:boolean;celebrate?:boolean}){return <span className={[s.avatar,large?s.largeAvatar:"",celebrate?s.cheerAvatar:""].join(" ")}><img src={ART[who]} alt={who+" cartoon friend"}/></span>}
function Chat({who,line,celebrate=false}:{who:Character;line:string;celebrate?:boolean}){return <div className={s.chat}><Avatar who={who} celebrate={celebrate}/><div className={s.bubble}><strong>{who==="cosmo"?"Captain Cosmo":who==="luna"?"Luna":who==="nova"?"Nova":"Orbit"} says...</strong><p>{line}</p></div></div>}
export default function EpisodeTwo(){
 const [view,setView]=useState<View>("intro"),[stage,setStage]=useState(0),[completed,setCompleted]=useState<number[]>([]);
 const [message,setMessage]=useState(""),[hint,setHint]=useState(false);
 const [position,setPosition]=useState(5),[observed,setObserved]=useState(false),[words,setWords]=useState<string[]>([]);
 const [ready,setReady]=useState(false),[resetDialog,setResetDialog]=useState(false);
 const [comicOpen,setComicOpen]=useState(false),[seenScenes,setSeenScenes]=useState<number[]>([]);
 useEffect(()=>{try{const j=JSON.parse(localStorage.getItem("luna-nova-episode-two")||"null");if(j&&Array.isArray(j.completed)){const valid=j.completed.filter((v:unknown)=>typeof v==="number"&&v>=0&&v<5);setCompleted(valid);setStage(Math.min(4,Math.max(0,Number(j.stage)||0)));if(valid.length===5&&j.done)setView("done")}}catch{}setReady(true)},[]);
 useEffect(()=>{if(ready)try{localStorage.setItem("luna-nova-episode-two",JSON.stringify({completed,stage,done:view==="done"}))}catch{}},[completed,stage,view,ready]);
 const finished=completed.includes(stage),cur=STAGES[stage],resume=STAGES.findIndex((_,i)=>!completed.includes(i));
 const talk=finished?"Hooray, you solved it! "+cur.fact:message||cur.line;
 function choose(ok:boolean,wrong?:string){if(finished)return;if(ok){setCompleted(c=>c.includes(stage)?c:[...c,stage].sort());setMessage("🌟 STAR UNLOCKED! "+cur.fact);playGameSound(true)}else{setMessage(wrong||"Keep exploring! Try another clue.");playGameSound(false)}}
 function go(i:number){setStage(i);setView("play");setPosition(5);setObserved(false);setWords([]);setHint(false);setMessage("");setComicOpen(!seenScenes.includes(i)&&!completed.includes(i));window.scrollTo({top:0,behavior:"smooth"})}
 function next(){if(stage===4){playGameEffect("applause");setView("done");window.scrollTo({top:0,behavior:"smooth"})}else go(stage+1)}
 function reset(){setView("intro");setStage(0);setCompleted([]);setMessage("");setWords([]);setObserved(false);setResetDialog(false);setComicOpen(false);setSeenScenes([]);try{localStorage.removeItem("luna-nova-episode-two")}catch{}}
 return <div className={s.app}><header className={s.header}><nav className={s.nav}>
  <Button asChild variant="ghost" className={s.brand}><Link to="/"><span>⭐</span><div>Luna <em>&</em> Nova<small>SPACE ADVENTURES</small></div></Link></Button>
  <span className={s.headTag}>EPISODE 02 · EXOPLANET MYSTERY</span>
  
 </nav></header>
 <main className={s.main}>
  {view==="intro"&&<>
   <div className={s.back}><Button variant="ghost" asChild><Link to="/"><ArrowLeft size={17}/> All adventures</Link></Button><span>🌌 A NEW MYSTERY AWAITS</span></div>
   <section className={s.hero}><div className={s.heroArt} style={{backgroundImage:"url("+ART.cover+")"}}/><div className={s.heroTint}/>
    <div className={s.heroWords}><span className={s.label}>✨ EPISODE 02 · NEW ADVENTURE</span><h1>The <em>Invisible</em><br/>Planet Mystery!</h1>
    <p>Something is making a faraway star blink. Can you help Luna, Nova and Orbit find a planet that nobody can see?</p>
    <Button size="lg" className={s.go} onClick={()=>completed.length===5?setView("done"):go(resume<0?0:resume)}><Rocket size={20}/>{completed.length?"Continue exploring!":"Let's solve it!"}<ArrowRight size={20}/></Button>
    <div className={s.heroChips}><span>🪐 5 mini-games</span><span>⭐ 5 new stars</span><span>👧 Ages 7–11</span></div></div>
   </section>
   <section className={s.introStory}><img src={ART.room} alt="Luna and Nova in their colorful telescope observatory"/><div><span className={s.label}>A MESSAGE FROM SPACE</span><h2>Our star is acting funny!</h2><Chat who="orbit" line="Woooah! Our star got a tiny bit dimmer. Is someone playing space peekaboo?"/><p>Watch a star, slide a planet, read a brightness graph and solve a real-science-inspired mystery.</p><Button onClick={()=>go(resume<0?0:resume)}>Explore the mystery <ArrowRight size={18}/></Button></div></section>
   <section className={s.levelPreview}><span className={s.label}>YOUR 5 SPACE CLUES</span><h2>One mystery. Five bright discoveries.</h2><div className={s.previewGrid}>{STAGES.map((st,i)=><div key={st.short}><span>{STICKERS[i]}</span><strong>{st.title}</strong><small>CLUE {i+1}</small></div>)}</div></section>
  </>}
  {view==="play"&&<>
   <div className={s.back}><Button variant="ghost" onClick={()=>setView("intro")}><ArrowLeft size={17}/> Adventure map</Button><span>🔭 FOLLOW THE STARLIGHT</span></div>
   <div className={s.progress} aria-label={completed.length+" out of five stars"}>{STAGES.map((st,i)=><div key={st.short} className={[s.progressStep,completed.includes(i)?s.progressDone:"",stage===i?s.progressNow:""].join(" ")}><span>{completed.includes(i)?"⭐":STICKERS[i]}</span><strong>{st.short}</strong></div>)}</div>
   <div className={s.gameGrid}><section className={s.gameCard}><span className={s.chapter}>{STICKERS[stage]} CLUE {stage+1} OF 5 · {cur.caption}</span><h1>{cur.title}</h1><Button variant="outline" className={s.watchComic} onClick={()=>setComicOpen(true)}><Play size={16}/> View story moment</Button><Chat who={finished?"luna":cur.voice} line={talk} celebrate={finished}/>
    <div className={s.prompt}><Sparkles size={19}/><h2>{cur.challenge}</h2></div>
    <div className={s.visual}>
     {stage===0&&<StarLightLab key="ep2-0" solved={finished} onSolve={()=>choose(true)} onTry={()=>playGameSound(false)}/>}
     {stage===1&&<TransitLab key="ep2-1" solved={finished} onSolve={()=>choose(true)} onTry={()=>playGameSound(false)}/>}
     {stage===2&&<CurveMatchLab key="ep2-2" solved={finished} onSolve={()=>choose(true)} onTry={()=>playGameSound(false)}/>}
     {stage===3&&<RepeatLab key="ep2-3" solved={finished} onSolve={()=>choose(true)} onTry={()=>playGameSound(false)}/>}
     {stage===4&&<DiscoveryReportLab key="ep2-4" solved={finished} onSolve={()=>choose(true)} onTry={()=>playGameSound(false)}/>}
    </div>

    {message&&!finished&&<div className={s.feedback} role="status">{message}</div>}
   {finished&&<StarCelebration key={"starlight-reward-"+stage} friend={cur.voice} message={cur.award+" — "+cur.fact}/>}
    <div className={s.actions}>{finished?<Button className={s.action} size="lg" onClick={next}>{stage===4?"See my cosmic award!":"Next space clue!"}<ArrowRight size={19}/></Button>:<><Button variant="outline" onClick={()=>setHint(a=>!a)}><Lightbulb size={17}/>{hint?"Hide hint":"Need a hint?"}</Button>{hint&&<p className={s.hint}>💡 {cur.hint}</p>}</>}</div>
   </section>
   <aside className={s.journal}><div className={s.journalTitle}><BookOpen size={20}/><h3>My starlight journal</h3><span>{completed.length}/5</span></div><p>Every space clue earns a star!</p><div className={s.journalList}>{STAGES.map((x,i)=><div className={[s.journalItem,completed.includes(i)?s.found:""].join(" ")} key={x.short}><span>{completed.includes(i)?"⭐":"✧"}</span><div><strong>{x.award}</strong><small>{completed.includes(i)?x.fact:"Mystery clue waiting..."}</small></div></div>)}</div><div className={s.sideOrbit}><Avatar who="orbit"/><span>Big science starts with little questions!</span></div></aside>
   </div>
  </>}
  {view==="done"&&<section className={s.finish}><div className={s.confetti}>✨ 🌟 🪐 ⭐ ✧</div><div className={s.cast}><Avatar who="luna" large celebrate/><Avatar who="nova" large celebrate/><Avatar who="orbit" large celebrate/></div><span className={s.label}>SPACE MYSTERY COMPLETE!</span><h1>You found an <em>invisible planet!</em></h1><p>By measuring starlight, you uncovered an exoplanet transit candidate! You used five clues and helped the crew make a scientific discovery.</p><SahyamAwardPreview award={CERTIFICATE}/><div className={s.finishButtons}><AwardPdfButton award={CERTIFICATE}/><Button variant="outline" size="lg" onClick={()=>setResetDialog(true)}><RotateCcw size={18}/> Play again</Button><Button size="lg" asChild><Link to="/episode-3">🌌 Play Episode 3 <ArrowRight size={18}/></Link></Button><Button variant="outline" size="lg" asChild><Link to="/activity-pack">🖍️ Activity pack</Link></Button><Button variant="outline" size="lg" asChild><Link to="/"><ArrowLeft size={18}/> All adventures</Link></Button></div><div className={s.scienceNote}>Science fact: repeated dips suggest a planet, but astronomers check other possible causes before confirming an exoplanet.</div></section>}
 </main>
 <footer className={s.footer}><span>⭐ Luna & Nova Space Adventures</span><span>Big adventures · Real astronomy · Little explorers</span></footer>
 {comicOpen&&view==="play"&&<ExoplanetComicScene key={"episode-two-story-"+stage} stage={stage} onClose={()=>{setComicOpen(false);setSeenScenes(prev=>prev.includes(stage)?prev:[...prev,stage])}}/>}
 {resetDialog&&<div className={s.overlay} role="dialog" aria-modal="true" aria-label="Play Episode Two again"><div><h2>Investigate again?</h2><p>Your Episode 2 stars will be cleared on this device.</p><Button onClick={reset}>Yes, play again!</Button><Button variant="outline" onClick={()=>setResetDialog(false)}>Not yet</Button></div></div>}
 </div>;
}
