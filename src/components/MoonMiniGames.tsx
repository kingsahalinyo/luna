import React,{useState} from "react";
import {Button} from "./Button";
import {ArrowRight,SkipForward} from "lucide-react";
import s from "./MoonMiniGames.module.css";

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
