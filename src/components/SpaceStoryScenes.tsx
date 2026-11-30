import React, {useState} from "react";
import {Button} from "./Button";
import {ArrowRight,SkipForward,Star} from "lucide-react";
import s from "./SpaceStoryScenes.module.css";

type SpaceFriend="luna"|"nova"|"orbit"|"cosmo";
const portraits:Record<SpaceFriend,string>={
 luna:"/_cdn/static/66eb3b3a-87be-436a-98bd-e087713b59a1.webp",
 nova:"/_cdn/static/56f312d5-e236-4f70-af15-0d82e072097e.webp",
 orbit:"/_cdn/static/5a8f615c-691a-4458-8d90-d06854c02b99.webp",
 cosmo:"/_cdn/static/687549f2-b1a6-4b30-9266-2600e76fe99d.webp"
};
const names:Record<SpaceFriend,string>={luna:"Luna",nova:"Nova",orbit:"Orbit",cosmo:"Captain Cosmo"};
const episodes=[
 [
  {who:"cosmo",line:"Astro Detectives! Our telescope found a star with a strange little dip in its light."},
  {who:"orbit",line:"A secret shadow in space? Maybe a hidden planet! Let's investigate!"}
 ],
 [
  {who:"luna",line:"The star is shining, but something might be passing in front of it."},
  {who:"nova",line:"Beep beep! We need to test the starlight with our telescope."}
 ],
 [
  {who:"orbit",line:"I can move the tiny purple planet across our star. What happens to the light?"},
  {who:"luna",line:"Watch the brightness number and graph. Even a tiny change can be a clue!"}
 ],
 [
  {who:"nova",line:"My telescope saved three different light curves. Which one shows a dip?"},
  {who:"luna",line:"Think like a scientist. Look for light getting dimmer, then bright again."}
 ],
 [
  {who:"cosmo",line:"One dip does not prove there's a planet. We need to look for a pattern."},
  {who:"orbit",line:"Oh! If the planet goes around its star, maybe the dips will repeat!"}
 ],
 [
  {who:"luna",line:"Our clues point to a possible exoplanet. Can you help write the report?"},
  {who:"cosmo",line:"Remember: a repeating transit is evidence, not confirmation. Scientists keep checking!"}
 ]
] as const;
const scenes=[
 {tag:"THE SECRET STAR",title:"Something's hiding in the starlight",decor:"✦ 🌟 ✧"},
 {tag:"CLUE 01 · FIRST LIGHT",title:"A star, a planet, a mystery!",decor:"☀️ ⋆ ✨"},
 {tag:"CLUE 02 · STARLIGHT LAB",title:"The tiny planet test",decor:"🌟 🪐 ✦"},
 {tag:"CLUE 03 · THE TELESCOPE",title:"A picture of the light",decor:"🔭 ✧ ✦"},
 {tag:"CLUE 04 · REPEATING SIGNALS",title:"Wait... another dip!",decor:"✨ 🪐 ✨"},
 {tag:"CLUE 05 · FINAL REPORT",title:"Our biggest space discovery",decor:"🏆 🌟 ✦"}
];
export function ExoplanetComicScene({stage,onClose}:{stage:number;onClose:()=>void}){
 const [panel,setPanel]=useState(0);
 const safe=Math.max(0,Math.min(4,stage));
 const narrative=episodes[safe+1] as readonly {who:SpaceFriend,line:string}[];
 const current=narrative[panel];
 const other=narrative[1-panel];
 return <div className={s.backdrop} role="dialog" aria-modal="true" aria-label={"Episode two illustrated story "+(stage+1)}>
  <section className={s.scene} aria-live="polite">
   <div className={s.topbar}><span><Star size={17} fill="currentColor"/> LUNA & NOVA · CARTOON STORY</span><Button variant="ghost" size="sm" onClick={onClose}><SkipForward size={16}/> Skip story</Button></div>
   <div className={s.stage}>
    <div className={s.background}/>
    <div className={s.nebula}/>
    <span className={s.starA}>⭐</span><span className={s.starB}>✨</span><span className={s.starC}>⭐</span>
    <div className={s.sceneHeading}><small>{scenes[safe+1].tag}</small><h2>{scenes[safe+1].title}</h2></div>
    <div className={s.orbitPath} aria-hidden="true"><div className={s.miniWorld}/></div>
    <img className={s.heroFriend} key={current.who+"-"+panel} src={portraits[current.who]} alt={names[current.who]+" in the illustrated story"}/>
    <img className={s.supportFriend} key={other.who+"-"+panel} src={portraits[other.who]} alt={names[other.who]+" listening"}/>
    <div className={s.speech}>
      <strong>{names[current.who].toUpperCase()} SAYS...</strong>
      <p>{current.line}</p>
    </div>
   </div>
   <div className={s.controls}><span className={s.dots} aria-label={"Panel "+(panel+1)+" of 2"}>{panel===0?"● ○":"○ ●"}</span><Button onClick={()=>{panel===0?setPanel(1):onClose()}}>{panel===0?"Next moment":"Play this clue"}<ArrowRight size={18}/></Button></div>
  </section>
 </div>
}
const constellationScenes=[
 {tag:"01 · CONNECT THE STARS",title:"Draw your first star picture",lines:[{who:"orbit",line:"Captain Cosmo's star atlas lost its lines! Can you make your own star picture?"},{who:"luna",line:"Let's connect four glowing stars. Remember, we are drawing our own picture, not naming a real constellation yet."}]},
 {tag:"02 · FIND ORION",title:"The three-star secret",lines:[{who:"nova",line:"Beep beep! I found three bright stars in a row. Could they be Orion's Belt?"},{who:"cosmo",line:"Yes! The Belt's three stars are a famous pattern inside Orion. Tap all three."}]},
 {tag:"03 · SOUTHERN SKY",title:"The shining Southern Cross",lines:[{who:"luna",line:"Look! Four bright stars make a cross in the southern sky."},{who:"orbit",line:"Let's find the cross together. Its constellation is called Crux!"}]},
 {tag:"04 · CHANGE PERSPECTIVE",title:"Stars are farther than they look",lines:[{who:"cosmo",line:"Stars that look close together may be very far apart in space."},{who:"nova",line:"Beep beep! If we move our pretend spaceship, the picture can look completely different!"}]},
 {tag:"05 · THE FINAL ATLAS",title:"The Big Dipper's big secret",lines:[{who:"orbit",line:"I remember a bowl with a long handle in the night sky. Was that a constellation?"},{who:"luna",line:"It's the Big Dipper! Let's find it and learn why astronomers call it an asterism."}]}
] as const;
export function ConstellationComicScene({stage,onClose}:{stage:number;onClose:()=>void}){
 const [panel,setPanel]=useState(0);
 const safe=Math.max(0,Math.min(4,stage));
 const scene=constellationScenes[safe];
 const current=scene.lines[panel];
 const other=scene.lines[1-panel];
 return <div className={s.backdrop} role="dialog" aria-modal="true" aria-label={"Episode three illustrated story "+(stage+1)}>
 <section className={s.scene} aria-live="polite">
 <div className={s.topbar}><span><Star size={17} fill="currentColor"/> LUNA & NOVA · CARTOON STORY</span><Button variant="ghost" size="sm" onClick={onClose}><SkipForward size={16}/> Skip story</Button></div>
 <div className={s.stage}>
 <div className={[s.background,s.constellationBackground].join(" ")}/>
 <div className={s.nebula}/>
 <span className={s.starA}>⭐</span><span className={s.starB}>✨</span><span className={s.starC}>⭐</span>
 <div className={s.sceneHeading}><small>{scene.tag}</small><h2>{scene.title}</h2></div>
 <div className={s.orbitPath} aria-hidden="true"><div className={s.miniWorld}/></div>
 <img className={s.heroFriend} key={current.who+"-"+panel} src={portraits[current.who]} alt={names[current.who]+" in the illustrated story"}/>
 <img className={s.supportFriend} key={other.who+"-"+panel} src={portraits[other.who]} alt={names[other.who]+" listening"}/>
 <div className={s.speech}><strong>{names[current.who].toUpperCase()} SAYS...</strong><p>{current.line}</p></div>
 </div>
 <div className={s.controls}><span className={s.dots} aria-label={"Panel "+(panel+1)+" of 2"}>{panel===0?"● ○":"○ ●"}</span><Button onClick={()=>{panel===0?setPanel(1):onClose()}}>{panel===0?"Next moment":"Play this clue"}<ArrowRight size={18}/></Button></div>
 </section></div>;
}
const stargazingScenes=[
 {tag:"01 · STAR PARTY PLANS",title:"Our safest night-sky party",lines:[{who:"cosmo",line:"Tonight, our Space Club will explore the stars from our cozy, familiar observatory garden!"},{who:"luna",line:"We can all stay together. A trusted grown-up makes real skywatching safer and more fun!"}]},
 {tag:"02 · HIDDEN STARLIGHT",title:"Who switched off the stars?",lines:[{who:"orbit",line:"Our outdoor lights are bright. Where did all those tiny stars go?"},{who:"nova",line:"Beep! They're still there. Too much light nearby can make them hard to see!"}]},
 {tag:"03 · THE COLORS OF STARS",title:"The colorful night sky",lines:[{who:"luna",line:"Look, Orbit! Some stars appear reddish and some appear bluish. They can have different temperatures!"},{who:"cosmo",line:"A blue star is generally hotter than a red star. Let's investigate their colors."}]},
 {tag:"04 · OUR SPINNING EARTH",title:"The moving starry sky",lines:[{who:"nova",line:"Beep! The stars changed places in our pretend sky. Are they racing?"},{who:"cosmo",line:"Earth rotates! As we turn, many stars appear to drift across the sky."}]},
 {tag:"05 · THE NIGHT SKY NOTEBOOK",title:"Record your star discoveries",lines:[{who:"orbit",line:"Wow! We've learned so much. My detective journal is still blank!"},{who:"luna",line:"Let's record the Moon, a bright star and a group of stars in our make-believe night sky."}]}
] as const;
export function StargazingComicScene({stage,onClose}:{stage:number;onClose:()=>void}){
 const [panel,setPanel]=useState(0);
 const safe=Math.max(0,Math.min(4,stage));
 const scene=stargazingScenes[safe];
 const current=scene.lines[panel];
 const other=scene.lines[1-panel];
 return <div className={s.backdrop} role="dialog" aria-modal="true" aria-label={"Episode four illustrated story "+(stage+1)}>
 <section className={s.scene} aria-live="polite">
 <div className={s.topbar}><span><Star size={17} fill="currentColor"/> LUNA & NOVA · CARTOON STORY</span><Button variant="ghost" size="sm" onClick={onClose}><SkipForward size={16}/> Skip story</Button></div>
 <div className={s.stage}>
 <div className={[s.background,s.stargazingBackground].join(" ")}/>
 <div className={s.nebula}/>
 <span className={s.starA}>⭐</span><span className={s.starB}>✨</span><span className={s.starC}>⭐</span>
 <div className={s.sceneHeading}><small>{scene.tag}</small><h2>{scene.title}</h2></div>
 <div className={s.orbitPath} aria-hidden="true"><div className={s.miniWorld}/></div>
 <img className={s.heroFriend} key={current.who+"-"+panel} src={portraits[current.who]} alt={names[current.who]+" in the illustrated story"}/>
 <img className={s.supportFriend} key={other.who+"-"+panel} src={portraits[other.who]} alt={names[other.who]+" listening"}/>
 <div className={s.speech}><strong>{names[current.who].toUpperCase()} SAYS...</strong><p>{current.line}</p></div>
 </div>
 <div className={s.controls}><span className={s.dots} aria-label={"Panel "+(panel+1)+" of 2"}>{panel===0?"● ○":"○ ●"}</span><Button onClick={()=>{panel===0?setPanel(1):onClose()}}>{panel===0?"Next moment":"Play this clue"}<ArrowRight size={18}/></Button></div>
 </section></div>;
}
const telescopeScenes=[
 {tag:"01 · PARTS OF A TELESCOPE",title:"A telescope in pieces!",lines:[{who:"nova",line:"Beep beep! Captain Cosmo's telescope is waiting. Can we find its missing parts?"},{who:"luna",line:"Let's identify the objective, the eyepiece and the mount. Each part has a job!"}]},
 {tag:"02 · LENSES AND MIRRORS",title:"Two clever ways to collect light",lines:[{who:"cosmo",line:"Some telescopes use a glass lens to bring light together. Those are refractors."},{who:"orbit",line:"And reflectors use mirrors! Let's choose the right part for each type."}]},
 {tag:"03 · FOCUS THE MOON",title:"Why is the Moon blurry?",lines:[{who:"luna",line:"Whoa! The Moon looks fuzzy through the telescope. Did the craters disappear?"},{who:"nova",line:"Beep! They're still there. Let's turn the focus wheel until they look sharp."}]},
 {tag:"04 · COLLECT THE STARLIGHT",title:"More light, more discoveries",lines:[{who:"orbit",line:"Our fainter stars are hiding! Can we make a telescope that collects more light?"},{who:"cosmo",line:"A bigger objective can gather more starlight. Magnification alone isn't everything."}]},
 {tag:"05 · OUR FIRST OBSERVATION",title:"Choose a night-sky target",lines:[{who:"cosmo",line:"Before every observation, we choose a suitable target and follow the safety rules."},{who:"luna",line:"Let's observe the nighttime Moon in our pretend telescope. Never aim one at the Sun!"}]}
] as const;
export function TelescopeComicScene({stage,onClose}:{stage:number;onClose:()=>void}){
 const [panel,setPanel]=useState(0);
 const safe=Math.max(0,Math.min(4,stage));
 const scene=telescopeScenes[safe],current=scene.lines[panel],other=scene.lines[1-panel];
 const close=onClose;
 return <div className={s.backdrop} role="dialog" aria-modal="true" aria-label={"Episode five illustrated story "+(stage+1)}>
 <section className={s.scene} aria-live="polite">
 <div className={s.topbar}><span><Star size={17} fill="currentColor"/> LUNA & NOVA · CARTOON STORY</span><Button variant="ghost" size="sm" onClick={close}><SkipForward size={16}/> Skip story</Button></div>
 <div className={s.stage}><div className={[s.background,s.telescopeBackground].join(" ")}/><div className={s.nebula}/>
 <span className={s.starA}>⭐</span><span className={s.starB}>✨</span><span className={s.starC}>⭐</span>
 <div className={s.sceneHeading}><small>{scene.tag}</small><h2>{scene.title}</h2></div>
 <div className={s.orbitPath} aria-hidden="true"><div className={s.miniWorld}/></div>
 <img className={s.heroFriend} key={current.who+"-"+panel} src={portraits[current.who]} alt={names[current.who]+" in the illustrated story"}/>
 <img className={s.supportFriend} key={other.who+"-"+panel} src={portraits[other.who]} alt={names[other.who]+" listening"}/>
 <div className={s.speech}><strong>{names[current.who].toUpperCase()} SAYS...</strong><p>{current.line}</p></div>
 </div>
 <div className={s.controls}><span className={s.dots} aria-label={"Panel "+(panel+1)+" of 2"}>{panel===0?"● ○":"○ ●"}</span><Button onClick={()=>{panel===0?setPanel(1):onClose()}}>{panel===0?"Next moment":"Play this clue"}<ArrowRight size={18}/></Button></div>
 </section></div>;
}
export function StarCelebration({friend="luna",message="Clue solved!"}:{friend?:SpaceFriend;message?:string}){
 return <div className={s.rewardStage} role="status">
  <div className={s.rewardStars} aria-hidden="true">
    {["✦","★","✳","✦","★","✧"].map((ch,i)=><span key={i} style={{animationDelay:(i*.14)+"s"}}>{ch}</span>)}
  </div>
  <div className={s.rewardPortrait}><img src={portraits[friend]} alt={names[friend]+" celebrating"}/></div>
  <div className={s.rewardText}><strong>⭐ STAR COLLECTED!</strong><p>{message}</p></div>
 </div>;
}
