import {AwardPdfButton} from "../components/AwardPdfButton";
import {SahyamAwardPreview} from "../components/SahyamAwardPreview";
const CERTIFICATE={"title":"Super Space Detective","episode":"Where Did Nova Go? - The Moon Mystery","achievement":"Five lunar clues completed","stars":"5 / 5 stars","filename":"Sahyam-Super-Space-Detective"};
import React, {useEffect, useState} from "react";
import {Link} from "react-router-dom";
import {Button} from "../components/Button";
import {MoonOrbitLab} from "../components/MoonOrbitLab";
import {FarSideLab} from "../components/FarSideLab";
import {RelayLab} from "../components/RelayLab";
import {ReportLab} from "../components/ReportLab";
import {ComicScene} from "../components/MoonMiniGames";
import {StarCelebration} from "../components/SpaceStoryScenes";
import {ArrowLeft, ArrowRight, BookOpen, Check, CircleHelp, Home, Lightbulb, Moon, Printer, RotateCcw, Rocket, Sparkles, Star, Volume2, VolumeX, WandSparkles, Play, ShieldCheck, Heart, Sun, Satellite, RadioTower, Telescope, ChevronRight, GraduationCap, X, Speaker} from "lucide-react";
import s from "./_index.module.css";
import {playGameSound,playGameEffect} from "../helpers/gameAudio";
import {AdventureMap} from "../components/AdventureMap";
import {HowToPlayGuide,GUIDE_STORAGE_KEY} from "../components/HowToPlayGuide";

