import React,{useState} from "react";
import {Button} from "./Button";
import {ArrowRight,ArrowLeft,Check,RotateCcw,SkipForward,Eye,Satellite,Radio,Star} from "lucide-react";
import s from "./MoonMiniGames.module.css";

const phases=[
 {id:"new",name:"New",note:"The near side looks dark",emoji:"🌑"},
 {id:"waxing",name:"Waxing crescent",note:"A thin bright curve",emoji:"🌒"},
 {id:"quarter",name:"First quarter",note:"Half looks bright",emoji:"🌓"},
 {id:"full",name:"Full",note:"The whole near side glows",emoji:"🌕"}
] as const;
const phaseShuffled=[phases[3],phases[1],phases[0],phases[2]];
export function MoonPhaseChallenge({solved,onSolve,onTry}:{solved:boolean;onSolve:()=>void;onTry:()=>void}){
 const [ordered,setOrdered]=useState<string[]>([]);
 const [message,setMessage]=useState("Can you build the Moon's journey from new to full?");
 const [bad,setBad]=useState<string|null>(null);
 function tap(id:string){
  if(solved||ordered.includes(id))return;
  const target=phases[ordered.length].id;
  if(id!==target){setBad(id);setMessage("Oops, not that phase yet! Find the "+phases[ordered.length].name.toLowerCase()+" Moon.");onTry();return}
  const next=[...ordered,id];setOrdered(next);setBad(null);
  setMessage(next.length===4?"You found all four waxing phases!":"Great! Now look for the "+phases[next.length].name.toLowerCase()+" Moon.");
  if(next.length===4)onSolve();
 }
 function reset(){setOrdered([]);setBad(null);setMessage("Let's try the Moon's phases again!")}
 return <div className={s.phaseWrap}>
  <div className={s.missionTitle}>🌙 PUT THE MOON PHASES IN ORDER</div>
  <div className={s.missionSub}>Follow the Moon as it changes from <strong>new</strong> to <strong>full</strong>. Tap each picture in the right order.</div>
  <div className={s.phaseSlots}>{phases.map((p,i)=><div key={p.id} className={[s.phaseSlot,ordered[i]?s.slotFilled:""].join(" ")}><span>{ordered[i]?phases.find(x=>x.id===ordered[i])?.emoji:i+1}</span><small>{ordered[i]?phases.find(x=>x.id===ordered[i])?.name:"PHASE "+(i+1)}</small></div>)}</div>
  <div className={s.phaseChoices}>{phaseShuffled.map(p=><Button variant="outline" key={p.id} onClick={()=>tap(p.id)} disabled={solved||ordered.includes(p.id)} aria-label={"Select "+p.name+" Moon"} className={[s.phaseChip,bad===p.id?s.badChoice:""].join(" ")}><span>{p.emoji}</span><strong>{p.name}</strong></Button>)}</div>
  <div className={s.caption}>{solved?"⭐ All four waxing phases! The Moon remains a sphere; we see different portions of its sunlit half.":message}</div>
  {!solved&&ordered.length>0&&<Button variant="ghost" onClick={reset} size="sm"><RotateCcw size={14}/> Start the sequence over</Button>}
 </div>;
}
export function FarSideChallenge({solved,onSolve,onTry}:{solved:boolean;onSolve:()=>void;onTry:()=>void}){
 const [view,setView]=useState<"near"|"far">("near");
 const [message,setMessage]=useState("We're looking from Earth's direction. Fly the camera around to find Nova's hidden side!");
 function spin(){if(solved)return;setView(v=>v==="near"?"far":"near");setMessage(view==="near"?"You flew around the Moon. The far side is now in view!":"You're back on the side facing Earth.")}
 function scan(){if(solved)return;if(view==="far")onSolve();else{onTry();setMessage("We can see Earth from this side! Fly around to find the far side.")}}
 return <div className={s.farWrap}>
  <div className={s.missionTitle}>🚀 FLY AROUND THE MOON</div><div className={s.missionSub}>Earth mostly sees the same lunar face. Your camera can travel around it to explore the hidden hemisphere.</div>
  <div className={s.farSky}><div className={s.earthLabel}>🌍 <small>EARTH IS OVER HERE</small></div><div className={s.farGlow}/>
   <Button variant="ghost" disabled={solved} onClick={spin} className={[s.spinMoon,view==="far"?s.moonBack:""].join(" ")} aria-label="Fly camera around the Moon"><span className={s.moonCrater}/><span className={s.moonCraterTwo}/>{view==="far"&&<span className={s.littleRover}>🤖</span>}</Button>
   <div className={s.farScreen}>{view==="near"?"NEAR SIDE · EARTH-FACING":"FAR SIDE · AWAY FROM EARTH"}</div><div className={s.farSprinkles}>✦　　✧　　⋆</div>
  </div>
  <div className={s.farControls}><Button variant="outline" disabled={solved} onClick={spin}><RotateCcw size={17}/> Turn camera</Button><Button disabled={solved} onClick={scan}><Eye size={16}/> Scan for Nova</Button></div>
  <div className={s.caption}>{solved?"⭐ Nova's tracks are on the far side! The far side still gets sunshine.":message}</div>
 </div>
}
export function RelayChallenge({solved,onSolve,onTry}:{solved:boolean;onSolve:()=>void;onTry:()=>void}){
 const [choice,setChoice]=useState<"hidden"|"high"|"ground"|null>(null);
 function select(v:"hidden"|"high"|"ground"){if(solved)return;setChoice(v);if(v==="high")onSolve();else onTry()}
 return <div className={s.relayWrap}>
  <div className={s.missionTitle}>🛰️ BUILD A SIGNAL BRIDGE</div>
  <div className={s.missionSub}>The Moon blocks a straight radio path. Choose a place for a relay spacecraft that can contact both Earth and Nova.</div>
  <div className={s.relaySpace}>
    <div className={s.earthNode}>🌍<small>EARTH</small></div>
    <div className={s.moonNode}>🌕<small>MOON BLOCKS DIRECT RADIO</small></div>
    <div className={s.roverNode}>🤖<small>NOVA</small></div>
    <div className={[s.relayArc,solved?s.connected:""].join(" ")}/>
    <div className={[s.relaySatellite,solved?s.satelliteCorrect:""].join(" ")}>🛰️</div>
  </div>
  <div className={s.relayOptions}>
   <Button variant="outline" disabled={solved} onClick={()=>select("hidden")} className={choice==="hidden"?s.incorrect:""}><span>🌑</span><strong>Hidden from Earth</strong><small>Radio can't reach it</small></Button>
   <Button variant="outline" disabled={solved} onClick={()=>select("high")} className={choice==="high"?s.correct:""}><span>🛰️</span><strong>Clear relay orbit</strong><small>Can see both endpoints</small></Button>
   <Button variant="outline" disabled={solved} onClick={()=>select("ground")} className={choice==="ground"?s.incorrect:""}><span>🪨</span><strong>Deep underground</strong><small>Moon rock blocks radio</small></Button>
  </div>
  <div className={s.caption}>{solved?"⭐ Signal connected! The relay needs a clear radio path to both Earth and the rover.":choice?"Not there! Choose a relay location with a clear radio view of Earth and Nova.":"Choose a relay location to test a signal."}</div>
 </div>
}
const recapPieces=[
 {id:"relay",text:"a relay spacecraft helped",icon:"🛰️"},
 {id:"moon",text:"The Moon",icon:"🌕"},
 {id:"signal",text:"blocked the direct radio signal; then",icon:"📻"}
];
export function MoonRevealChallenge({solved,onSolve,onTry}:{solved:boolean;onSolve:()=>void;onTry:()=>void}){
 const [sequence,setSequence]=useState<string[]>([]),[message,setMessage]=useState("Put the three clues in order to tell Captain Cosmo what happened.");
 const expected="moon|signal|relay";
 function add(id:string){if(solved||sequence.includes(id))return;setSequence(prev=>[...prev,id]);setMessage("Keep building your discovery!")}
 function check(){if(sequence.join("|")===expected)onSolve();else{setMessage("Good try! Start with the Moon, then the blocked signal, and finish with the relay.");onTry()}}
 function clear(){setSequence([]);setMessage("Let's put our clues in order!")}
 return <div className={s.recapWrap}>
  <div className={s.missionTitle}>🔎 THE OFFICIAL DETECTIVE REPORT</div>
  <div className={s.missionSub}>Make one true science sentence using the three mystery clues.</div>
  <div className={s.recapSlots}>{[0,1,2].map(i=><div className={s.recapSlot} key={i}><span>{i+1}</span>{sequence[i]?<Button variant="outline" disabled={solved} onClick={()=>{setSequence(a=>a.slice(0,i));setMessage("Change your story and try again!")}}>{recapPieces.find(x=>x.id===sequence[i])?.text}{!solved?" ✕":""}</Button>:<em>Tap a clue tile below</em>}</div>)}</div>
  <div className={s.recapChoices}>{recapPieces.map(p=><Button key={p.id} variant="outline" disabled={solved||sequence.includes(p.id)} onClick={()=>add(p.id)}>{p.icon} {p.text}</Button>)}</div>
  <div className={s.caption}>{solved?"⭐ CASE SOLVED! The Moon blocked the path, so a suitable relay helped reconnect the rover.":message}</div>
  {!solved&&<div className={s.recapActions}><Button variant="outline" size="sm" onClick={clear}><RotateCcw size={16}/> Restart report</Button><Button disabled={sequence.length!==3} onClick={check}><Check size={17}/> Submit my report</Button></div>}
 </div>
}
const script=[
 [{who:"cosmo",words:"Space Detective! Nova's radio went quiet on the Moon. Can you help us?"},{who:"luna",words:"First let's find our Moon. Tap the one that orbits Earth!"}],
 [{who:"orbit",words:"The Moon looks like it changes shape! Is it playing dress-up?"},{who:"luna",words:"Let's put its sunlit phases in order to learn why."}],
 [{who:"luna",words:"Nova drove farther than ever. Let's follow the trail around the Moon!"},{who:"orbit",words:"I'll be brave and peek at the far side. I heard it gets sunshine, too!"}],
 [{who:"cosmo",words:"The Moon is blocking our radio messages. We need a relay!"},{who:"luna",words:"Choose a place for our spacecraft where signals can travel."}],
 [{who:"orbit",words:"I remember the Moon, the far side, and our satellite helper!"},{who:"luna",words:"Put the clues together so Captain Cosmo knows what happened."}]
] as const;
const characters:{[key:string]:string}={
 cosmo:"/_cdn/static/687549f2-b1a6-4b30-9266-2600e76fe99d.webp",
 luna:"/_cdn/static/66eb3b3a-87be-436a-98bd-e087713b59a1.webp",
 orbit:"/_cdn/static/5a8f615c-691a-4458-8d90-d06854c02b99.webp",
 nova:"/_cdn/static/56f312d5-e236-4f70-af15-0d82e072097e.webp"
};
export function ComicScene({stage,onClose}:{stage:number;onClose:()=>void}){
 const [panel,setPanel]=useState(0);
 const line=script[stage]?.[panel]||script[0][0];
 const canNext=panel<1;
 return <div className={s.sceneOverlay} role="dialog" aria-modal="true" aria-label={"Story scene "+(stage+1)}>
 <section className={s.sceneCard}>
  <div className={s.sceneTop}><span>✦ A LUNA & NOVA STORY MOMENT</span><Button variant="ghost" onClick={onClose} size="sm"><SkipForward size={16}/> Skip scene</Button></div>
  <div className={s.sceneSky}><span className={s.sceneDecor}>✧　⋆　✦　☆</span><div className={s.sceneMoon}>🌙</div><img className={s.sceneLeft} src={characters[line.who]} alt={line.who+" in the illustrated story"}/><img className={s.sceneRight} src={characters[line.who==="luna"?"orbit":"luna"]} alt="Space friend listening"/><div className={s.sceneDialogue}><strong>{line.who==="cosmo"?"CAPTAIN COSMO":line.who.toUpperCase()}</strong><p>{line.words}</p></div></div>
  <div className={s.sceneControls}><span className={s.sceneDots}>● {panel===0?"○":"●"}</span><Button onClick={()=>{canNext?setPanel(1):onClose()}}>{canNext?"Next cartoon moment":"Let's investigate!"}<ArrowRight size={18}/></Button></div>
 </section></div>
}
