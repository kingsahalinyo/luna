import {AwardPdfButton} from "../components/AwardPdfButton";
import {SahyamAwardPreview} from "../components/SahyamAwardPreview";
const CERTIFICATE={"title":"Exoplanet Detective","episode":"The Invisible Planet Mystery","achievement":"Five science challenges completed","stars":"5 / 5 stars","filename":"Sahyam-Exoplanet-Detective"};
import React,{useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {Button} from "../components/Button";
import {Slider} from "../components/Slider";
import {ExoplanetComicScene,StarCelebration} from "../components/SpaceStoryScenes";
import {ArrowLeft,ArrowRight,BookOpen,Check,Lightbulb,Printer,RotateCcw,Rocket,Sparkles,Star,Volume2,VolumeX,Play} from "lucide-react";
import s from "./episode-2.module.css";
import {playGameSound,playGameEffect} from "../helpers/gameAudio";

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
 {short:"STAR",title:"A star is blinking!",caption:"Find the light",voice:"luna" as Character,line:"Look through our space telescope! Which one is the star shining far away?",challenge:"Tap the glowing star!",hint:"A star makes its own light. A planet mostly reflects light.",fact:"Stars make their own light. Planets shine mostly by reflecting starlight.",award:"Star Spotter"},
 {short:"TRANSIT",title:"A tiny space shadow",caption:"Make a planet transit",voice:"orbit" as Character,line:"What if a tiny planet passed across our star? Slide it slowly and watch the starlight!",challenge:"Move the planet in front of the star until the brightness dips.",hint:"Try sliding the planet toward the middle of the glowing star.",fact:"A planet passing in front of its star from our viewpoint can block a little starlight. That is called a transit.",award:"Transit Tracker"},
 {short:"LIGHT",title:"Read the light clues",caption:"Discover a light curve",voice:"nova" as Character,line:"Beep-beep! Which of these telescope patterns shows a little dip in the light?",challenge:"Find the light curve with a dip!",hint:"Look for a line going down and then back up.",fact:"A light curve shows brightness over time. Transits can make small dips in a star's light curve.",award:"Light-Curve Wizard"},
 {short:"REPEAT",title:"Did it happen again?",caption:"Spot a repeating pattern",voice:"cosmo" as Character,line:"A single dip does not prove a planet is there. Watch a few more nights. Which pattern repeats regularly?",challenge:"Pick the regularly repeating dips!",hint:"Look for dips spaced by equal amounts of time.",fact:"Repeating dips can suggest an orbiting planet, but astronomers must also check other causes.",award:"Orbit Investigator"},
 {short:"REPORT",title:"The big discovery!",caption:"Write a discovery report",voice:"luna" as Character,line:"We found clues to a possible invisible planet! Put our three story pieces together for Captain Cosmo.",challenge:"Tap the three story pieces in the right order.",hint:"Start with the planet, then what it crossed, then what happened to the starlight.",fact:"An exoplanet is a planet beyond our solar system. Transit signals are clues to exoplanets, not proof by themselves.",award:"Exoplanet Detective"}
] as const;
const STICKERS=["🌟","🪐","📉","🔭","🏆"];
function Avatar({who,large=false,celebrate=false}:{who:Character;large?:boolean;celebrate?:boolean}){return <span className={[s.avatar,large?s.largeAvatar:"",celebrate?s.cheerAvatar:""].join(" ")}><img src={ART[who]} alt={who+" cartoon friend"}/></span>}
function Chat({who,line,celebrate=false}:{who:Character;line:string;celebrate?:boolean}){return <div className={s.chat}><Avatar who={who} celebrate={celebrate}/><div className={s.bubble}><strong>{who==="cosmo"?"Captain Cosmo":who==="luna"?"Luna":who==="nova"?"Nova":"Orbit"} says...</strong><p>{line}</p></div></div>}
function Curve({kind}:{kind:"steady"|"dip"|"spike"}){
 const d=kind==="steady"?"M10 33 L65 33 L110 34 L165 33 L223 33":kind==="dip"?"M10 22 L60 22 L95 22 Q104 22 111 55 L147 55 Q155 22 166 22 L223 22":"M10 39 L60 39 L97 39 L119 7 L140 39 L223 39";
 return <svg viewBox="0 0 233 72" role="img" aria-label={kind==="dip"?"Line with a small dip":kind==="steady"?"Flat brightness line":"Sudden brightness spike"}><line x1="10" x2="225" y1="60" y2="60" stroke="#d6caf5" strokeDasharray="3 4"/><path d={d} stroke="#7851dc" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/></svg>
}
function Repeats({kind}:{kind:"regular"|"random"|"steady"}){
 const dip=(x:number)=>" L"+(x-17)+" 22 Q"+(x-8)+" 22 "+(x-6)+" 48 L"+(x+6)+" 48 Q"+(x+8)+" 22 "+(x+17)+" 22";
 const d=kind==="steady"?"M8 22 L270 22":kind==="regular"?"M8 22 L38 22"+dip(58)+" L120 22"+dip(142)+" L198 22"+dip(224)+" L269 22":"M8 22 L25 22"+dip(45)+" L103 22"+dip(123)+" L170 22"+dip(190)+" L269 22";
 return <svg viewBox="0 0 277 72" role="img" aria-label={kind==="regular"?"Three evenly spaced dips":kind==="random"?"Three unevenly spaced dips":"No dips"}><line x1="8" x2="269" y1="55" y2="55" stroke="#d6caf5" strokeDasharray="3 4"/><path d={d} stroke="#7851dc" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/></svg>
}
function Transit({position}:{position:number}){
 const dip=Math.max(0,1-Math.pow(Math.abs(position-50)/16,2));
 const brightness=100-2.5*dip;
 const d=Array.from({length:101},(_,i)=>{const x=Math.max(0,1-Math.pow(Math.abs(i-50)/16,2));return (i?"L":"M")+" "+(12+3.6*i)+" "+(27+40*x)}).join(" ");
 return <div className={s.transit}>
  <div className={s.transitSky}><span className={s.skyStars}>✦　 ✧　　 ✨　✧</span><div className={s.glowingStar}/><div className={s.crossingPlanet} style={{left:(10+position*.71)+"%"}}/><span className={s.transitCaption}>{dip>.05?"🌟 The star gets a little dimmer!":"✨ The star is shining brightly"}</span></div>
  <div className={s.readout}><div><strong>{brightness.toFixed(1)}%</strong><small>STAR BRIGHTNESS</small></div><div className={s.brightnessBar}><span style={{width:brightness+"%"}}/></div></div>
  <div className={s.curve}><strong>YOUR TELESCOPE GRAPH</strong><svg viewBox="0 0 390 93" preserveAspectRatio="none" role="img" aria-label="Star brightness dips as planet crosses its face"><line x1="10" x2="380" y1="27" y2="27" stroke="#d7cdec" strokeDasharray="4 4"/><path d={d} fill="none" stroke="#7753e5" strokeWidth="5" strokeLinecap="round"/><line x1={12+3.6*position} x2={12+3.6*position} y1="9" y2="86" stroke="#edaa50" strokeDasharray="5 4" strokeWidth="2"/><circle cx={12+3.6*position} cy={27+40*dip} r="6" fill="#f0ad49" stroke="white" strokeWidth="2"/></svg></div>
 </div>
}
const pieces=[{id:"crossed",text:"crossed its star",icon:"🌟"},{id:"light",text:"and blocked a little light",icon:"✨"},{id:"planet",text:"A planet",icon:"🪐"}];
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
 function addWord(id:string){if(finished||words.includes(id))return;setWords(prev=>[...prev,id]);setMessage("")}
 function submitReport(){if(words.join("|")==="planet|crossed|light")choose(true);else choose(false,"Nice try! Start with A planet, then what it crossed, then what happened to the light.")}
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
     {stage===0&&<div className={s.pickSpace}><span className={s.skyStars}>✦ ✧ ⋆ ✦</span><Button disabled={finished} variant="ghost" aria-label="Pick the star" className={s.pickStar} onClick={()=>choose(true)}>☀️<small>STAR</small></Button><Button disabled={finished} variant="ghost" aria-label="Pick the planet" className={s.pickPlanet} onClick={()=>choose(false,"That is a planet. It shines mostly by reflecting the star's light.")}>🪐<small>PLANET</small></Button><Button disabled={finished} variant="ghost" aria-label="Pick the Moon" className={s.pickMoon} onClick={()=>choose(false,"That's a moon! A star makes its own light.")}>🌙<small>MOON</small></Button><span className={s.skyCaption}>TAP A SPACE OBJECT</span></div>}
     {stage===1&&<div className={s.transitInteractive}><Transit position={position}/><div className={s.sliderPad}><div><strong>SLIDE THE LITTLE PLANET</strong><small>{position}% across</small></div><Slider value={[position]} min={0} max={100} step={1} disabled={finished} aria-label="Slide the planet across the star" onValueChange={v=>{const x=v[0]||0;setPosition(x);if(Math.abs(x-50)<13)setObserved(true)}}/><div className={s.sliderEnds}><span>START</span><span>END</span></div>{observed&&!finished&&<p>✨ Amazing! The brightness dipped! Record what you saw.</p>}</div></div>}
     {stage===2&&<div className={s.graphList}>{([{id:"steady",kind:"steady",label:"Always bright"},{id:"dip",kind:"dip",label:"Dim, then bright"},{id:"spike",kind:"spike",label:"A sudden spike"}] as const).map(g=><Button variant="outline" key={g.id} className={s.graphChoice} onClick={()=>choose(g.id==="dip","Look for a line that goes DOWN and then back up.")} disabled={finished}><Curve kind={g.kind}/><strong>{g.label}</strong></Button>)}</div>}
     {stage===3&&<div className={s.graphList}>{([{id:"random",kind:"random",label:"Unevenly spaced dips"},{id:"regular",kind:"regular",label:"Regularly spaced dips"},{id:"steady",kind:"steady",label:"No dips at all"}] as const).map(g=><Button variant="outline" key={g.id} className={s.graphChoice} onClick={()=>choose(g.id==="regular","Look for gaps of the same length between the dips.")} disabled={finished}><Repeats kind={g.kind}/><strong>{g.label}</strong></Button>)}</div>}
     {stage===4&&<div className={s.report}><div className={s.reportHeading}>🔭 MY SPACE DISCOVERY REPORT</div><div className={s.reportSlots}>{[0,1,2].map(i=><div key={i}><span>{i+1}</span>{words[i]?<Button variant="outline" disabled={finished} onClick={()=>{setWords(a=>a.slice(0,i));setMessage("")}}>{pieces.find(w=>w.id===words[i])?.text}{!finished?" ✕":""}</Button>:<em>Tap a piece below...</em>}</div>)}</div><div className={s.wordButtons}>{pieces.map(w=><Button key={w.id} disabled={finished||words.includes(w.id)} variant="outline" onClick={()=>addWord(w.id)}>{w.icon} {w.text}</Button>)}</div><small>Tap a placed piece to change your story.</small></div>}
    </div>

    {stage===1&&!finished&&<Button className={s.action} size="lg" disabled={!observed} onClick={()=>choose(true)}><Check size={19}/> Record the light dip</Button>}
    {stage===4&&!finished&&<Button className={s.action} size="lg" disabled={words.length!==3} onClick={submitReport}><Check size={19}/> Send my discovery report</Button>}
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