const art = {
  luna:"/_cdn/static/66eb3b3a-87be-436a-98bd-e087713b59a1.webp",
  nova:"/_cdn/static/56f312d5-e236-4f70-af15-0d82e072097e.webp",
  orbit:"/_cdn/static/5a8f615c-691a-4458-8d90-d06854c02b99.webp",
  cosmo:"/_cdn/static/687549f2-b1a6-4b30-9266-2600e76fe99d.webp",
  hero:"/_cdn/static/d35e827c-90db-4d38-98f5-506b70ab89c8.webp",
  moon:"/_cdn/static/a5121d7b-7099-4c80-8ecf-31bbeeeed321.webp"
} as const;
type FriendName = "luna" | "nova" | "orbit" | "cosmo";
type Mode = "home" | "play" | "win" | "adults";
const friends:{id:FriendName;name:string;role:string;intro:string}[] = [
  {id:"luna",name:"Luna",role:"Brave space explorer",intro:"Let's discover it together!"},
  {id:"nova",name:"Nova",role:"Little rover friend",intro:"Beep beep! I'm ready!"},
  {id:"orbit",name:"Orbit",role:"Silly star sidekick",intro:"Every star has a story!"},
  {id:"cosmo",name:"Captain Cosmo",role:"Mission guide",intro:"Astro Detectives, we need you!"}
];
const missions=[
  {
    title:"Find our Moon!", label:"Look up!", narrator:"luna" as FriendName,
    story:"Nova was exploring the Moon. First, can you point to the Moon for me?",
    prompt:"Tap the Moon!",
    choices:[{id:"moon",name:"The Moon",note:"Earth's space buddy",icon:"🌙"},{id:"earth",name:"Earth",note:"Our home planet",icon:"🌍"},{id:"sun",name:"The Sun",note:"Our very own star",icon:"☀️"}],
    correct:"moon",
    hint:"It's the rocky world that travels around Earth.",
    wrong:"That's another space object! Try spotting Earth's moon.",
    solved:"Moon spotted! 🌙 It travels around Earth. You're an amazing detective!",
    fact:"The Moon is Earth's natural satellite. It orbits our planet.",
    badge:"Moon Spotter"
  },
  {
    title:"Moon Shape Magic!",label:"Follow the light!",narrator:"orbit" as FriendName,
    story:"Orbit thinks someone is changing the Moon's shape. Silly Orbit! Let's solve the puzzle.",
    prompt:"Move the Moon around Earth. Copy Luna's Moon photos, then test Orbit's big idea.",
    choices:[{id:"light",name:"We see different sunlit parts",note:"As the Moon goes around Earth",icon:"🌗"},{id:"shadow",name:"Earth's shadow covers it nightly",note:"Every single night",icon:"🌘"},{id:"shape",name:"It changes its real shape",note:"From round to crescent",icon:"🧩"}],
    correct:"light",
    hint:"The Sun always lights the half of the Moon that faces it. How much of that bright half can Luna see from Earth?",
    wrong:"Good thinking! But the Moon doesn't change shape. Try thinking about sunlight.",
    solved:"You cracked the light puzzle! The Moon stays round, but our view of its lit half changes.",
    fact:"Moon phases show different portions of its sunlit half. Earth's shadow causes eclipses, not normal phases.",
    badge:"Light Detective"
  },
  {
    title:"The Moon's Secret Side!",label:"Look around!",narrator:"luna" as FriendName,
    story:"Orbit found Nova's tracks. They lead around the Moon. Which side has Nova reached?",
    prompt:"Find out how the Moon spins, then check if Nova's side is really dark.",
    choices:[{id:"near",name:"Near side",note:"Mostly faces Earth",icon:"🌎"},{id:"far",name:"Far side",note:"Faces away from Earth",icon:"🌕"}],
    correct:"far",
    hint:"Watch the blue dot. It marks the Moon's face. Which spin keeps it pointing at Earth for the whole trip?",
    wrong:"That's the side that faces Earth! Let's look behind the Moon.",
    solved:"Found the clue! Nova has reached the far side. It still gets sunshine!",
    fact:"The Moon's far side faces away from Earth. It gets sunlight and darkness just like the near side.",
    badge:"Moon Mapper"
  },
  {
    title:"Help Our Signal!",label:"Fix the connection!",narrator:"cosmo" as FriendName,
    story:"Uh-oh! The Moon is in the way of Earth's radio messages to Nova. Can you make a signal bridge?",
    prompt:"Test the straight path, then park a relay spacecraft where Earth and Nova can both see it.",
    choices:[{id:"direct",name:"Straight through the Moon",note:"A direct radio signal",icon:"📻"},{id:"relay",name:"A relay spacecraft",note:"A space messenger",icon:"🛰️"},{id:"torch",name:"A super-bright flashlight",note:"Shine from Earth",icon:"🔦"}],
    correct:"relay",
    hint:"Radio travels in straight lines. Put the relay somewhere you could draw a straight line to Earth AND to Nova without touching the Moon.",
    wrong:"Oh, the Moon still gets in the way! Try a space messenger.",
    solved:"Beep beep! A space relay passes the message to Nova. It works!",
    fact:"A correctly positioned relay spacecraft can connect Earth with a rover on the Moon's far side.",
    badge:"Signal Saver"
  },
  {
    title:"The Big Space Reveal!",label:"Mystery solved!",narrator:"luna" as FriendName,
    story:"All our clues fit! What really happened to Nova? It's time to tell Captain Cosmo.",
    prompt:"Bust today's myths, then write your detective report with real evidence.",
    choices:[{id:"hide",name:"Nova was hiding",note:"A game of space hide-and-seek",icon:"🙈"},{id:"cold",name:"The Moon turned off every radio",note:"Because it became cold",icon:"❄️"},{id:"answer",name:"The Moon blocked the signal",note:"A relay helps us reach Nova",icon:"✨"}],
    correct:"answer",
    hint:"Think back to your experiments: what happened when you sent a message straight at Nova?",
    wrong:"It's a mystery, but not magic! Think about where Nova drove.",
    solved:"HOORAY! Nova is safe. The Moon blocked the direct signal, and your relay helped us reconnect!",
    fact:"The rover was behind the Moon, so Earth could not contact it directly. A suitable relay provides another path.",
    badge:"Official Astro Detective"
  }
] as const;


