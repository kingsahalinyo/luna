import {AwardPdfButton} from "../components/AwardPdfButton";
import {SahyamAwardPreview} from "../components/SahyamAwardPreview";
import {playGameEffect} from "../helpers/gameAudio";
const CERTIFICATE={"title":"Cosmic Explorer","episode":"The Ultimate Cosmic Challenge","achievement":"Ten questions completed","stars":"10 / 10 discoveries","filename":"Sahyam-Cosmic-Explorer"};
import React,{useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {ArrowLeft,ArrowRight,BookOpen,Check,Lightbulb,Printer,RotateCcw,Rocket,Star,Trophy} from "lucide-react";
import {Button} from "../components/Button";
import s from "./final-challenge.module.css";

type Question={topic:string;symbol:string;prompt:string;options:[string,string,string,string];answer:number;hint:string;explanation:string};
const questions:Question[]=[
 {topic:"The Moon",symbol:"🌙",prompt:"Tonight the Moon looks like a thin crescent. What happened to the rest of its round shape?",options:["It broke into smaller pieces","It is still round; we see only part of its sunlit half","The Sun made it flat","It moved inside Earth's shadow every night"],answer:1,hint:"Think about which part of the Moon sunlight lights up from our viewpoint.",explanation:"The Moon stays round. The phases happen because we see changing amounts of its sunlit half as it orbits Earth."},
 {topic:"The Moon",symbol:"🌕",prompt:"Nova is exploring the far side of the Moon. Can Nova ever have daylight there?",options:["Yes, the far side gets sunlight too","No, the far side is always dark","Only if Earth turns on a lamp","No, the Moon blocks all sunlight"],answer:0,hint:"The far side faces away from Earth—not always away from the Sun.",explanation:"Both lunar hemispheres experience day and night. 'Far side' means facing away from Earth, not permanently dark."},
 {topic:"Exoplanets",symbol:"🪐",prompt:"Two planets cross the face of the same star. If everything else is similar, which one is likely to block more light?",options:["The smaller planet","They must block exactly the same amount","The larger planet","Neither, because planets make their own light"],answer:2,hint:"Imagine two round stickers of different sizes covering the same flashlight.",explanation:"A larger planet generally covers more of the same star's visible disk, so it can create a deeper transit dip."},
 {topic:"Exoplanets",symbol:"📉",prompt:"A telescope sees one dip in a star's brightness. What should a careful scientist conclude?",options:["A new planet is definitely confirmed","The telescope must be broken","All stars have planets","The dip is a clue, and other causes must be checked"],answer:3,hint:"Good scientists check more than one explanation.",explanation:"A brightness dip can have different causes. Astronomers gather more observations before confirming an exoplanet."},
 {topic:"Constellations",symbol:"✨",prompt:"Why could the same group of stars look like a different shape from somewhere else in space?",options:["Stars are at different distances, so the viewing angle changes","Stars are painted on one flat ceiling","Every star immediately changes its name","The stars stop giving off light"],answer:0,hint:"Think about how nearby and faraway objects line up from different places.",explanation:"The stars in a pattern are not all at the same distance. Changing viewpoint changes their apparent arrangement."},
 {topic:"Constellations",symbol:"🌌",prompt:"Two friends look at the sky from very different places on Earth. Must they see exactly the same star patterns?",options:["Yes, every place has the same view","Yes, if they stand on tiptoes","No, location and time affect which stars are visible","No, because some stars disappear when nobody looks"],answer:2,hint:"The Earth is round and different parts of it face different directions.",explanation:"Which constellations are visible depends on where and when you observe. Some northern or southern sky patterns are not visible from every location."},
 {topic:"Stargazing",symbol:"🌠",prompt:"A town reduces unnecessary bright outdoor lighting but keeps paths safe. Why might more faint stars become visible?",options:["Stars suddenly move closer","Less skyglow makes faint starlight easier to see","The Moon grows larger","Earth starts turning faster"],answer:1,hint:"Consider whether light from buildings can brighten the night sky.",explanation:"Light pollution brightens the night sky, hiding faint stars. Thoughtful lighting can help reveal them while preserving safety."},
 {topic:"Stargazing",symbol:"🌍",prompt:"Many stars appear to move across the night sky while you stand still. What is a main reason?",options:["All the stars race around Earth each night","Earth stops moving at sunset","The stars are falling toward you","Earth rotates, changing the direction we face"],answer:3,hint:"What is our planet doing even when you feel still?",explanation:"Earth rotates, so many celestial objects appear to shift across the sky. The exact motion depends on the observer's location."},
 {topic:"Telescopes",symbol:"🔭",prompt:"Two telescopes have the same magnification, but one has a much larger mirror. Which can usually reveal fainter objects?",options:["The one with the larger mirror because it collects more light","The smaller one because it collects less light","Both must show exactly the same details","Neither telescope gathers light"],answer:0,hint:"Astronomers use larger mirrors to collect more incoming light.",explanation:"A larger objective mirror generally gathers more light, which can help show faint objects. Magnification alone isn't everything."},
 {topic:"Telescopes",symbol:"🌕",prompt:"The Moon looks blurry through your telescope. What is a sensible first adjustment?",options:["Aim quickly at the Sun","Keep increasing magnification","Adjust the focus carefully","Shake the telescope until the image improves"],answer:2,hint:"Think about how a camera makes a picture sharper.",explanation:"Focusing helps bring details into a sharp image. Higher magnification does not automatically fix blur. Never aim at the Sun."}
];

const KEY="luna-nova-final-challenge";
export default function FinalChallenge(){
 const [view,setView]=useState<"intro"|"play"|"done">("intro");
 const [index,setIndex]=useState(0),[completed,setCompleted]=useState<number[]>([]);
 const [guess,setGuess]=useState<number|null>(null),[loaded,setLoaded]=useState(false),[restart,setRestart]=useState(false),[showHint,setShowHint]=useState(false);
 useEffect(()=>{try{const data=JSON.parse(localStorage.getItem(KEY)||"null");if(data&&Array.isArray(data.completed)){const ids=[...new Set(data.completed.filter((n:unknown)=>Number.isInteger(n)&&typeof n==="number"&&n>=0&&n<questions.length))] as number[];setCompleted(ids);if(ids.length===questions.length&&data.done)setView("done")}}catch{}setLoaded(true)},[]);
 useEffect(()=>{if(!loaded)return;try{localStorage.setItem(KEY,JSON.stringify({completed,done:view==="done"}))}catch{}},[completed,view,loaded]);
 const current=questions[index];const solved=completed.includes(index);
 const nextIncomplete=questions.findIndex((_,i)=>!completed.includes(i));
 function start(){setIndex(nextIncomplete<0?0:nextIncomplete);setGuess(null);setShowHint(false);setView(nextIncomplete<0?"done":"play");window.scrollTo({top:0,behavior:"smooth"})}
 function answer(i:number){if(solved)return;setGuess(i);if(i===current.answer){playGameEffect("correct");setCompleted(prev=>prev.includes(index)?prev:[...prev,index].sort((a,b)=>a-b))}else playGameEffect("retry")}
 function next(){setGuess(null);setShowHint(false);if(index===questions.length-1){playGameEffect("applause");setView("done")}else setIndex(i=>i+1);window.scrollTo({top:0,behavior:"smooth"})}
 function reset(){setCompleted([]);setIndex(0);setGuess(null);setShowHint(false);setRestart(false);setView("intro");try{localStorage.removeItem(KEY)}catch{}}
 return <div className={s.app}>
  <title>Final Cosmic Challenge | Luna & Nova Space Adventures</title>
  <main className={s.main}>
   <div className={s.back}><Link to="/"><ArrowLeft size={18}/> Astro Clubhouse</Link><span>⭐ OPTIONAL FINAL REVIEW</span></div>
   {view==="intro"&&<section className={s.hero}>
    <div className={s.emoji} aria-hidden="true">🏆 🌌 🚀</div><div className={s.eyebrow}>THE ULTIMATE COSMIC CHALLENGE</div>
    <h1>Ready to become a <em>Space Expert?</em></h1>
    <p>Put your discoveries together! Explore ten new questions from five space adventures, with hints and friendly feedback along the way.</p>
    <div className={s.chips}><span>🔟 Ten questions</span><span>🪐 Five topics</span><span>💜 No timer or grades</span></div>
    <Button className={s.primary} onClick={start}><Rocket size={20}/> {completed.length===10?"View my award":completed.length?"Continue the challenge":"Begin the final challenge"}<ArrowRight size={18}/></Button>
    {completed.length>0&&<p className={s.saved}>{completed.length} of 10 discoveries already saved on this device</p>}
   </section>}
   {view==="play"&&<section className={s.game} aria-label="Final astronomy questions">
    <div className={s.progressTop}><span>QUESTION {index+1} OF 10</span><span>{current.symbol} {current.topic}</span></div>
    <div className={s.progressDots} role="progressbar" aria-label="Questions correctly answered" aria-valuemin={0} aria-valuemax={10} aria-valuenow={completed.length}>{questions.map((_,i)=><span key={i} className={completed.includes(i)?s.dotComplete:i===index?s.dotActive:""}/>)}</div>
    <h1>{current.prompt}</h1>
    <div className={s.options}>
     {current.options.map((text,i)=><Button key={i} variant="outline" className={[s.option,solved&&i===current.answer?s.correctOption:"",!solved&&guess===i&&i!==current.answer?s.wrongOption:""].join(" ")} disabled={solved} onClick={()=>answer(i)}><span className={s.letter}>{String.fromCharCode(65+i)}</span><span>{text}</span>{solved&&i===current.answer&&<Check size={19} aria-hidden="true"/>}</Button>)}
    </div>
    {solved?<div className={s.success} role="status"><strong>🌟 You found the science clue!</strong><p>{current.explanation}</p></div>:
     guess!==null?<div className={s.tryAgain} role="status"><strong>💜 Good try! Look at the clue and have another go.</strong><p>{current.hint}</p></div>:
     showHint?<div className={s.tip} role="status"><Lightbulb size={17} aria-hidden="true"/>{current.hint}</div>:
     <div className={s.tip}><Lightbulb size={17} aria-hidden="true"/> Choose the answer that best explains the science.</div>}
    <div className={s.controls}>{solved?<Button className={s.primary} onClick={next}>{index===9?"See my Cosmic Explorer award":"Next discovery"}<ArrowRight size={17}/></Button>:<Button variant="outline" onClick={()=>setShowHint(v=>!v)}><Lightbulb size={17}/>{showHint?"Hide hint":"Need a hint?"}</Button>}</div>
   </section>}
   {view==="done"&&<section className={s.hero}>
     <div className={s.emoji} aria-hidden="true">🏆 ✨ ⭐</div>
     <div className={s.eyebrow}>ALL TEN SPACE QUESTIONS COMPLETE</div>
     <h1>You are a <em>Cosmic Explorer!</em></h1>
     <p>You used ideas from the Moon, exoplanets, constellations, stargazing and telescopes. Keep wondering, testing and asking great questions!</p>
     <SahyamAwardPreview award={CERTIFICATE}/><div className={s.finishActions}><AwardPdfButton award={CERTIFICATE}/><Button variant="outline" onClick={()=>setRestart(true)}><RotateCcw size={17}/> Try the questions again</Button><Button asChild variant="outline"><Link to="/"><ArrowLeft size={17}/> Back to adventures</Link></Button></div>
   </section>}
   <div className={s.note}><BookOpen size={18} aria-hidden="true"/> The challenge is for learning and practice, not an official exam. Scientific content is undergoing educator review.</div>
  </main>
  {restart&&<div className={s.overlay} role="dialog" aria-modal="true" aria-label="Start the final challenge again"><div className={s.confirm}><h2>Another cosmic challenge?</h2><p>This will reset only your ten final quiz answers. Stars earned in the five episodes will stay saved.</p><Button onClick={reset}>Yes, start again</Button><Button variant="outline" onClick={()=>setRestart(false)}>Keep my award</Button></div></div>}
 </div>;
}