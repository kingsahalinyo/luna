import {AwardPdfButton} from "../components/AwardPdfButton";
import {SahyamAwardPreview} from "../components/SahyamAwardPreview";
const CERTIFICATE={"title":"Telescope Detective","episode":"The Great Telescope Lab","achievement":"Five telescope activities completed","stars":"5 / 5 stars","filename":"Sahyam-Telescope-Detective"};
import React,{useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {Button} from "../components/Button";
import {Slider} from "../components/Slider";
import {ArrowLeft,ArrowRight,BookOpen,Check,Lightbulb,Printer,RotateCcw,Rocket,Play,Volume2,VolumeX,Sparkles} from "lucide-react";
import {StarCelebration,TelescopeComicScene} from "../components/SpaceStoryScenes";
import {playGameSound,playGameEffect} from "../helpers/gameAudio";
import s from "./episode-5.module.css";
type Friend="luna"|"nova"|"orbit"|"cosmo";
type Screen="intro"|"play"|"done";
type Part="objective"|"eyepiece"|"mount";
const art={
cover:"/_cdn/static/bcfba3a7-a692-4111-82af-ccb5066518ab.webp",
lab:"/_cdn/static/99278a2b-7f48-4493-a932-f783bb4818fb.webp",
luna:"/_cdn/static/66eb3b3a-87be-436a-98bd-e087713b59a1.webp",
nova:"/_cdn/static/56f312d5-e236-4f70-af15-0d82e072097e.webp",
orbit:"/_cdn/static/5a8f615c-691a-4458-8d90-d06854c02b99.webp",
cosmo:"/_cdn/static/687549f2-b1a6-4b30-9266-2600e76fe99d.webp"
};
const clues=[
{short:"PARTS",name:"Build the Telescope!",tag:"🔧 CLUE 1 · TELESCOPE PARTS",voice:"nova" as Friend,
line:"Beep-beep! Captain Cosmo needs our help. Let's identify the three main parts of a simple telescope before we explore!",
task:"Tap the objective, eyepiece and mount to collect all three parts.",hint:"The objective collects light, the eyepiece is where you look, and the mount holds the telescope steady.",
fact:"A simple telescope uses an objective lens or mirror to gather light, an eyepiece to view the image, and a mount for support.",award:"Telescope Builder"},
{short:"OPTICS",name:"Lens or Mirror?",tag:"🔬 CLUE 2 · HOW TELESCOPES WORK",voice:"cosmo" as Friend,
line:"Astronomers use two common designs. A refractor collects light with a lens. A reflector collects light using a curved mirror!",
task:"Choose the correct light collector for each telescope design.",hint:"Refractor starts with a lens. Reflector starts with a mirror.",
fact:"Refracting telescopes use an objective lens; reflecting telescopes use an objective mirror. Both collect and focus light.",award:"Optics Explorer"},
{short:"FOCUS",name:"The Fuzzy Moon!",tag:"🌕 CLUE 3 · TURN THE FOCUS WHEEL",voice:"luna" as Friend,
line:"Wow! I see the Moon through our pretend telescope—but it's all blurry! Can you turn the focus wheel until the craters look clear?",
task:"Adjust the focus slider until the Moon looks sharp.",hint:"Try around the middle of the slider. Watch the craters!",
fact:"A telescope's focuser moves the eyepiece or detector to bring the image into focus. Sharpness is not the same as magnification.",award:"Moon Focus Master"},
{short:"APERTURE",name:"Collect More Starlight!",tag:"✨ CLUE 4 · APERTURE SCIENCE",voice:"orbit" as Friend,
line:"Hey! The tiny stars are faint. What happens if our pretend telescope has a bigger light-collecting opening?",
task:"Increase the simulated telescope aperture to reveal fainter stars.",hint:"Move the aperture slider toward the larger end.",
fact:"A wider telescope objective generally collects more light, helping astronomers observe fainter objects. More magnification alone does not guarantee a better view.",award:"Light Collector"},
{short:"TARGET",name:"Our First Moon Mission!",tag:"🏆 CLUE 5 · OBSERVE SAFELY",voice:"cosmo" as Friend,
line:"You're ready for a telescope mission! Choose a suitable night-sky target and tell us what a telescope actually does.",
task:"Choose a suitable target, then complete the telescope science report.",hint:"The Moon is a good nighttime target. Never point a telescope or binoculars at the Sun.",
fact:"A telescope gathers and focuses light. For this beginner adventure, observe the Moon at night; never aim a telescope at the Sun without specialized professional solar equipment and supervision.",award:"Official Telescope Detective"}
] as const;
const icons=["🔧","🔬","🌕","✨","🏆"];
function Avatar({who,large=false}:{who:Friend;large?:boolean}){return <span className={[s.avatar,large?s.largeAvatar:""].join(" ")}><img src={art[who]} alt={who+" cartoon space explorer"}/></span>}
function Chat({who,text}:{who:Friend;text:string}){return <div className={s.talk}><Avatar who={who}/><div className={s.speech}><strong>{who==="cosmo"?"Captain Cosmo":who==="luna"?"Luna":who==="nova"?"Nova":"Orbit"} says...</strong><p>{text}</p></div></div>}
function TelescopeDiagram(){return <svg viewBox="0 0 600 275" role="img" aria-label="Cartoon refracting telescope with large objective lens at front, eyepiece at back, and a supporting tripod mount" className={s.diagram}>
 <defs><linearGradient id="tubeFive" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#8de4f1"/><stop offset=".55" stopColor="#5063a8"/><stop offset="1" stopColor="#263477"/></linearGradient><linearGradient id="lensFive"><stop stopColor="#b5fcfb"/><stop offset=".5" stopColor="#4da7e4"/><stop offset="1" stopColor="#133c9b"/></linearGradient></defs>
 <rect width="600" height="275" fill="#332965"/><circle cx="485" cy="50" r="28" fill="#eee7cb"/><circle cx="491" cy="40" r="6" fill="#d6cbb6"/><circle cx="475" cy="60" r="9" fill="#d6cbb6"/>
 <g transform="rotate(-13 300 120)">
  <path d="M100 70 L455 64 L455 131 L100 141Z" fill="url(#tubeFive)" stroke="#d3ebff" strokeWidth="4"/>
  <rect x="434" y="53" rx="14" width="34" height="89" fill="#3b3577" stroke="#c3a8f8" strokeWidth="5"/>
  <ellipse cx="454" cy="99" rx="18" ry="44" fill="url(#lensFive)" stroke="#d8eaff" strokeWidth="4"/>
  <path d="M75 93 L100 92 L100 123 L75 120Z" fill="#5a418b" stroke="#e7d9ff" strokeWidth="4"/>
  <ellipse cx="73" cy="107" rx="12" ry="24" fill="#241944" stroke="#e7d9ff" strokeWidth="4"/>
  <path d="M280 142 L300 158 L325 141" stroke="#b7a1e7" strokeWidth="13" fill="none" strokeLinecap="round"/>
 </g>
 <g stroke="#d3c7ed" strokeWidth="11" fill="none" strokeLinecap="round"><path d="M302 153 L254 263"/><path d="M302 153 L353 263"/><path d="M302 153 L303 260"/></g>
 <g fill="#ffe39a" fontSize="13" fontWeight="900"><text x="26" y="37">EYEPIECE</text><path d="M89 47 L78 82" stroke="#ffe39a" strokeWidth="2"/><text x="375" y="23">OBJECTIVE</text><path d="M452 27 L452 45" stroke="#ffe39a" strokeWidth="2"/><text x="363" y="230">TRIPOD / MOUNT</text><path d="M360 218 L327 190" stroke="#ffe39a" strokeWidth="2"/></g>
 </svg>}
function FuzzyMoon({focus}:{focus:number}){const blur=Math.max(0,Math.abs(focus-54)-5)*.29;return <div className={s.focusSky}><div className={s.telescopeRound}><svg viewBox="0 0 340 270" role="img" aria-label="Simulated cratered Moon through a telescope with adjustable blur">
<defs><radialGradient id="moonFive" cx=".36" cy=".28" r=".9"><stop stopColor="#fff4cd"/><stop offset=".62" stopColor="#b9b9cb"/><stop offset="1" stopColor="#77768f"/></radialGradient></defs>
<rect width="340" height="270" fill="#211b4b"/>
<g style={{filter:"blur("+blur.toFixed(1)+"px)"}}>
<circle cx="170" cy="133" r="103" fill="url(#moonFive)" stroke="#d4d2e1" strokeWidth="2"/>
{[[120,75,20],[178,83,18],[212,152,28],[123,175,23],[166,187,14],[220,91,12],[110,124,11],[184,132,13]].map(([x,y,r],i)=><g key={i}><circle cx={x} cy={y} r={r} fill="#938e9d" opacity=".49"/><circle cx={x-2} cy={y-3} r={r*.69} fill="#bfbcc5" opacity=".5"/></g>)}
</g></svg></div><div className={s.focusStatus}>{blur<.2?"✨ SHARP IMAGE":blur<3?"🔎 GETTING CLEARER":"🌫️ STILL BLURRY"}</div><div className={s.simNote}>Illustrated focus model; not a real telescope image.</div></div>}
function ApertureView({aperture}:{aperture:number}){const stars=Array.from({length:45},(_,i)=>({x:8+(i*53)%84,y:6+(i*41)%78,need:60+(i*17)%141}));const visible=stars.filter(v=>v.need<=aperture).length;return <div className={s.apertureScene} role="img" aria-label={"Simplified telescope field showing "+visible+" visible stars as the objective diameter changes"}>
 <span className={s.apertureLabel}>🔭 MODEL VIEW · {visible} STARS VISIBLE</span><div className={s.apertureCircle} style={{width:(aperture/200*50+40)+"%",height:(aperture/200*50+40)+"%"}}/>
 {stars.map((v,i)=><span key={i} className={s.apertureStar} style={{left:v.x+"%",top:v.y+"%",opacity:aperture>=v.need?1:.05,fontSize:(i%5===0?17:10)+"px"}}>★</span>)}
 <div className={s.apertureBottom}>Larger objective → More light gathered</div>
 </div>}
export default function TelescopeEpisode(){
 const [screen,setScreen]=useState<Screen>("intro"),[stage,setStage]=useState(0),[completed,setCompleted]=useState<number[]>([]);
 const [pieces,setPieces]=useState<Part[]>([]),[opticsStep,setOpticsStep]=useState(0),[focus,setFocus]=useState(10),[aperture,setAperture]=useState(65);
 const [target,setTarget]=useState(false),[message,setMessage]=useState(""),[hint,setHint]=useState(false);
 const [resetDialog,setResetDialog]=useState(false),[comicOpen,setComicOpen]=useState(false),[seenStories,setSeenStories]=useState<number[]>([]),[loaded,setLoaded]=useState(false);
 useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem("luna-nova-episode-five")||"null");if(saved&&Array.isArray(saved.completed)){const valid=[...new Set(saved.completed.filter((x:unknown)=>typeof x==="number"&&x>=0&&x<5))] as number[];setCompleted(valid);setStage(Math.max(0,Math.min(4,Number(saved.stage)||0)))}}catch{}setLoaded(true)},[]);
 useEffect(()=>{if(loaded){try{localStorage.setItem("luna-nova-episode-five",JSON.stringify({stage,completed}))}catch{}}},[loaded,stage,completed]);
 const solved=completed.includes(stage),clue=clues[stage],pending=clues.findIndex((_,i)=>!completed.includes(i));
 function solvedClue(){if(solved)return;setCompleted(old=>old.includes(stage)?old:[...old,stage].sort((a,b)=>a-b));setMessage("");playGameSound(true)}
 function retry(t:string){setMessage(t);playGameSound(false)}
 function go(i:number){setStage(i);setScreen("play");setPieces([]);setOpticsStep(0);setFocus(10);setAperture(65);setTarget(false);setMessage("");setHint(false);setComicOpen(!completed.includes(i)&&!seenStories.includes(i));window.scrollTo({top:0,behavior:"smooth"})}
 function advance(){if(stage===4){playGameEffect("applause");setScreen("done");window.scrollTo({top:0,behavior:"smooth"})}else go(stage+1)}
 function reset(){setStage(0);setCompleted([]);setScreen("intro");setPieces([]);setMessage("");setResetDialog(false);setComicOpen(false);setSeenStories([]);try{localStorage.removeItem("luna-nova-episode-five")}catch{}}
 function collectPart(id:Part){if(solved||pieces.includes(id))return;const next=[...pieces,id];setPieces(next);setMessage("⭐ "+({objective:"Objective lens",eyepiece:"Eyepiece",mount:"Mount"} as const)[id]+" identified!");if(next.length===3)solvedClue()}
 function pickOptic(kind:"lens"|"mirror"){if(solved)return;const answer=opticsStep===0?"lens":"mirror";if(kind!==answer)return retry(opticsStep===0?"A refractor uses a lens. Try the curved glass lens!":"A reflector uses a mirror. Look for the reflecting surface.");if(opticsStep===0){setOpticsStep(1);setMessage("Correct! The refractor uses a lens. Next: the reflector.")}else solvedClue()}
 function moonTarget(kind:"moon"|"sun"|"lamp"){if(solved)return;if(kind==="sun")return retry("Never look at the Sun through a telescope or binoculars. Our mission uses a safe nighttime Moon target.");if(kind==="lamp")return retry("A streetlight is nearby, but we're learning to observe an astronomical target.");setTarget(true);setMessage("🌙 Good choice! Now finish the science report.")}
 const reply=solved?"You did it! "+clue.fact:message||clue.line;
 return <div className={s.app}>
 <header className={s.header}><nav className={s.nav}><Button variant="ghost" asChild className={s.brand}><Link to="/">⭐ <span>Luna <em>&</em> Nova<small>SPACE ADVENTURES</small></span></Link></Button><span className={s.navCenter}>🔭 EPISODE 05 · TELESCOPE LAB</span></nav></header>
 <main className={s.main}>
 {screen==="intro"&&<>
 <div className={s.back}><Button variant="ghost" asChild><Link to="/"><ArrowLeft size={17}/> All adventures</Link></Button><span>EPISODE FIVE · TELESCOPE SCIENCE</span></div>
 <section className={s.hero}><div className={s.heroArt} style={{backgroundImage:"url("+art.cover+")"}}/><div className={s.heroTint}/><div className={s.heroCopy}><span className={s.pill}>✨ NEW · EPISODE 05</span><h1>The Great<br/><em>Telescope Lab!</em></h1><p>Captain Cosmo has opened the observatory workshop! Help Luna, Nova and Orbit build a telescope, focus on the Moon and solve five light-powered mysteries.</p><Button size="lg" className={s.start} onClick={()=>completed.length===5?setScreen("done"):go(pending>=0?pending:0)}><Rocket size={19}/>{completed.length?"Continue telescope mission":"Enter the telescope lab!"}<ArrowRight size={18}/></Button><div className={s.heroStats}><span>🔭 Five hands-on clues</span><span>🌕 Virtual Moon</span><span>🏅 New award</span></div></div></section>
 <section className={s.introBlock}><img src={art.lab} alt="Luna, Nova, Orbit and Captain Cosmo exploring an illustrated telescope in the observatory"/><div><span className={s.sectionTag}>🔭 AN ASTRONOMY ADVENTURE</span><h2>How does a telescope reveal the universe?</h2><Chat who="cosmo" text="Welcome to the observatory! We'll discover how telescopes gather light and bring faraway objects into view."/><p>It's all playable on your screen—no real telescope needed. You'll learn to identify telescope parts, compare lenses and mirrors, focus the Moon and understand aperture.</p><Button onClick={()=>go(pending>=0?pending:0)}>Start the lab <ArrowRight size={17}/></Button></div></section>
 <section className={s.previews}><span className={s.sectionTag}>FIVE TELESCOPE CHALLENGES</span><h2>Discover, experiment and earn five stars</h2><div>{clues.map((x,i)=><article key={x.short}><span>{icons[i]}</span><strong>{x.name}</strong><small>CLUE {i+1}</small></article>)}</div></section>
 </>}
 {screen==="play"&&<>
 <div className={s.back}><Button variant="ghost" onClick={()=>{setScreen("intro")}}><ArrowLeft size={17}/> Telescope clubhouse</Button><span>🔭 OBSERVATORY MISSION</span></div>
 <div className={s.progress} aria-label={completed.length+" of five telescope stars earned"}>{clues.map((x,i)=><div key={x.short} className={[s.progressItem,completed.includes(i)?s.progressWon:"",stage===i?s.progressCurrent:""].join(" ")}><span>{completed.includes(i)?"⭐":icons[i]}</span><small>{x.short}</small></div>)}</div>
 <div className={s.columns}><section className={s.game}><span className={s.chapter}>{clue.tag}</span><h1>{clue.name}</h1><Button variant="outline" className={s.cartoonBtn} onClick={()=>setComicOpen(true)}><Play size={15}/> View story moment</Button><Chat who={solved?"luna":clue.voice} text={reply}/>
 <div className={s.prompt}><Sparkles size={20}/><h2>{clue.task}</h2></div>
 <div className={s.visual}>
 {stage===0&&<div className={s.partsLab}><TelescopeDiagram/><div className={s.partsOptions}>{([{id:"eyepiece",label:"Eyepiece",emoji:"👁️"},{id:"objective",label:"Objective lens",emoji:"🔍"},{id:"mount",label:"Tripod mount",emoji:"🔧"}] as const).map(v=><Button variant="outline" key={v.id} disabled={solved||pieces.includes(v.id)} onClick={()=>collectPart(v.id)}><span>{pieces.includes(v.id)?"✅":v.emoji}</span>{v.label}</Button>)}</div><p className={s.labCaption}>{pieces.length}/3 telescope parts identified</p></div>}
 {stage===1&&<div className={s.opticLab}><span className={s.opticTitle}>{opticsStep===0?"TELESCOPE A · REFRACTOR":"TELESCOPE B · REFLECTOR"}</span><p>{opticsStep===0?"Which part gathers the light in a refracting telescope?":"Which part gathers the light in a reflecting telescope?"}</p><div className={s.opticChoices}><Button variant="outline" disabled={solved} onClick={()=>pickOptic("lens")}><span className={s.opticEmoji}>🔎</span><strong>CURVED LENS</strong><small>Transparent curved glass</small></Button><Button variant="outline" disabled={solved} onClick={()=>pickOptic("mirror")}><span className={s.opticEmoji}>🪞</span><strong>CURVED MIRROR</strong><small>A reflective surface</small></Button></div><div className={s.labCaption}>Progress: {opticsStep}/2 designs identified</div></div>}
 {stage===2&&<div className={s.focusLab}><FuzzyMoon focus={focus}/><div className={s.sliderPanel}><div className={s.lightReadout}><span>TURN THE FOCUS WHEEL</span><strong>{focus}%</strong></div><Slider min={0} max={100} step={1} disabled={solved} value={[focus]} aria-label="Focus a blurry moon image" onValueChange={v=>setFocus(v[0]||0)}/><div className={s.sliderEnds}><span>TOO CLOSE</span><span>TOO FAR</span></div><p>{Math.abs(focus-54)<=5?"🌕 The cratered Moon looks sharp!":"Find the sweet spot where the lunar craters look clearest."}</p></div></div>}
 {stage===3&&<div className={s.apertureLab}><ApertureView aperture={aperture}/><div className={s.sliderPanel}><div className={s.lightReadout}><span>OBJECTIVE DIAMETER · MODEL</span><strong>{aperture} mm</strong></div><Slider min={50} max={200} step={1} disabled={solved} value={[aperture]} aria-label="Change telescope objective aperture diameter" onValueChange={v=>setAperture(v[0]||50)}/><div className={s.sliderEnds}><span>SMALLER</span><span>LARGER</span></div><p>{aperture>=160?"✨ More faint stars appear in the simulation.":"A wider objective gathers more light. Try a larger aperture!"}</p></div></div>}
 {stage===4&&<div className={s.targetLab}>{!target?<><span className={s.opticTitle}>CHOOSE A TELESCOPE TARGET</span><div className={s.targetOptions}><Button variant="outline" disabled={solved} onClick={()=>moonTarget("sun")}><span>☀️</span><strong>The Sun</strong><small>Unsafe without specialist equipment</small></Button><Button variant="outline" disabled={solved} onClick={()=>moonTarget("moon")}><span>🌕</span><strong>Nighttime Moon</strong><small>Good beginner target</small></Button><Button variant="outline" disabled={solved} onClick={()=>moonTarget("lamp")}><span>💡</span><strong>Streetlamp</strong><small>Not a space object</small></Button></div></>:<><div className={s.targetChosen}>🌕 Excellent! We chose the nighttime Moon.</div><h3>What does a telescope help us do?</h3><div className={s.finalChoices}><Button variant="outline" disabled={solved} onClick={()=>retry("A telescope cannot change the Moon's real size or move it closer. Try again!")}>Move the Moon closer to Earth</Button><Button disabled={solved} onClick={solvedClue}>Collect and focus light to reveal details</Button></div></>}</div>}
 </div>

 {stage===2&&!solved&&<Button className={s.action} disabled={Math.abs(focus-54)>5} onClick={solvedClue}><Check size={17}/> Lock the sharp focus</Button>}
 {stage===3&&!solved&&<Button className={s.action} disabled={aperture<160} onClick={solvedClue}><Check size={17}/> Record the aperture experiment</Button>}
 {message&&!solved&&<div className={s.feedback} role="status">{message}</div>}
 {solved&&<StarCelebration key={"telescope-reward-"+stage} friend={clue.voice} message={clue.award+" — "+clue.fact}/>}
 <div className={s.actions}>{solved?<Button className={s.action} size="lg" onClick={advance}>{stage===4?"See my telescope certificate!":"Next telescope clue!"}<ArrowRight size={19}/></Button>:<><Button variant="outline" onClick={()=>setHint(h=>!h)}><Lightbulb size={17}/>{hint?"Hide hint":"Need a hint?"}</Button>{hint&&<div className={s.hint}>💡 {clue.hint}</div>}</>}</div>
 <div className={s.scienceTip}><span>🔭 REAL TELESCOPE SAFETY</span><p>All activities are illustrations. Never look at the Sun through a telescope or binoculars; this game does not teach solar observation.</p></div>
 </section><aside className={s.journal}><div className={s.journalHead}><BookOpen size={21}/><h3>My telescope journal</h3><strong>{completed.length}/5</strong></div><p>Every working experiment adds another discovery to your science report.</p>{clues.map((c,i)=><div key={c.short} className={[s.clueEntry,completed.includes(i)?s.found:""].join(" ")}><span>{completed.includes(i)?"⭐":"✧"}</span><div><strong>{c.award}</strong><small>{completed.includes(i)?c.fact:"Still waiting to be explored"}</small></div></div>)}<div className={s.journalMascot}><Avatar who="orbit"/><strong>Observe, question, experiment!</strong></div></aside>
 </div>
 </>}
 {screen==="done"&&<section className={s.finish}><div className={s.confetti}>🌟 ✨ ⭐ ✨ 🌟</div><div className={s.cast}><Avatar who="luna" large/><Avatar who="nova" large/><Avatar who="orbit" large/></div><span className={s.sectionTag}>THE GREAT TELESCOPE MISSION</span><h1>You're a <em>Telescope Detective!</em></h1><p>Five experiments complete! You discovered telescope parts, lens and mirror designs, how to focus the Moon, how aperture helps, and how to choose a safe night-sky target.</p><SahyamAwardPreview award={CERTIFICATE}/><div className={s.finishButtons}><AwardPdfButton award={CERTIFICATE}/><Button variant="outline" onClick={()=>setResetDialog(true)}><RotateCcw size={18}/> Play again</Button><Button variant="outline" asChild><Link to="/"><ArrowLeft size={17}/> All adventures</Link></Button></div><p className={s.finishNote}>Telescope safety: never look at the Sun through a telescope or binoculars. Real equipment should be handled with a knowledgeable adult.</p></section>}
 </main><footer className={s.footer}><span>⭐ Luna & Nova Space Adventures</span><span>Explore the light. Discover the universe.</span></footer>
 {comicOpen&&screen==="play"&&<TelescopeComicScene key={"telescope-cartoon-"+stage} stage={stage} onClose={()=>{setComicOpen(false);setSeenStories(v=>v.includes(stage)?v:[...v,stage])}}/>}
 {resetDialog&&<div className={s.overlay} role="dialog" aria-modal="true" aria-label="Restart telescope episode"><div><h2>Begin another telescope adventure?</h2><p>This will clear your Episode 5 stars on this device.</p><Button onClick={reset}>Yes, explore again!</Button><Button variant="outline" onClick={()=>setResetDialog(false)}>Not yet</Button></div></div>}
 </div>;
}