function Friend({who,size="medium",mood="idle"}:{who:FriendName;size?:"tiny"|"small"|"medium"|"big";mood?:"idle"|"happy"|"thinking"}){
  const f=friends.find(x=>x.id===who)!;
  return <div className={[s.friend,s["friend_"+size],s["mood_"+mood]].join(" ")} title={f.name}>
    <img src={art[who]} alt={f.name+" cartoon character"} />
  </div>;
}
function Bubble({who,children,mood="idle"}:{who:FriendName;children:React.ReactNode;mood?:"idle"|"happy"|"thinking"}){
  const f=friends.find(x=>x.id===who)!;
  return <div className={s.bubbleRow}><Friend who={who} size="small" mood={mood}/><div className={s.bubble}><strong>{f.name} says...</strong><p>{children}</p></div></div>;
}
function MoonPhases(){
  const phases=[{name:"New",style:"new"},{name:"Crescent",style:"crescent"},{name:"Quarter",style:"quarter"},{name:"Full",style:"full"}];
  const [current,setCurrent]=useState(2);
  return <div className={s.phaseExplorer}><div className={s.phaseLabel}><Sun size={18}/> Sunlight makes the Moon glow. Tap a phase!</div><div className={s.phaseRow}>{phases.map((p,i)=><Button key={p.name} variant="outline" onClick={()=>setCurrent(i)} className={[s.phaseButton,i===current?s.phaseSelected:""].join(" ")} aria-pressed={i===current}><span className={[s.phaseDisk,s["phase_"+p.style]].join(" ")}/><strong>{p.name}</strong></Button>)}</div><div className={s.phaseCaption}>You're viewing the <strong>{phases[current].name.toLowerCase()} Moon</strong>. It's always the same round Moon!</div></div>;
}
function MoonSides({onPick}:{onPick:(which:string)=>void}){
  return <div className={s.moonSides}><div className={s.moonSidesOrb}><span className={s.moonSideDimple}/><span className={s.moonSideDimple2}/></div><div className={s.earthMarker}>🌍 <span>EARTH</span></div><div className={s.farMarker}>✨ <span>NOVA'S TRACKS?</span></div><Button variant="outline" className={s.nearButton} onClick={()=>onPick("near")}>NEAR SIDE</Button><Button variant="outline" className={s.farButton} onClick={()=>onPick("far")}>FAR SIDE</Button><div className={s.sideNote}>Tap a side to explore the clue!</div></div>;
}
function SignalMap({reconnected,onPick}:{reconnected:boolean;onPick:()=>void}){
  return <div className={s.signalMap}><div className={s.earthEmoji}>🌍<small>EARTH</small></div><div className={s.signalMoon}>🌕<small>MOON</small></div><div className={s.novaEmoji}>🤖<small>NOVA</small></div><div className={[s.signalArc,reconnected?s.connected:""].join(" ")}/><Button variant="ghost" className={[s.satellite,reconnected?s.satelliteActive:""].join(" ")} onClick={onPick} disabled={reconnected} aria-label="Tap the relay satellite">🛰️<span>RELAY</span></Button><p>{reconnected?"Hooray! The message goes around the Moon.":"Tap the relay spacecraft to send Nova a message!"}</p></div>;
}
function StarTrail({completed,active}:{completed:number[];active:number}){
  return <div className={s.starTrail} aria-label={completed.length+" of 5 clues solved"}>{missions.map((m,i)=><div key={m.title} className={[s.trailStation,completed.includes(i)?s.stationDone:"",i===active?s.stationActive:""].join(" ")}><span>{completed.includes(i)?<Star size={21} fill="currentColor"/>:<span>{i+1}</span>}</span><small>{["MOON","LIGHT","SIDE","SIGNAL","REVEAL"][i]}</small></div>)}</div>;
}
export default function LunaAndNova(){
  const [mode,setMode]=useState<Mode>("home");
  const [stage,setStage]=useState(0);
  const [completed,setCompleted]=useState<number[]>([]);
  const [guess,setGuess]=useState("");
  const [hint,setHint]=useState(false);
  const [ready,setReady]=useState(false);
  const [restart,setRestart]=useState(false);
  const [guideOpen,setGuideOpen]=useState(false);
  const [guideStartsGame,setGuideStartsGame]=useState(false);
  const [comicOpen,setComicOpen]=useState(false);
  const [seenScenes,setSeenScenes]=useState<number[]>([]);
  const [episodeTwoStars,setEpisodeTwoStars]=useState(0);
  const [episodeThreeStars,setEpisodeThreeStars]=useState(0);
  const [episodeFourStars,setEpisodeFourStars]=useState(0);
  const [episodeFiveStars,setEpisodeFiveStars]=useState(0);
  useEffect(()=>{try{const data=JSON.parse(localStorage.getItem("luna-nova-ep1")||"null");if(data&&Array.isArray(data.completed)){const arr=data.completed.filter((n:unknown)=>typeof n==="number" && n>=0&&n<=4);setCompleted(arr);setStage(Math.max(0,Math.min(4,Number(data.stage)||0)));/* Keep the clubhouse as the landing page; completed players can open their award from the launch button. */}const second=JSON.parse(localStorage.getItem("luna-nova-episode-two")||"null");if(second&&Array.isArray(second.completed)){setEpisodeTwoStars(new Set(second.completed.filter((n:unknown)=>typeof n==="number" && n>=0 && n<5)).size)}const third=JSON.parse(localStorage.getItem("luna-nova-episode-three")||"null");if(third&&Array.isArray(third.completed)){setEpisodeThreeStars(new Set(third.completed.filter((n:unknown)=>typeof n==="number" && n>=0 && n<5)).size)}const fourth=JSON.parse(localStorage.getItem("luna-nova-episode-four")||"null");if(fourth&&Array.isArray(fourth.completed)){setEpisodeFourStars(new Set(fourth.completed.filter((n:unknown)=>typeof n==="number" && n>=0 && n<5)).size)}const fifth=JSON.parse(localStorage.getItem("luna-nova-episode-five")||"null");if(fifth&&Array.isArray(fifth.completed)){setEpisodeFiveStars(new Set(fifth.completed.filter((n:unknown)=>typeof n==="number"&&n>=0&&n<5)).size)}}catch{}setReady(true)},[]);
  useEffect(()=>{if(!ready)return;try{localStorage.setItem("luna-nova-ep1",JSON.stringify({completed,stage,finished:mode==="win"}));}catch{}},[completed,stage,mode,ready]);
  const solved=completed.includes(stage);
  const correct=missions[stage].correct;
  const wrong=!!guess && guess!==correct && !solved;
  const resume=missions.findIndex((_,i)=>!completed.includes(i));
  function start(){goStage(resume<0?4:resume)}
  function beginWithGuide(){
    if(completed.length===5){setMode("win");return}
    let seen=false;try{seen=localStorage.getItem(GUIDE_STORAGE_KEY)==="1"}catch{}
    if(seen){start();return}
    setGuideStartsGame(true);setGuideOpen(true);
  }
  function openGuide(){setGuideStartsGame(false);setGuideOpen(true)}
  function finishGuide(){try{localStorage.setItem(GUIDE_STORAGE_KEY,"1")}catch{}setGuideOpen(false);if(guideStartsGame)start()}
  function goStage(n:number){setStage(n);setMode("play");setGuess("");setHint(false);setComicOpen(!seenScenes.includes(n)&&!completed.includes(n));window.scrollTo({top:0,behavior:"smooth"})}
  function choose(id:string){if(solved)return;setGuess(id);if(id===correct){setCompleted(c=>Array.from(new Set([...c,stage])).sort());playGameSound(true)}else playGameSound(false)}
  function advance(){if(stage===4){playGameEffect("applause");setMode("win");window.scrollTo({top:0,behavior:"smooth"})}else goStage(stage+1)}
  function reset(){setCompleted([]);setStage(0);setGuess("");setHint(false);setRestart(false);setComicOpen(false);setSeenScenes([]);setMode("home");try{localStorage.removeItem("luna-nova-ep1")}catch{}}
  const active=missions[stage];
  return <div className={s.app}>
    <title>Luna & Nova Space Adventures | Free Astronomy Games for Kids</title>
    <meta name="description" content="Explore five free interactive astronomy adventures for kids ages 7–11. Learn about the Moon, exoplanets, constellations, stargazing and telescopes with Luna and Nova." />
    <meta property="og:title" content="Luna & Nova Space Adventures — Free Astronomy Games for Kids" />
    <meta property="og:description" content="Join Luna, Nova and friends in five free, interactive space science mysteries for children, parents and classrooms." />
    <div className={s.starField} aria-hidden="true">✦ <i>✧</i> ✴ <i>✳</i></div>
    <header className={s.header}><div className={s.headerInner}>
      <Button variant="ghost" className={s.brand} onClick={()=>setMode("home")} aria-label="Back to the Astro Clubhouse"><span className={s.brandIcon}>⭐</span><span>Luna <em>&</em> Nova<small>SPACE ADVENTURES</small></span></Button>
      <div className={s.nav}>{mode==="home"&&<a className={s.mapNav} href="#adventure-map"><Rocket size={16} aria-hidden="true"/> Adventure map</a>}<Button variant="ghost" className={s.navAbout} onClick={()=>{setMode("adults");window.scrollTo(0,0)}}><GraduationCap size={17}/> For grown-ups</Button></div>
    </div></header>
    <main className={s.main}>
    {mode==="home"&&<>
      <section className={s.hero}>
        <div className={s.heroArt} style={{backgroundImage:"url("+art.hero+")"}} />
        <div className={s.heroTint}/>
        <div className={s.heroText}>
          <span className={s.episodePill}>🚀 FREE INTERACTIVE ASTRONOMY GAME FOR KIDS</span>
          <h1>Explore Space.<br/><em>Play Games.</em><br/>Discover Science!</h1>
          <p>Join Luna, Nova and their friends! Play <strong>five space adventures</strong>, solve fun science mysteries, collect stars and earn your awards.</p>
          <div className={s.heroActions}><Button size="lg" className={s.primaryCTA} onClick={beginWithGuide}><Rocket size={22}/>{completed.length===5?"See your Moon award":completed.length?"Continue your adventure":"Play Your First Adventure"}<ArrowRight size={20}/></Button><button type="button" className={s.guideLink} onClick={openGuide}><CircleHelp size={18}/> How to Play</button></div>
          <div className={s.heroTiny}><span>⭐ 25 playful challenges</span><span>🪐 Five episodes</span><span>💜 Ages 7–11</span></div>
        </div>
        <div className={s.heroBubble}>Psst… where did<br/>Nova go? 👀</div>
      </section>
      <div className={s.marquee}><span>🌟 BIG CURIOSITY</span><b>✦</b><span>🌙 LITTLE DISCOVERIES</span><b>✦</b><span>🚀 AWESOME ADVENTURES</span><b>✦</b><span>🪐 REAL SPACE SCIENCE</span></div>
      <AdventureMap onMoonStart={beginWithGuide} stars={[completed.length,episodeTwoStars,episodeThreeStars,episodeFourStars,episodeFiveStars]}/>
      <section className={s.storyCard}>
        <div className={s.storyArt}><img src={art.moon} alt="Luna and Nova exploring a cheerful cartoon Moon"/></div>
        <div className={s.storyCopy}><span className={s.kicker}>TODAY'S BIG MYSTERY ✨</span><h2>Where did<br/><em>Nova go?</em></h2><p>Oh no! Nova drove behind the Moon, and the radio went quiet! Luna needs your help to find out why.</p><Button size="lg" onClick={beginWithGuide}>Help find Nova <ArrowRight size={18}/></Button></div>
      </section>

      <section className={s.spacePassport} aria-label="Your space detective progress">
        <div className={s.passportIntro}><span>⭐ YOUR SPACE PASSPORT</span><h2>Collect all twenty-five cosmic stars!</h2><p>Every clue you solve earns one star. Your progress stays saved in this browser.</p></div>
        <div className={s.passportStats}>
          <div className={s.passportCount}><strong>{completed.length+episodeTwoStars+episodeThreeStars+episodeFourStars+episodeFiveStars}<small>/25</small></strong><span>STARS COLLECTED</span></div>
          <div className={s.passportBar} role="progressbar" aria-valuenow={completed.length+episodeTwoStars+episodeThreeStars+episodeFourStars+episodeFiveStars} aria-valuemax={25} aria-valuemin={0} aria-label="Combined space detective stars">{Array.from({length:25},(_,i)=><span key={i} className={i<completed.length+episodeTwoStars+episodeThreeStars+episodeFourStars+episodeFiveStars?s.passportEarned:""}>{i<completed.length+episodeTwoStars+episodeThreeStars+episodeFourStars+episodeFiveStars?"★":"☆"}</span>)}</div>
          <div className={s.passportMissions}><span>🌙 Moon mystery <strong>{completed.length}/5</strong></span><span>🪐 Invisible planet <strong>{episodeTwoStars}/5</strong></span><span>🌌 Star map <strong>{episodeThreeStars}/5</strong></span><span>🌙 Stargazing <strong>{episodeFourStars}/5</strong></span><span>🔭 Telescope Lab <strong>{episodeFiveStars}/5</strong></span></div>
        </div>
      </section>
      <div className={s.activityBanner}><div><span>🖍️</span><div><strong>Free Space Detective Activity Pack</strong><p>Worksheets for all five missions, printable stickers and a grown-up science guide.</p></div></div><Button variant="outline" asChild><Link to="/activity-pack"><Printer size={18}/> Open printables <ArrowRight size={17}/></Link></Button></div>
      <section className={s.friendsSection}><div className={s.sectionTop}><span className={s.kicker}>MEET YOUR SPACE CREW</span><h2>Friends make space more fun! <span>💫</span></h2><p>Every great adventure starts with a little teamwork.</p></div><div className={s.friendsGrid}>{friends.map((f,i)=><article className={[s.friendCard,s["friendColor"+i]].join(" ")} key={f.id}><Friend who={f.id} size="big"/><div className={s.friendTag}>{f.role}</div><h3>{f.name}</h3><p>“{f.intro}”</p></article>)}</div></section>
      <section className={s.howSection}><div><span className={s.kicker}>HOW THE ADVENTURE WORKS</span><h2>Play. Discover.<br/><em>Be a space hero!</em></h2></div><div className={s.steps}><div><span>🔎</span><strong>Spot clues</strong><small>Explore and tap on space surprises</small></div><div><span>🌟</span><strong>Earn stars</strong><small>Find a star after every puzzle</small></div><div><span>🏅</span><strong>Get your badge</strong><small>Save the day and print your award</small></div></div></section>
      <div className={s.homeEnd}><Bubble who="cosmo">Astro Detective, are you ready? Nova is counting on your curiosity!</Bubble><Button size="lg" className={s.primaryCTA} onClick={beginWithGuide}>Start the adventure <Rocket size={19}/></Button></div>
    </>}
    {mode==="play"&&<>
      <div className={s.playHeading}><Button variant="ghost" onClick={()=>setMode("home")}><ArrowLeft size={18}/> Clubhouse</Button><span className={s.playEpisode}>🌙 WHERE DID NOVA GO? · EPISODE 01</span></div>
      <StarTrail completed={completed} active={stage}/>
      <div className={s.playLayout}>
        <section className={s.gameCard}>
          <div className={s.levelBadge}>🚀 CLUE {stage+1} OF 5 <span>· {active.label}</span></div>
          <h1>{active.title}</h1>
          <Button variant="outline" className={s.watchScene} onClick={()=>setComicOpen(true)}><Play size={16}/> View story moment</Button>
          <Bubble who={solved?"luna":active.narrator} mood={solved?"happy":wrong?"thinking":"idle"}>{solved?active.solved:wrong?active.wrong:active.story}</Bubble>
          
          <div className={s.prompt}><Star size={23} fill="currentColor"/><h2>{active.prompt}</h2></div>
          <div className={s.playVisual}>
            {stage===0&&<div className={s.planetScene}><span className={s.planetSpark1}>✦</span><span className={s.planetSpark2}>✧</span><Button variant="ghost" className={s.sunPlanet} onClick={()=>choose("sun")} disabled={solved} aria-label="Select the Sun">☀️</Button><Button variant="ghost" className={s.earthPlanet} onClick={()=>choose("earth")} disabled={solved} aria-label="Select the Earth">🌍</Button><Button variant="ghost" className={s.moonPlanet} onClick={()=>choose("moon")} disabled={solved} aria-label="Select the Moon">🌙</Button><small>Tap the space objects to find the Moon!</small></div>}
            {stage===1&&<MoonOrbitLab key="moon-phase" solved={solved} onSolve={()=>choose("light")} onTry={()=>{playGameSound(false)}}/>}
            {stage===2&&<FarSideLab key="moon-far" solved={solved} onSolve={()=>choose("far")} onTry={()=>{playGameSound(false)}}/>}
            {stage===3&&<RelayLab key="moon-relay" solved={solved} onSolve={()=>choose("relay")} onTry={()=>{playGameSound(false)}}/>}
            {stage===4&&<ReportLab key="moon-report" solved={solved} onSolve={()=>choose("answer")} onTry={()=>{playGameSound(false)}}/>}
          </div>

          {stage===0&&<div className={s.tapReminder}>👆 Tap the Moon in the picture above to unlock your first star!</div>}
          {wrong&&<div className={s.tryAgain} role="alert">💜 No worries! Great detectives try again.</div>}
          {solved&&<StarCelebration key={"moon-reward-"+stage} friend={stage===1?"orbit":stage===3?"cosmo":"luna"} message={active.badge+" — "+active.fact}/>}
          <div className={s.gameActions}>{!solved?<><Button variant="outline" onClick={()=>setHint(v=>!v)}><Lightbulb size={18}/>{hint?"Hide hint":"Need a little hint?"}</Button>{hint&&<div className={s.hint}>💡 {active.hint}</div>}</>:<Button size="lg" className={s.nextCTA} onClick={advance}>{stage===4?"Hooray! See my badge!":"On to the next clue!"}<ArrowRight size={20}/></Button>}</div>
        </section>
        <aside className={s.sideCard}><div className={s.sideTitle}><BookOpen size={22}/><h3>My clue book</h3><span>{completed.length}/5</span></div><p>Your discoveries go here! Collect all five star clues.</p><div className={s.clueList}>{missions.map((m,i)=><div key={m.title} className={[s.clueRow,completed.includes(i)?s.clueFound:""].join(" ")}><span>{completed.includes(i)?"⭐":"✧"}</span><div><strong>{m.badge}</strong><small>{completed.includes(i)?m.fact:"Not found yet"}</small></div></div>)}</div><div className={s.sideFriend}><Friend who="orbit" size="small"/><p>Every big scientist started by asking little questions!</p></div></aside>
      </div>
    </>}
    {mode==="win"&&<section className={s.winPage}>
      <div className={s.confetti} aria-hidden="true">✦ 🌟 ✨ ⭐ ✧ 🌈 ✦ ⭐ ✨</div>
      <div className={s.winFriends}><Friend who="luna" size="big" mood="happy"/><Friend who="nova" size="big" mood="happy"/><Friend who="orbit" size="big" mood="happy"/></div>
      <span className={s.kicker}>THE BIG SPACE REVEAL!</span>
      <h1>We found <em>NOVA!</em></h1>
      <p>Hooray, Astro Detective! The Moon blocked Nova's direct radio path. A relay spacecraft helped the message get through. You solved it with science!</p>
      <SahyamAwardPreview award={CERTIFICATE}/><div className={s.winButtons}><AwardPdfButton award={CERTIFICATE}/><Button variant="outline" size="lg" onClick={()=>setRestart(true)}><RotateCcw size={18}/> Play again</Button><Button variant="primary" size="lg" asChild><Link to="/episode-2"><Rocket size={18}/> Play Episode 2</Link></Button><Button variant="ghost" size="lg" onClick={()=>setMode("home")}><Home size={18}/> Back to clubhouse</Button></div>
    </section>}
    {mode==="adults"&&<section className={s.parentPage}>
      <Button variant="ghost" onClick={()=>setMode("home")}><ArrowLeft size={18}/> Back to the clubhouse</Button>
      <span className={s.kicker}>FOR PARENTS & EDUCATORS</span><h1>Playful learning.<br/><em>Real astronomy.</em></h1>
      <p className={s.parentIntro}>Luna & Nova Space Adventures includes five interactive astronomy missions for children approximately 7–11 years old. Children can play every episode without creating an account or providing personal information.</p>
      <div className={s.parentGrid}><article><span>🌕</span><h2>Episode 1 · The Moon</h2><p>Moon phases, the lunar far side, and radio signals needing line of sight or a relay.</p></article><article><span>🪐</span><h2>Episode 2 · Exoplanets</h2><p>Simulated transits, brightness curves, repeating patterns and evidence-based reports.</p></article><article><span>🌌</span><h2>Episode 3 · Constellations</h2><p>Star patterns, Orion's Belt, Southern Cross, perspective and asterisms.</p></article><article><span>🌙</span><h2>Episode 4 · Stargazing</h2><p>Light pollution, star colors, apparent sky motion and observation journals.</p></article><article><span>🔭</span><h2>Episode 5 · Telescopes</h2><p>Objective lenses and mirrors, eyepieces and mounts, focusing, aperture and safe nighttime targets.</p></article><article><span>💜</span><h2>Safe, independent play</h2><p>No child accounts, social messaging, or in-game advertising. Progress stays in this browser. Simulations are illustrative. Dialogue is shown as text; music and game sounds are optional and can be controlled separately. Never aim optical instruments at the Sun.</p></article></div>
      <div className={s.parentBottom}><h2>Ready for a little science adventure?</h2><Button size="lg" onClick={beginWithGuide}>Play Episode 1 <Rocket size={18}/></Button><Button size="lg" variant="outline" asChild><Link to="/episode-2">Play Episode 2 <ArrowRight size={18}/></Link></Button><Button size="lg" variant="outline" asChild><Link to="/episode-3">Play Episode 3 <ArrowRight size={18}/></Link></Button><Button size="lg" variant="outline" asChild><Link to="/episode-4">Play Episode 4 <ArrowRight size={18}/></Link></Button><Button size="lg" variant="outline" asChild><Link to="/episode-5">Play Episode 5 <ArrowRight size={18}/></Link></Button><Button size="lg" variant="outline" asChild><Link to="/activity-pack">Activity pack <Printer size={18}/></Link></Button></div>
    </section>}
    </main>
    {comicOpen&&mode==="play"&&<ComicScene key={"scene-"+stage} stage={stage} onClose={()=>{setComicOpen(false);setSeenScenes(old=>old.includes(stage)?old:[...old,stage])}}/>}
    {guideOpen&&<HowToPlayGuide onClose={finishGuide} onContinue={finishGuide} continueLabel={guideStartsGame?"Got it! Start the mission":"Got it! Let's explore"}/>}
    {restart&&<div className={s.modalBackdrop} role="dialog" aria-modal="true" aria-label="Restart game"><div className={s.modal}><Button variant="ghost" className={s.closeModal} onClick={()=>setRestart(false)}><X size={18}/></Button><h2>Another space adventure?</h2><p>We'll clear your stars from this browser so you can play the five clues again.</p><div><Button onClick={reset}>Yes, let's play!</Button><Button variant="outline" onClick={()=>setRestart(false)}>Not yet</Button></div></div></div>}
    <div className={s.footer}><span>⭐ Luna & Nova Space Adventures</span><span>Made for curious little explorers · Original characters · Real astronomy</span></div>
  </div>;
}
