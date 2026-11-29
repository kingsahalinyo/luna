import React,{useMemo,useState} from "react";
import {Link} from "react-router-dom";
import {ArrowLeft,Check,ClipboardCopy,Info,ShieldCheck,Users} from "lucide-react";
import s from "./pilot-feedback.module.css";

type Result="yes"|"no"|"unknown";
const questions=[
 {title:"Understood the purpose",prompt:"Before you explained anything, could the visitor say that this is an interactive astronomy learning game?"},
 {title:"Found the first Play button",prompt:"Could the visitor find where to start without being told which button to press?"},
 {title:"Completed the first challenge",prompt:"Could the visitor finish the first Moon activity without verbal help from you?"}
] as const;
const labels:{value:Result;text:string}[]=[
 {value:"yes",text:"Yes"},
 {value:"no",text:"No"},
 {value:"unknown",text:"Not sure"}
];
const safeNotes="Avoid names, contact information, school details or any other identifying information about children.";

export default function PilotFeedback(){
 const [participant,setParticipant]=useState("1");
 const [group,setGroup]=useState("adult");
 const [results,setResults]=useState<Result[]>(["unknown","unknown","unknown"]);
 const [notes,setNotes]=useState("");
 const [guide,setGuide]=useState("");
 const [copied,setCopied]=useState(false);
 const [manualCopy,setManualCopy]=useState(false);
 const report=useMemo(()=>[
   "LUNA & NOVA · PHASE 1 FIRST-TIME TEST",
   "Participant (anonymous): "+participant,
   "Visitor type: "+(group==="child"?"Child, adult-supervised":"Adult reviewer"),
   ...questions.map((q,i)=>q.title+": "+results[i].toUpperCase()),
   "Confusing part(s): "+(notes.trim()||"Not recorded"),
   "Guide feedback: "+(guide.trim()||"Not recorded"),
   "Note: Observational feedback only. No identifying information collected by the website."
 ].join("\n"),[participant,group,results,notes,guide]);
 async function copy(){
  try{await navigator.clipboard.writeText(report);setCopied(true);setManualCopy(false)}
  catch{setCopied(false);setManualCopy(true);document.getElementById("pilot-report")?.focus()}
 }
 function update(i:number,v:Result){setResults(old=>old.map((item,j)=>j===i?v:item));setCopied(false)}
 const allPassed=results.every(x=>x==="yes");
 return <main className={s.page}>
  <div className={s.wrap}>
   <Link className={s.back} to="/about"><ArrowLeft size={17} aria-hidden="true"/> About the project</Link>
   <header className={s.hero}><div className={s.eyebrow}><Users size={18} aria-hidden="true"/> ADULT REVIEWER RESOURCE</div><h1>Help us make space adventures easier to play</h1><p>We are testing whether children and first-time visitors understand Luna & Nova without someone explaining it first. An adult observer can record one short session here.</p></header>
   <section className={s.instructions} aria-labelledby="test-instructions">
    <h2 id="test-instructions">How to run the test</h2>
    <ol>
     <li>Ask a visitor who has not played Luna & Nova before to open the Astro Clubhouse.</li>
     <li>Without explaining the website, ask: <strong>“What do you think this website is for?”</strong></li>
     <li>Ask them to find where to begin and complete the first Moon challenge without hints from you.</li>
     <li>Mark what happened below. Ask which part was confusing and whether the guide helped.</li>
    </ol>
    <p className={s.safety}><ShieldCheck size={18} aria-hidden="true"/> If testing with a child, use appropriate parent/guardian permission and adult supervision. {safeNotes}</p>
   </section>
   <section className={s.form} aria-labelledby="results-heading">
    <h2 id="results-heading">Anonymous observation sheet</h2>
    <div className={s.fields}>
     <label>Participant number
      <select value={participant} onChange={e=>{setParticipant(e.target.value);setCopied(false)}}>
       {["1","2","3","4","5"].map(x=><option key={x} value={x}>{x} of 5</option>)}
      </select>
     </label>
     <label>Who tried the game?
      <select value={group} onChange={e=>{setGroup(e.target.value);setCopied(false)}}>
       <option value="adult">Adult reviewer</option>
       <option value="child">Child with adult supervision</option>
      </select>
     </label>
    </div>
    <div className={s.questions}>
     {questions.map((q,i)=><fieldset key={q.title} className={s.question}>
      <legend><span>{i+1}</span> {q.title}</legend>
      <p>{q.prompt}</p>
      <div className={s.choices}>{labels.map(choice=><label key={choice.value} className={results[i]===choice.value?s.selected:""}>
       <input type="radio" name={"result-"+i} value={choice.value} checked={results[i]===choice.value} onChange={()=>update(i,choice.value)}/>
       {choice.text}
      </label>)}</div>
     </fieldset>)}
    </div>
    <label className={s.longField}>Where did the visitor get confused?
     <textarea rows={3} value={notes} maxLength={900} onChange={e=>{setNotes(e.target.value);setCopied(false)}} placeholder="Describe what happened without recording any personal details."/>
    </label>
    <label className={s.longField}>Was the How to Play guide helpful?
     <textarea rows={2} value={guide} maxLength={500} onChange={e=>{setGuide(e.target.value);setCopied(false)}} placeholder="For example: did they read it, skip it, or still need help?"/>
    </label>
    <div className={s.outcome}><Info size={19} aria-hidden="true"/><p><strong>{allPassed?"All three goals passed in this observation.":"This session is not yet a complete pass."}</strong> Phase 1 requires at least four out of five independent visitors to pass all three goals. One session is never enough to approve a release.</p></div>
    <div className={s.export}>
     <h3>Share the results with the project team</h3>
     <p>This page <strong>does not submit or store your answers online</strong>. Copy the anonymous text and send it to the person who invited you to test the project.</p>
     <button type="button" className={s.copy} onClick={copy}>{copied?<Check size={18}/>:<ClipboardCopy size={18}/>} {copied?"Copied! Share it with the team":"Copy anonymous feedback"}</button>
     {manualCopy&&<p role="status" className={s.manualCopy}>Automatic copying is unavailable in this browser. The text below is selected; use your device's Copy command, then send it to the project team.</p>}
     <label htmlFor="pilot-report" className={s.previewLabel}>Feedback text (can be copied manually)</label>
     <textarea id="pilot-report" className={s.preview} readOnly value={report} rows={10} onFocus={e=>e.target.select()}/>
     <p className={s.disclaimer}>Your entries stay only on this page while it is open. Leaving or refreshing clears them. Do not include children's personal information in the notes.</p>
    </div>
   </section>
  </div>
 </main>;
}