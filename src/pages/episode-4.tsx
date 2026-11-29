import {AwardPdfButton} from "../components/AwardPdfButton";
import {SahyamAwardPreview} from "../components/SahyamAwardPreview";
const CERTIFICATE={"title":"Stargazing Detective","episode":"The Night Sky Treasure Hunt","achievement":"Five starlight clues completed","stars":"5 / 5 stars","filename":"Sahyam-Stargazing-Detective"};
import React,{useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {Button} from "../components/Button";
import {Slider} from "../components/Slider";
import {ArrowLeft,ArrowRight,BookOpen,Check,Lightbulb,Printer,RotateCcw,Rocket,Play,Volume2,VolumeX,Sparkles} from "lucide-react";
import {StarCelebration,StargazingComicScene} from "../components/SpaceStoryScenes";
import s from "./episode-4.module.css";
import {playGameSound,playGameEffect} from "../helpers/gameAudio";
type Character="luna"|"nova"|"orbit"|"cosmo";
type Screen="intro"|"play"|"done";
type Sight="moon"|"star"|"group"|"cloud";
const art={
cover:"/_cdn/static/137487ed-9799-4f1f-82bb-5cb630745bdc.webp",
observatory:"/_cdn/static/06f96098-b905-48e9-b224-76d078492ce7.webp",
luna:"/_cdn/static/66eb3b3a-87be-436a-98bd-e087713b59a1.webp",
nova:"/_cdn/static/56f312d5-e236-4f70-af15-0d82e072097e.webp",
orbit:"/_cdn/static/5a8f615c-691a-4458-8d90-d06854c02b99.webp",
cosmo:"/_cdn/static/687549f2-b1a6-4b30-9266-2600e76fe99d.webp"
};
const clues=[
{title:"Ready for the Star Party?",short:"SAFETY",tag:"🌙 CLUE 1 · PICK THE PLACE",speaker:"cosmo" as Character,
line:"Our night-sky party is beginning! First, let's choose a safe place where we can watch the stars together.",
task:"Choose the best place to enjoy our pretend star party.",hint:"We should be somewhere familiar and safe, with a trusted adult.",
fact:"Children should stargaze in a safe, familiar place with a trusted adult. You can enjoy this game indoors at any time.",award:"Safe Sky Explorer"},
{title:"Turn Down the Glow!",short:"LIGHT",tag:"✨ CLUE 2 · REVEAL THE STARS",speaker:"orbit" as Character,
line:"Our courtyard lights are glowing so brightly! Let's use our pretend light control to see how a darker sky reveals fainter stars.",
task:"Move the city-light slider down to reveal the hidden stars.",hint:"Slide the brightness of the nearby lights toward LOW.",
fact:"Light pollution brightens the sky and makes many faint stars harder to see. Our demo is simplified, not a real sky forecast.",award:"Dark Sky Detective"},
{title:"Stars Have Colors!",short:"COLORS",tag:"🌟 CLUE 3 · A COLORFUL CLUE",speaker:"luna" as Character,
line:"These stars look different! One is reddish, one golden, and one blue. Which color usually means a hotter star?",
task:"Tap the star color that generally indicates a hotter surface.",hint:"It's surprising: the blue star is generally hotter than the red star.",
fact:"Hot blue stars generally have higher surface temperatures than red stars. Color is one clue astronomers use to study stars.",award:"Star Color Scientist"},
{title:"The Sky Time Machine",short:"EARTH",tag:"🕰️ CLUE 4 · WATCH THE SKY MOVE",speaker:"nova" as Character,
line:"Beep beep! Can stars seem to move during the night? Spin our pretend sky clock to find out.",
task:"Move the sky-time slider toward later in the night.",hint:"Move the slider toward the LATER IN THE NIGHT end and watch the stars.",
fact:"Earth spins, so many stars appear to move across the night sky. Their actual paths depend on your location and the direction you look.",award:"Sky Clock Explorer"},
{title:"My First Sky Journal",short:"JOURNAL",tag:"🔭 CLUE 5 · RECORD THE SKY",speaker:"luna" as Character,
line:"We found so much tonight! Help Captain Cosmo record three astronomical sights from our make-believe sky.",
task:"Collect three sky sights in your illustrated observation journal.",hint:"Select the Moon, a bright star, and a group of stars.",
fact:"Astronomers record observations to compare what they see. You can keep a drawing journal even without a telescope.",award:"Official Stargazing Detective"}
] as const;
const icons=["🧭","✨","🌈","🌍","📓"];
const STARFIELD=Array.from({length:65},(_,i)=>{
 const x=((i*37+13)%97)+2;
 const y=((i*61+9)%78)+4;
 return {x,y,threshold:i%5===0?98:i%3===0?63:28,size:i%6===0?16:i%3===0?12:9};
});
const skyObjectChoices:{id:Sight;emoji:string;name:string;note:string}[]=[
 {id:"moon",emoji:"🌙",name:"The Moon",note:"Earth's natural satellite"},
 {id:"cloud",emoji:"☁️",name:"A Cloud",note:"Weather, not a space object"},
 {id:"star",emoji:"⭐",name:"Bright Star",note:"A glowing star"},
 {id:"group",emoji:"✨",name:"Group of Stars",note:"Stars seen together"}
];
function Avatar({who,large=false}:{who:Character;large?:boolean}){return <span className={[s.avatar,large?s.largeAvatar:""].join(" ")}><img src={art[who]} alt={who+" cartoon space character"}/></span>}
function FriendChat({who,line}:{who:Character;line:string}){return <div className={s.talk}><Avatar who={who}/><div className={s.speech}><strong>{who==="cosmo"?"Captain Cosmo":who==="luna"?"Luna":who==="nova"?"Nova":"Orbit"} says...</strong><p>{line}</p></div></div>}
function LightPollutionDemo({lights}:{lights:number}){
 const count=STARFIELD.filter(st=>lights<st.threshold).length;
 return <div className={s.lightLab}><div className={s.lightSky} style={{"--glow":lights/100*.92} as React.CSSProperties} role="img" aria-label={count+" illustrated stars visible as light pollution is adjusted"}>
 <span className={s.glowStatus}>{lights>60?"🏙️ BRIGHT CITY SKY":lights>25?"🌇 SOME LIGHTS STILL ON":"🌌 FAINTER STARS APPEAR"}</span>
 {STARFIELD.map((st,i)=><span className={s.lightStar} aria-hidden="true" key={i} style={{left:st.x+"%",top:st.y+"%",opacity:lights<st.threshold?1:0,fontSize:st.size+"px"}}>✦</span>)}
 <span className={s.lightMoon}>🌙</span><div className={s.lightHills}/>
 </div><div className={s.simNote}>Illustrated simulation — actual visibility depends on weather, sky brightness and location.</div></div>;
}
function SkyClock({time}:{time:number}){
 const shift=time*1.55;
 const coords=[[80,82],[145,112],[213,65],[298,132],[365,75],[407,180],[253,195],[97,185]];
 return <div className={s.skyTimeScene}>
  <svg viewBox="0 0 480 290" role="img" aria-label="Simplified stars appearing to shift across the sky as Earth rotates">
   <defs><linearGradient id="nightTime4" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#201848"/><stop offset="1" stopColor="#514386"/></linearGradient></defs><rect width="480" height="290" fill="url(#nightTime4)"/>
   {[{x:35,y:34},{x:120,y:24},{x:430,y:42},{x:390,y:240},{x:38,y:225}].map((x,i)=><circle key={i} cx={x.x} cy={x.y} r="2" fill="#d7cffc" opacity=".6"/>)}
   {coords.map(([x,y],i)=><g key={i}><circle cx={x-shift} cy={y} r={i%3===0?14:10} fill="#fce5b1" opacity=".14"/><circle cx={x-shift} cy={y} r={i%3===0?5.3:3.6} fill="#fff3c7" stroke="#f4cd85" strokeWidth="1"/></g>)}
   <path d="M0 251 Q120 235 210 257 T480 252 L480 290 L0 290Z" fill="#282656"/>
   <text x="17" y="23" fontSize="12" fontWeight="bold" fill="#ffe6a6">{time<40?"EARLY EVENING":time<80?"LATER IN THE EVENING":"LATER IN THE NIGHT"}</text>
   <text x="19" y="276" fill="#f4eeff" fontSize="11">Simplified apparent motion — not a live sky map</text>
  </svg>
 </div>;
}
export default function EpisodeFour(){
 const [screen,setScreen]=useState<Screen>("intro"),[stage,setStage]=useState(0),[completed,setCompleted]=useState<number[]>([]);
 const [lights,setLights]=useState(88),[skyTime,setSkyTime]=useState(0),[darkFound,setDarkFound]=useState(false),[timeFound,setTimeFound]=useState(false);
 const [journal,setJournal]=useState<Sight[]>([]),[message,setMessage]=useState(""),[hint,setHint]=useState(false);
 const [resetDialog,setResetDialog]=useState(false),[comicOpen,setComicOpen]=useState(false),[seenScenes,setSeenScenes]=useState<number[]>([]),[loaded,setLoaded]=useState(false);
 useEffect(()=>{try{const j=JSON.parse(localStorage.getItem("luna-nova-episode-four")||"null");if(j&&Array.isArray(j.completed)){const valid=[...new Set(j.completed.filter((v:unknown)=>typeof v==="number"&&v>=0&&v<5))] as number[];setCompleted(valid);setStage(Math.max(0,Math.min(4,Number(j.stage)||0)))}}catch{}setLoaded(true)},[]);
 useEffect(()=>{if(loaded)try{localStorage.setItem("luna-nova-episode-four",JSON.stringify({stage,completed}))}catch{}},[loaded,stage,completed]);
 const solved=completed.includes(stage),clue=clues[stage],pending=clues.findIndex((_,i)=>!completed.includes(i));
 const line=solved?"Great work! "+clue.fact:message||clue.line;
 function win(){if(solved)return;setCompleted(prev=>prev.includes(stage)?prev:[...prev,stage].sort((a,b)=>a-b));setMessage("");playGameSound(true)}
 function tryAgain(t:string){if(solved)return;setMessage(t);playGameSound(false)}
 function go(i:number){setStage(i);setScreen("play");setLights(88);setSkyTime(0);setDarkFound(false);setTimeFound(false);setJournal([]);setMessage("");setHint(false);setComicOpen(!completed.includes(i)&&!seenScenes.includes(i));window.scrollTo({top:0,behavior:"smooth"})}
 function next(){if(stage===4){playGameEffect("applause");setScreen("done");window.scrollTo({top:0,behavior:"smooth"})}else go(stage+1)}
 function reset(){setScreen("intro");setStage(0);setCompleted([]);setJournal([]);setMessage("");setDarkFound(false);setTimeFound(false);setSeenScenes([]);setComicOpen(false);setResetDialog(false);try{localStorage.removeItem("luna-nova-episode-four")}catch{}}
 function addSight(id:Sight){if(solved||journal.includes(id))return;if(id==="cloud")return tryAgain("A cloud is part of Earth's weather. For this mission, record the three astronomy sights.");const next=[...journal,id];setJournal(next);setMessage("📝 Recorded: "+skyObjectChoices.find(x=>x.id===id)?.name);if(next.length===3)win()}
 return <div className={s.app}>
 <header className={s.header}><nav className={s.nav}><Button variant="ghost" asChild className={s.brand}><Link to="/">⭐ <span>Luna <em>&</em> Nova<small>SPACE ADVENTURES</small></span></Link></Button><span className={s.navCenter}>🌙 EPISODE 04 · STARGAZING</span></nav></header>
 <main className={s.main}>
 {screen==="intro"&&<>
 <div className={s.back}><Button variant="ghost" asChild><Link to="/"><ArrowLeft size={17}/> All adventures</Link></Button><span>THE NEXT SPACE DETECTIVE MISSION</span></div>
 <section className={s.hero}><div className={s.heroArt} style={{backgroundImage:"url("+art.cover+")"}}/><div className={s.heroTint}/><div className={s.heroCopy}><span className={s.pill}>⭐ EPISODE 04 · NEW ADVENTURE</span><h1>The Night Sky<br/><em>Treasure Hunt!</em></h1><p>The stars are waiting! Join Luna and Nova for their first cozy stargazing party. Can you unlock the five secrets of the night sky?</p><Button size="lg" className={s.start} onClick={()=>completed.length===5?setScreen("done"):go(pending>=0?pending:0)}><Rocket size={20}/>{completed.length?"Continue stargazing":"Start the star party!"}<ArrowRight size={18}/></Button><div className={s.heroStats}><span>🌌 Five starry puzzles</span><span>📓 Observation journal</span><span>🏅 New award</span></div></div></section>
 <section className={s.introBlock}><img src={art.observatory} alt="Luna, Nova, Orbit and Captain Cosmo at the safe space observatory under stars"/><div><span className={s.sectionTag}>A COZY NIGHT OF SCIENCE</span><h2>Shhh... the stars are calling!</h2><FriendChat who="orbit" line="Can you see all those sparkles? Let's discover why some stars disappear behind city lights!"/><p>No telescope or outdoor trip needed to play. Follow the team through five playful simulations about real stargazing science.</p><Button onClick={()=>go(pending>=0?pending:0)}>Explore the night sky <ArrowRight size={17}/></Button></div></section>
 <section className={s.previews}><span className={s.sectionTag}>FIVE STARLIGHT MISSIONS</span><h2>Earn a star for every discovery!</h2><div>{clues.map((c,i)=><article key={c.short}><span>{icons[i]}</span><strong>{c.title}</strong><small>CLUE {i+1}</small></article>)}</div></section>
 </>}
 {screen==="play"&&<>
 <div className={s.back}><Button variant="ghost" onClick={()=>setScreen("intro")}><ArrowLeft size={17}/> Stargazing clubhouse</Button><span>✨ STAR PARTY IN PROGRESS</span></div>
 <div className={s.progress} aria-label={completed.length+" of five stargazing stars collected"}>{clues.map((c,i)=><div key={c.short} className={[s.progressItem,completed.includes(i)?s.progressWon:"",stage===i?s.progressCurrent:""].join(" ")}><span>{completed.includes(i)?"⭐":icons[i]}</span><small>{c.short}</small></div>)}</div>
 <div className={s.columns}><section className={s.game}><span className={s.chapter}>{clue.tag}</span><h1>{clue.title}</h1><Button variant="outline" className={s.cartoonBtn} onClick={()=>setComicOpen(true)}><Play size={16}/> View story moment</Button><FriendChat who={solved?"luna":clue.speaker} line={line}/>
 <div className={s.prompt}><Sparkles size={20}/><h2>{clue.task}</h2></div>
 <div className={s.visual}>
 {stage===0&&<div><div className={s.safeOptions}>
   <Button variant="outline" disabled={solved} onClick={()=>tryAgain("That place is not safe for our star party. Let's stay in a familiar supervised place.")}><span>🚦</span><strong>Busy street</strong><small>Traffic nearby</small></Button>
   <Button variant="outline" disabled={solved} onClick={win}><span>🔭</span><strong>Club observatory garden</strong><small>With Captain Cosmo</small></Button>
   <Button variant="outline" disabled={solved} onClick={()=>tryAgain("The adventure is safer together with a trusted grown-up in a familiar place.")}><span>🌲</span><strong>Unknown field</strong><small>Go by yourself</small></Button>
   </div><div className={s.safeCaption}>💜 Real stargazing is best planned safely with a trusted adult.</div></div>}
 {stage===1&&<div className={s.lightLab}><LightPollutionDemo lights={lights}/><div className={s.sliderPanel}><div className={s.lightReadout}><span>MOVE THE LIGHT LEVEL</span><strong>{lights}%</strong></div><Slider value={[lights]} min={0} max={100} step={1} disabled={solved} aria-label="Change nearby lights from bright to dark" onValueChange={v=>{const x=v[0]||0;setLights(x);if(x<=25)setDarkFound(true)}}/><div className={s.sliderEnds}><span>LOW LIGHT</span><span>BRIGHT LIGHT</span></div><p>{darkFound?"✨ Faint stars are visible in our model. Record your discovery!":"Move toward LOW LIGHT to see more of our pretend stars."}</p></div></div>}
 {stage===2&&<div><div className={s.colorLab}>
  <Button variant="outline" disabled={solved} className={[s.starColorChoice,s.starRed].join(" ")} aria-label="Select red star" onClick={()=>tryAgain("Red stars usually have cooler surfaces than blue stars. Try the other colors!")}><span className={s.ball}/><strong>RED STAR</strong><small>Warm-looking color</small></Button>
  <Button variant="outline" disabled={solved} className={[s.starColorChoice,s.starYellow].join(" ")} aria-label="Select yellow star" onClick={()=>tryAgain("Good observation! Many yellow stars are hot, but blue stars are generally hotter.")}><span className={s.ball}/><strong>YELLOW STAR</strong><small>Golden-looking color</small></Button>
  <Button variant="outline" disabled={solved} className={[s.starColorChoice,s.starBlue].join(" ")} aria-label="Select blue star" onClick={win}><span className={s.ball}/><strong>BLUE STAR</strong><small>Blue-white glow</small></Button>
 </div><div className={s.colorFooter}>A star's color can help astronomers estimate its surface temperature.</div></div>}
 {stage===3&&<div className={s.skyTime}><SkyClock time={skyTime}/><div className={s.sliderPanel}><div className={s.lightReadout}><span>MOVE THE SKY CLOCK</span><strong>{skyTime}%</strong></div><Slider min={0} max={100} step={1} value={[skyTime]} disabled={solved} aria-label="Change time from early evening to later night" onValueChange={v=>{const x=v[0]||0;setSkyTime(x);if(x>=80)setTimeFound(true)}}/><div className={s.sliderEnds}><span>EARLIER</span><span>LATER</span></div><p>{timeFound?"✨ Look how our illustrated stars shifted!":"Move the slider to see the sky's apparent change."}</p></div></div>}
 {stage===4&&<div className={s.journalPuzzle}><h3>📓 Captain Cosmo's Sky Journal</h3><p>Select three astronomy sights from the pretend sky scene. Record each one on a journal line.</p><div className={s.journalCards}>{skyObjectChoices.map(v=><Button variant="outline" key={v.id} disabled={solved||journal.includes(v.id)} onClick={()=>addSight(v.id)} aria-label={"Record "+v.name}><span>{v.emoji}</span><div><strong>{v.name}</strong><small>{v.note}</small></div></Button>)}</div><div className={s.journalEntries}>{[0,1,2].map(i=><div key={i}>{journal[i]?("⭐ "+(skyObjectChoices.find(v=>v.id===journal[i])?.name||"Recorded")):("☆ Journal observation "+(i+1)+" waiting...")}</div>)}</div></div>}
 </div>

 {stage===1&&!solved&&<Button className={s.action} disabled={!darkFound} onClick={win}><Check size={18}/> Record the faint stars</Button>}
 {stage===3&&!solved&&<Button className={s.action} disabled={!timeFound} onClick={win}><Check size={18}/> Record the sky's motion</Button>}
 {message&&!solved&&<div className={s.feedback} role="status">{message}</div>}
 {solved&&<StarCelebration key={"stargazing-reward-"+stage} friend={clue.speaker} message={clue.award+" — "+clue.fact}/>}
 <div className={s.actions}>{solved?<Button size="lg" className={s.action} onClick={next}>{stage===4?"Get my stargazing award!":"Next night-sky clue!"}<ArrowRight size={19}/></Button>:<><Button variant="outline" onClick={()=>setHint(h=>!h)}><Lightbulb size={17}/>{hint?"Hide hint":"Need a hint?"}</Button>{hint&&<div className={s.hint}>💡 {clue.hint}</div>}</>}</div>
 <div className={s.scienceTip}><span>🌙 STARGAZING NOTE</span><p>These playful diagrams show scientific ideas, not live sky positions. The stars you can see depend on your location, weather, season and time.</p></div>
 </section><aside className={s.journal}><div className={s.journalHead}><BookOpen size={21}/><h3>My stargazing notebook</h3><strong>{completed.length}/5</strong></div><p>Collect a star when you solve each night-sky clue.</p>{clues.map((c,i)=><div key={c.short} className={[s.clueEntry,completed.includes(i)?s.found:""].join(" ")}><span>{completed.includes(i)?"⭐":"✧"}</span><div><strong>{c.award}</strong><small>{completed.includes(i)?c.fact:"New discovery waiting"}</small></div></div>)}<div className={s.journalMascot}><Avatar who="nova"/><strong>Beep! Your curiosity is brighter than the stars!</strong></div></aside>
 </div>
 </>}
 {screen==="done"&&<section className={s.finish}><div className={s.confetti}>🌟 ⭐ ✨ ⭐ 🌟</div><div className={s.cast}><Avatar who="luna" large/><Avatar who="nova" large/><Avatar who="orbit" large/></div><span className={s.sectionTag}>MISSION COMPLETE!</span><h1>You're a <em>Stargazing Detective!</em></h1><p>You've planned a safe star party, explored light pollution, studied star colors, watched the sky change, and filled your first observation journal.</p><SahyamAwardPreview award={CERTIFICATE}/><div className={s.finishButtons}><AwardPdfButton award={CERTIFICATE}/><Button variant="outline" onClick={()=>setResetDialog(true)}><RotateCcw size={18}/> Play again</Button><Button variant="outline" asChild><Link to="/episode-5"><Rocket size={18}/> Play Episode 5</Link></Button><Button variant="outline" asChild><Link to="/activity-pack"><Printer size={18}/> Activity pack</Link></Button><Button variant="outline" asChild><Link to="/"><ArrowLeft size={17}/> All adventures</Link></Button></div><p className={s.finishNote}>The game works indoors and does not require a nighttime outing. If you ever try real stargazing, choose a safe familiar place and go with a trusted adult. Never look directly at the Sun through a telescope or binoculars.</p></section>}
 </main><footer className={s.footer}><span>⭐ Luna & Nova Space Adventures</span><span>A curious explorer can find wonders everywhere.</span></footer>
 {comicOpen&&screen==="play"&&<StargazingComicScene key={"stargazing-scene-"+stage} stage={stage} onClose={()=>{setComicOpen(false);setSeenScenes(prev=>prev.includes(stage)?prev:[...prev,stage])}}/>}
 {resetDialog&&<div className={s.overlay} role="dialog" aria-modal="true" aria-label="Restart stargazing episode"><div><h2>Explore the stars again?</h2><p>This will reset your Episode 4 stars on this device.</p><Button onClick={reset}>Yes, let's play again!</Button><Button variant="outline" onClick={()=>setResetDialog(false)}>Not yet</Button></div></div>}
 </div>;
}
