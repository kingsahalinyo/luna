import React,{useEffect,useRef} from "react";
import {Compass,Hand,Star,X,ArrowRight} from "lucide-react";
import {Button} from "./Button";
import s from "./HowToPlayGuide.module.css";

export const GUIDE_STORAGE_KEY="luna-nova-how-to-play-v1";

type Props={onClose:()=>void;onContinue:()=>void;continueLabel?:string};

export function HowToPlayGuide({onClose,onContinue,continueLabel="Got it! Let's explore"}:Props){
 const closeButton=useRef<HTMLButtonElement|null>(null);
 const dialogRef=useRef<HTMLElement|null>(null);
 const onCloseRef=useRef(onClose);
 useEffect(()=>{onCloseRef.current=onClose},[onClose]);
 useEffect(()=>{
  const before=document.activeElement instanceof HTMLElement?document.activeElement:null;
  const previousOverflow=document.body.style.overflow;
  document.body.style.overflow="hidden";
  closeButton.current?.focus();
  function keyboard(e:KeyboardEvent){
   if(e.key==="Escape"){e.preventDefault();onCloseRef.current();return}
   if(e.key!=="Tab"||!dialogRef.current)return;
   const controls=[...dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(el=>el.getClientRects().length>0);
   if(!controls.length)return;
   const first=controls[0],last=controls[controls.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
   else if(!dialogRef.current.contains(document.activeElement)){e.preventDefault();first.focus()}
  }
  document.addEventListener("keydown",keyboard);
  return ()=>{document.removeEventListener("keydown",keyboard);document.body.style.overflow=previousOverflow;before?.focus()};
 },[]);
 return <div className={s.backdrop} role="presentation">
  <section ref={dialogRef} className={s.dialog} role="dialog" aria-modal="true" aria-labelledby="howto-title" aria-describedby="howto-desc">
   <button ref={closeButton} className={s.close} onClick={onClose} type="button" aria-label="Skip the guide"><X size={19}/></button>
   <div className={s.kicker}>🚀 A QUICK GUIDE FOR SPACE DETECTIVES</div>
   <h2 id="howto-title">How to play Luna & Nova</h2>
   <p id="howto-desc" className={s.subtitle}>This is a space-learning game! Follow the story, explore the pictures, and solve fun challenges. There's no timer and you can try again.</p>
   <div className={s.steps}>
    <div className={s.step}><span className={s.symbol}><Compass size={25} aria-hidden="true"/></span><div><strong>1. Explore</strong><p>Read the mystery with Luna, Nova and their space friends.</p></div></div>
    <div className={s.step}><span className={s.symbol}><Hand size={25} aria-hidden="true"/></span><div><strong>2. Solve</strong><p>Tap an answer, arrange clues or move a slider to try an experiment.</p></div></div>
    <div className={s.step}><span className={s.symbol}><Star size={25} aria-hidden="true"/></span><div><strong>3. Discover</strong><p>Learn the real science, collect a star and keep exploring!</p></div></div>
   </div>
   <div className={s.actions}><Button onClick={onContinue} className={s.begin}>{continueLabel}<ArrowRight size={18}/></Button><button className={s.skip} type="button" onClick={onClose}>Skip this guide</button></div>
  </section>
 </div>;
}