import {AwardPdfButton} from "../components/AwardPdfButton";
import {SahyamAwardPreview} from "../components/SahyamAwardPreview";
const CERTIFICATE={"title":"Constellation Detective","episode":"The Lost Star Map","achievement":"Five sky puzzles completed","stars":"5 / 5 stars","filename":"Sahyam-Constellation-Detective"};
import React,{useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {Button} from "../components/Button";
import {Slider} from "../components/Slider";
import {ArrowLeft,ArrowRight,BookOpen,Check,Lightbulb,Printer,RotateCcw,Rocket,Play,Volume2,VolumeX,Sparkles} from "lucide-react";
import {StarCelebration,ConstellationComicScene} from "../components/SpaceStoryScenes";
import s from "./episode-3.module.css";
import {playGameSound,playGameEffect} from "../helpers/gameAudio";
type Character="luna"|"nova"|"orbit"|"cosmo";
type Page="intro"|"play"|"done";
type StarDot={id:string;x:number;y:number;size?:number;hint?:string};
const art={
 cover:"/_cdn/static/eed95172-2c75-49d8-8e6f-513e5b88d55f.webp",
 observatory:"/_cdn/static/3f4bd262-ed7e-428a-b9cb-8852e2d21208.webp",
 luna:"/_cdn/static/66eb3b3a-87be-436a-98bd-e087713b59a1.webp",
 nova:"/_cdn/static/56f312d5-e236-4f70-af15-0d82e072097e.webp",
 orbit:"/_cdn/static/5a8f615c-691a-4458-8d90-d06854c02b99.webp",
 cosmo:"/_cdn/static/687549f2-b1a6-4b30-9266-2600e76fe99d.webp"
};
const clues=[
 {name:"Connect the dots!",short:"PATTERNS",tag:"⭐ Clue 1 · Sparkle sketch",speaker:"orbit" as Character,
 line:"Oh no! My sky map turned into floating dots! Tap stars 1, 2, 3 and 4 to draw a pretend star picture.",
 task:"Connect the numbered stars to make Orbit's own star pattern.",hint:"Start with 1. Follow the numbers all the way to 4!",
 fact:"People imagine pictures between stars. Astronomers use 88 named constellations with official sky boundaries. Our drawing is just a made-up pattern!",award:"Star Artist"},
 {name:"Three stars in a row",short:"ORION",tag:"✨ Clue 2 · Orion's Belt",speaker:"luna" as Character,
 line:"Captain Cosmo says three bright stars sit in a nearly straight row inside Orion. Can you spot the Belt among the extra stars?",
 task:"Tap the three stars that make Orion's Belt.",hint:"Find three stars lined up diagonally, close to the center.",
 fact:"Orion's Belt is a well-known line of three bright stars inside the Orion constellation. It's an asterism, or recognizable star pattern.",award:"Belt Finder"},
 {name:"The Southern Cross",short:"CRUX",tag:"🌟 Clue 3 · A sky compass",speaker:"nova" as Character,
 line:"Beep-beep! Our next map is for the Southern Cross. Find the four bright stars that form a cross in this simplified sky sketch!",
 task:"Tap the four stars of the cross.",hint:"Look for a tall top-to-bottom line, with a shorter left-to-right line.",
 fact:"The Southern Cross is a bright star pattern in the constellation Crux. It is best known in the Southern Hemisphere.",award:"Cross Explorer"},
 {name:"A trick of distance",short:"DISTANCE",tag:"🔭 Clue 4 · Change your view",speaker:"cosmo" as Character,
 line:"Stars can look close together in our sky even when they're far apart in space. Move our pretend spacecraft and watch the pattern change!",
 task:"Move the view slider to see the pattern from a different angle.",hint:"Move the slider almost all the way to the right to see a new viewpoint.",
 fact:"A constellation's stars can be at very different distances from us. They may form a familiar pattern from Earth but a different one from elsewhere.",award:"Space Perspective"},
 {name:"The final sky clue",short:"ATLAS",tag:"🗺️ Clue 5 · The lost atlas",speaker:"luna" as Character,
 line:"The map is nearly fixed! Which little star picture is the Big Dipper? Then let's discover why it has a special name.",
 task:"Find the Big Dipper, then tell Orbit if it is a whole constellation.",hint:"The Big Dipper looks like a bowl with a bent handle. It is part of Ursa Major, not an entire constellation.",
 fact:"The Big Dipper is an asterism within Ursa Major. Asterisms are recognizable star patterns; official constellations describe areas of the sky.",award:"Constellation Detective"}
] as const;
const icons=["🌠","🏹","🌌","🔭","🗺️"];
const kiteStars:StarDot[]=[{id:"1",x:86,y:189},{id:"2",x:175,y:82},{id:"3",x:260,y:193},{id:"4",x:352,y:74}];
const beltStars:StarDot[]=[
 {id:"belt1",x:164,y:112,size:1.15},{id:"belt2",x:238,y:146,size:1.05},{id:"belt3",x:312,y:180,size:1.1},
 {id:"decoy1",x:76,y:62},{id:"decoy2",x:91,y:234},{id:"decoy3",x:380,y:64},{id:"decoy4",x:402,y:237},{id:"decoy5",x:265,y:54}
];
const cruxStars:StarDot[]=[
 {id:"top",x:234,y:50,size:1.2},{id:"left",x:148,y:149,size:1.1},{id:"right",x:320,y:149,size:1.15},{id:"bottom",x:237,y:244,size:1.2},
 {id:"decoy1",x:80,y:75},{id:"decoy2",x:402,y:91},{id:"decoy3",x:81,y:238},{id:"decoy4",x:389,y:246}
];
function Avatar({who,large=false}:{who:Character;large?:boolean}){return <span className={[s.avatar,large?s.largeAvatar:""].join(" ")}><img src={art[who]} alt={who+" cartoon friend"}/></span>}
function Narrator({who,text}:{who:Character;text:string}){return <div className={s.talk}><Avatar who={who}/><div className={s.speech}><strong>{who==="cosmo"?"Captain Cosmo":who==="luna"?"Luna":who==="nova"?"Nova":"Orbit"} says...</strong><p>{text}</p></div></div>}
function SkyCanvas({stars,active,onTap,links=[],label,showIds=false}:{stars:StarDot[];active:string[];onTap?:(id:string)=>void;links?:string[];label:string;showIds?:boolean}){
 const lookup=new Map(stars.map(x=>[x.id,x]));
 return <div className={s.skyCanvas} role="group" aria-label={label}>
  <span className={s.skyDust} aria-hidden="true">✦ ✧ ⋆ ✧ ✦</span>
  <svg viewBox="0 0 480 290" className={s.skyLines} aria-hidden="true" preserveAspectRatio="none">{links.slice(1).map((id,i)=>{
   const a=lookup.get(links[i]),b=lookup.get(id);
   if(!a||!b)return null;return <line key={id+"-"+i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#ffe6a0" strokeWidth="4" strokeLinecap="round" strokeDasharray="7 4"/>
  })}</svg>
  {stars.map(st=><Button variant="ghost" key={st.id} disabled={!onTap||active.includes(st.id)} aria-label={"Star "+st.id} aria-pressed={active.includes(st.id)} onClick={()=>onTap?.(st.id)} className={[s.starTap,active.includes(st.id)?s.starSelected:""].join(" ")} style={{left:st.x/480*100+"%",top:st.y/290*100+"%",transform:"translate(-50%,-50%)"}}><span style={{fontSize:(st.size||1)*24+"px"}}>★</span>{showIds&&<small>{st.id}</small>}</Button>)}
  <div className={s.skyCaption}>{active.length?"🌟 Connected stars: "+active.length:"✦ Tap the stars in the sky"}</div>
 </div>;
}
const depthA=[{x:98,y:192},{x:184,y:94},{x:278,y:175},{x:365,y:81}];
const depthB=[{x:72,y:61},{x:140,y:216},{x:312,y:67},{x:395,y:225}];
function Perspective({value}:{value:number}){
 const pts=depthA.map((a,i)=>({x:a.x+(depthB[i].x-a.x)*value/100,y:a.y+(depthB[i].y-a.y)*value/100}));
 return <div className={s.perspective}><div className={s.perspectiveHeader}><span>🌍 {value<35?"EARTH VIEW":value<75?"MOVING THROUGH SPACE":"ANOTHER VIEWPOINT 🛸"}</span></div><svg viewBox="0 0 480 270" aria-label="Animated simplified model of four stars appearing in different positions as the viewing point changes" role="img">
 <defs><radialGradient id="skyGlow3"><stop stopColor="#65509e"/><stop offset="1" stopColor="#352868"/></radialGradient></defs>
 <rect width="480" height="270" fill="url(#skyGlow3)"/>
 {[{x:25,y:30},{x:400,y:35},{x:447,y:190},{x:72,y:235},{x:230,y:30}].map((t,i)=><circle key={i} cx={t.x} cy={t.y} r="2.3" fill="#c5c5ff" opacity=".65"/>)}
 {pts.slice(1).map((v,i)=><line key={i} x1={pts[i].x} y1={pts[i].y} x2={v.x} y2={v.y} stroke="#ffe4a2" strokeWidth="3" strokeDasharray="7 5" />)}
 {pts.map((v,i)=><g key={i}><circle cx={v.x} cy={v.y} r="16" fill="#ffeeb7" opacity=".16"/><circle cx={v.x} cy={v.y} r="6.5" fill="#fff5d1" stroke="#ffdc71" strokeWidth="2"/></g>)}
 <text x="15" y="253" fill="#eee8ff" fontSize="12" fontWeight="bold">Simplified model — not to scale</text>
 </svg></div>
}
function MiniPattern({kind}:{kind:"orion"|"crux"|"dipper"}){
 const sets={orion:[[18,37],[58,42],[98,48]],crux:[[56,6],[56,77],[14,43],[99,43]],dipper:[[22,18],[63,15],[67,53],[27,55],[14,42],[6,29],[3,12]]};
 const links={orion:[[0,1],[1,2]],crux:[[0,1],[2,3]],dipper:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]]};
 return <svg className={s.miniPattern} role="img" aria-label={"Star pattern diagram "+kind} viewBox="0 0 116 85">
 {links[kind].map(([a,b],i)=><line key={i} x1={sets[kind][a][0]+6} y1={sets[kind][a][1]+4} x2={sets[kind][b][0]+6} y2={sets[kind][b][1]+4} stroke="#ffe5a2" strokeWidth="2.2"/>)}
 {sets[kind].map(([x,y],i)=><circle key={i} cx={x+6} cy={y+4} r="5" fill="#fff5d5" stroke="#f6cf77" strokeWidth="1.5"/>)}
 </svg>
}
export default function EpisodeThree(){
 const [page,setPage]=useState<Page>("intro");
 const [stage,setStage]=useState(0),[completed,setCompleted]=useState<number[]>([]);
 const [active,setActive]=useState<string[]>([]),[message,setMessage]=useState(""),[hint,setHint]=useState(false);
 const [viewAngle,setViewAngle]=useState(0),[visitedAngle,setVisitedAngle]=useState(false);
 const [dipperFound,setDipperFound]=useState(false),[resetDialog,setResetDialog]=useState(false),[comicOpen,setComicOpen]=useState(false),[seenStories,setSeenStories]=useState<number[]>([]);
 const [loaded,setLoaded]=useState(false);
 useEffect(()=>{try{const j=JSON.parse(localStorage.getItem("luna-nova-episode-three")||"null");if(j&&Array.isArray(j.completed)){const valid=Array.from(new Set(j.completed.filter((v:unknown)=>typeof v==="number"&&v>=0&&v<5))) as number[];setCompleted(valid);setStage(Math.max(0,Math.min(4,Number(j.stage)||0)));}}catch{}setLoaded(true)},[]);
 useEffect(()=>{if(loaded)try{localStorage.setItem("luna-nova-episode-three",JSON.stringify({stage,completed}))}catch{}},[loaded,completed,stage]);
 const solved=completed.includes(stage),clue=clues[stage],pending=clues.findIndex((_,i)=>!completed.includes(i));
 const commentary=solved?"We did it! "+clue.fact:message||clue.line;
 function correct(){if(solved)return;setCompleted(old=>old.includes(stage)?old:[...old,stage].sort((a,b)=>a-b));setMessage("");playGameSound(true)}
 function wrong(text:string){if(solved)return;setMessage(text);playGameSound(false)}
 function go(i:number){setStage(i);setPage("play");setActive([]);setMessage("");setHint(false);setDipperFound(false);setViewAngle(0);setVisitedAngle(false);setComicOpen(!completed.includes(i)&&!seenStories.includes(i));window.scrollTo({top:0,behavior:"smooth"})}
 function next(){if(stage===4){playGameEffect("applause");setPage("done");window.scrollTo({top:0,behavior:"smooth"})}else go(stage+1)}
 function reset(){setStage(0);setCompleted([]);setPage("intro");setActive([]);setDipperFound(false);setMessage("");setHint(false);setResetDialog(false);setComicOpen(false);setSeenStories([]);try{localStorage.removeItem("luna-nova-episode-three")}catch{}}
 function tapSky(id:string){
  if(solved)return;
  if(stage===0){const target=kiteStars[active.length]?.id;if(id===target){const next=[...active,id];setActive(next);setMessage("Wonderful! You connected star "+id+".");if(next.length===4)correct()}else wrong("Try the numbered stars in order, starting from 1.")}
  if(stage===1){if(!id.startsWith("belt"))return wrong("That star is not part of the three-star Belt. Look for the straight diagonal row.");const next=[...active,id];setActive(next);setMessage("Great! Keep spotting the three Belt stars.");if(next.length===3)correct()}
  if(stage===2){if(id.startsWith("decoy"))return wrong("Look for the four stars that make a tall cross, not the extra stars.");const next=[...active,id];setActive(next);setMessage("Nice! Find the rest of the cross.");if(next.length===4)correct()}
 }
 return <div className={s.app}>
 <header className={s.header}><nav className={s.nav}><Button asChild variant="ghost" className={s.brand}><Link to="/">⭐ <span>Luna <em>&</em> Nova<small>SPACE ADVENTURES</small></span></Link></Button><span className={s.navCenter}>🌌 EPISODE 03 · CONSTELLATIONS</span></nav></header>
 <main className={s.main}>
 {page==="intro"&&<>
  <div className={s.back}><Button asChild variant="ghost"><Link to="/"><ArrowLeft size={17}/> All adventures</Link></Button><span>EPISODE THREE · NIGHT-SKY MYSTERY</span></div>
  <section className={s.hero}><div className={s.heroArt} style={{backgroundImage:"url("+art.cover+")"}}/><div className={s.heroTint}/><div className={s.heroCopy}><span className={s.pill}>✨ A BRAND-NEW MISSION</span><h1>The Lost<br/><em>Star Map!</em></h1><p>Somebody scattered the glowing stars from Captain Cosmo's sky atlas! Join Luna, Nova and Orbit to connect the constellations and find the way home.</p><Button size="lg" className={s.start} onClick={()=>completed.length===5?setPage("done"):go(pending>=0?pending:0)}><Rocket size={20}/>{completed.length?"Continue the mystery":"Start star detective mission"}<ArrowRight size={18}/></Button><div className={s.heroStats}><span>🌟 Five star puzzles</span><span>🔭 Real sky science</span><span>🏅 New award</span></div></div></section>
  <section className={s.introBlock}><img src={art.observatory} alt="Luna, Nova and their friends examine a glowing star map inside the space observatory"/><div><span className={s.sectionTag}>🌌 THE MYSTERY BEGINS</span><h2>Where did the sky pictures go?</h2><Narrator who="orbit" text="Oh no! The star atlas is scrambled. How will we recognize our favorite star patterns?"/><p>Explore the sky like a scientist. Draw star patterns, find Orion's Belt, discover the Southern Cross, and travel to a different viewpoint!</p><Button onClick={()=>go(pending>=0?pending:0)}>Let's find the clues <ArrowRight size={17}/></Button></div></section>
  <section className={s.previews}><span className={s.sectionTag}>FIVE NEW MYSTERIES</span><h2>Restore every page of the star atlas</h2><div>{clues.map((v,i)=><article key={v.short}><span>{icons[i]}</span><strong>{v.name}</strong><small>CLUE {i+1}</small></article>)}</div></section>
 </>}
 {page==="play"&&<>
  <div className={s.back}><Button variant="ghost" onClick={()=>setPage("intro")}><ArrowLeft size={17}/> Star-map clubhouse</Button><span>🌠 FIND THE MISSING PATTERNS</span></div>
  <div className={s.progress} aria-label={completed.length+" of five constellation stars earned"}>{clues.map((c,i)=><div key={c.short} className={[s.progressItem,completed.includes(i)?s.progressWon:"",i===stage?s.progressCurrent:""].join(" ")}><span>{completed.includes(i)?"⭐":icons[i]}</span><small>{c.short}</small></div>)}</div>
  <div className={s.columns}><section className={s.game}><span className={s.chapter}>{clue.tag}</span><h1>{clue.name}</h1><Button variant="outline" className={s.cartoonBtn} onClick={()=>setComicOpen(true)}><Play size={16}/> View story moment</Button><Narrator who={solved?"luna":clue.speaker} text={commentary}/>
   <div className={s.prompt}><Sparkles size={20}/><h2>{clue.task}</h2></div>
   <div className={s.visual}>
    {(stage===0||stage===1||stage===2)&&<SkyCanvas key={stage} label={stage===0?"Draw your own numbered four-star pattern":stage===1?"Find Orion's three Belt stars":"Find the four bright stars of the Southern Cross"} stars={stage===0?kiteStars:stage===1?beltStars:cruxStars} active={active} links={stage===0?active:stage===1?(active.length===3?["belt1","belt2","belt3"]:[]):stage===2&&active.length===4?["top","bottom","break","left","right"]:[]} onTap={solved?undefined:tapSky} showIds={stage===0}/>}
    {stage===3&&<div className={s.distanceLab}><Perspective value={viewAngle}/><div className={s.sliderPanel}><div><strong>🛸 MOVE YOUR VIEWPOINT</strong><small>{viewAngle}% of the journey</small></div><Slider min={0} max={100} step={1} value={[viewAngle]} onValueChange={v=>{const n=v[0]||0;setViewAngle(n);if(n>=80)setVisitedAngle(true)}} disabled={solved} aria-label="Change the viewpoint of the four stars"/><p>{visitedAngle?"✨ Amazing! From this new place, the star pattern looks different.":"Slide to see how the same stars form a different picture."}</p></div></div>}
    {stage===4&&<div className={s.finalPuzzle}>{!dipperFound?<><strong>Which is the Big Dipper?</strong><p>Find the little 'bowl and handle' picture.</p><div className={s.patternOptions}>{(["orion","dipper","crux"] as const).map((kind,i)=><Button variant="outline" onClick={()=>{if(kind==="dipper"){setDipperFound(true);setMessage("Yes! Now find out what kind of pattern it is.")}else wrong("Not quite! The Big Dipper has a bowl and a long handle.")}} key={kind} className={s.patternChoice}><MiniPattern kind={kind}/><small>STAR MAP {String.fromCharCode(65+i)}</small></Button>)}</div></>:<><div className={s.asterismTitle}>🌟 You found the Big Dipper!</div><strong>Is the Big Dipper a whole official constellation?</strong><div className={s.finalOptions}><Button variant="outline" disabled={solved} onClick={()=>wrong("Close! The Big Dipper is a pattern within a larger constellation called Ursa Major.")}>Yes, it's a whole constellation</Button><Button disabled={solved} onClick={correct}>No! It's an asterism inside Ursa Major</Button></div></>}</div>}
   </div>

   {stage===3&&!solved&&<Button className={s.action} disabled={!visitedAngle} onClick={correct}><Check size={18}/> Record my new viewpoint</Button>}
   {message&&!solved&&<div role="status" className={s.feedback}>{message}</div>}
   {solved&&<StarCelebration key={"constellation-reward-"+stage} friend={clue.speaker} message={clue.award+" — "+clue.fact}/>}
   <div className={s.actions}>{solved?<Button size="lg" className={s.action} onClick={next}>{stage===4?"Get my constellation award!":"On to the next sky clue!"}<ArrowRight size={19}/></Button>:<><Button variant="outline" onClick={()=>setHint(h=>!h)}><Lightbulb size={17}/>{hint?"Hide hint":"Need a hint?"}</Button>{hint&&<div className={s.hint}>💡 {clue.hint}</div>}</>}</div>
   <div className={s.scienceTip}><span>🔭 SCIENCE NOTE</span><p>Illustrated star maps are simplified for learning. Their positions, brightness and distances are not to scale.</p></div>
  </section>
  <aside className={s.journal}><div className={s.journalHead}><BookOpen size={21}/><h3>My constellation journal</h3><strong>{completed.length}/5</strong></div><p>Every star puzzle unlocks another piece of the lost atlas.</p>{clues.map((v,i)=><div key={v.short} className={[s.clueEntry,completed.includes(i)?s.found:""].join(" ")}><span>{completed.includes(i)?"⭐":"✧"}</span><div><strong>{v.award}</strong><small>{completed.includes(i)?v.fact:"Clue still waiting"}</small></div></div>)}<div className={s.journalMascot}><Avatar who="nova"/><strong>Beep beep! You're a cosmic detective!</strong></div></aside></div>
 </>}
 {page==="done"&&<section className={s.finish}><div className={s.confetti}>🌟 ⭐ ✨ ⭐ 🌟</div><div className={s.cast}><Avatar who="luna" large/><Avatar who="nova" large/><Avatar who="orbit" large/></div><span className={s.sectionTag}>THE SKY ATLAS IS RESTORED!</span><h1>You're a <em>Constellation Detective!</em></h1><p>You've connected star patterns, spotted Orion's Belt, found the Southern Cross, explored star distances and discovered the Big Dipper's secret!</p><SahyamAwardPreview award={CERTIFICATE}/><div className={s.finishButtons}><AwardPdfButton award={CERTIFICATE}/><Button variant="outline" onClick={()=>setResetDialog(true)}><RotateCcw size={18}/> Play again</Button><Button variant="outline" asChild><Link to="/episode-4"><Rocket size={18}/> Play Episode 4</Link></Button><Button variant="outline" asChild><Link to="/"><ArrowLeft size={17}/> All adventures</Link></Button></div><p className={s.finishNote}>Look for stars outdoors only with a trusted adult in a safe, familiar place. Real constellations vary with location, date and time.</p></section>}
 </main>
 <footer className={s.footer}><span>⭐ Luna & Nova Space Adventures</span><span>Curiosity makes every sky an adventure</span></footer>
 {comicOpen&&page==="play"&&<ConstellationComicScene key={"star-story-"+stage} stage={stage} onClose={()=>{setComicOpen(false);setSeenStories(old=>old.includes(stage)?old:[...old,stage])}}/>}
 {resetDialog&&<div className={s.overlay} role="dialog" aria-modal="true" aria-label="Restart constellation episode"><div><h2>Explore the sky again?</h2><p>This will clear your Episode 3 stars on this device.</p><Button onClick={reset}>Yes, start again!</Button><Button variant="outline" onClick={()=>setResetDialog(false)}>Not yet</Button></div></div>}
 </div>;
}