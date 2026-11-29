import React,{useEffect,useRef,useState} from "react";
import {Music2,Volume2,VolumeX,SlidersHorizontal,X} from "lucide-react";
import {getAudioPreferences,saveAudioPreferences,startMusic,stopMusic,setMusicVolume,setEffectsVolume,getMusicStatus,subscribeMusicStatus,playGameEffect,AudioPreferences,MusicStatus} from "../helpers/gameAudio";
import s from "./AudioControls.module.css";

export function AudioControls(){
 const [open,setOpen]=useState(false);
 const [musicStatus,setMusicStatus]=useState<MusicStatus>(()=>getMusicStatus());
 const [prefs,setPrefs]=useState<AudioPreferences>(()=>getAudioPreferences());
 const openButton=useRef<HTMLButtonElement|null>(null);
 useEffect(()=>subscribeMusicStatus(()=>setMusicStatus(getMusicStatus())),[]);
 useEffect(()=>{if(!open)return;const esc=(event:KeyboardEvent)=>{if(event.key==="Escape")closePanel()};document.addEventListener("keydown",esc);return()=>document.removeEventListener("keydown",esc)},[open]);
 function update(next:AudioPreferences){setPrefs(next);saveAudioPreferences(next);setMusicVolume(next.volume);setEffectsVolume(next.effectsVolume,next.effects)}
 function closePanel(){setOpen(false);openButton.current?.focus()}
 function toggleMusic(){
  if(musicStatus==="on"||musicStatus==="starting")stopMusic();
  else startMusic(prefs.volume);
 }
 const musicPlaying=musicStatus==="on";
 const musicRequested=musicPlaying||musicStatus==="starting";
 const musicUnavailable=musicStatus==="unavailable";
 const musicLabel=musicStatus==="on"?"On":musicStatus==="starting"?"Starting...":musicStatus==="paused"?"Resume":musicStatus==="blocked"?"Try again":"Off";
 return <aside className={s.control} aria-label="Game audio settings">
  {open&&<div id="luna-sound-panel" className={s.panel} role="group" aria-label="Music and sound settings">
    <div className={s.heading}><strong>🎵 Sound settings</strong><button type="button" aria-label="Close sound settings" onClick={closePanel}><X size={17}/></button></div>
    <p className={s.note}>Music always starts off. You choose when to play it.</p>
    <div className={s.option}><div><Music2 size={19} aria-hidden="true"/><span>Background music</span></div><button type="button" aria-label={musicStatus==="paused"?"Resume background music":musicRequested?"Stop background music":"Turn background music on"} className={musicRequested?s.active:s.toggle} aria-pressed={musicRequested} disabled={musicUnavailable} onClick={toggleMusic}>{musicLabel}</button></div>
    {musicStatus==="starting"&&<p className={s.note} role="status">Starting music after your tap...</p>}
    {musicStatus==="paused"&&<p className={s.note} role="status">Music is paused. Tap Resume if you want to continue listening.</p>}
    {musicStatus==="blocked"&&<p className={s.notice} role="status">Your browser blocked audio. Tap “Try again” after interacting with the page, or play without music.</p>}
    {musicUnavailable&&<p className={s.notice} role="status">This browser doesn't support background music. You can still play without it.</p>}
    <label className={s.volumeLabel} htmlFor="luna-music-volume">Music volume <strong>{prefs.volume}%</strong></label>
    <input id="luna-music-volume" className={s.slider} type="range" min={0} max={40} step={5} disabled={musicUnavailable} value={prefs.volume} onChange={e=>update({...prefs,volume:Number(e.target.value)})}/>
    <div className={s.option}><div><Volume2 size={19} aria-hidden="true"/><span>Game sound effects</span></div><button type="button" aria-label={prefs.effects?"Turn game sound effects off":"Turn game sound effects on"} className={prefs.effects?s.active:s.toggle} aria-pressed={prefs.effects} onClick={()=>update({...prefs,effects:!prefs.effects})}>{prefs.effects?"On":"Off"}</button></div>
    <label className={s.volumeLabel} htmlFor="luna-effects-volume">Effects volume <strong>{prefs.effectsVolume}%</strong></label>
    <input id="luna-effects-volume" className={s.slider} type="range" min={0} max={50} step={5} disabled={!prefs.effects} value={prefs.effectsVolume} onChange={e=>update({...prefs,effectsVolume:Number(e.target.value)})}/>
    <div className={s.preview} aria-label="Preview game sound effects">
      <span>TRY OUR GAME SOUNDS</span>
      <div>
       <button type="button" disabled={!prefs.effects||prefs.effectsVolume===0} onClick={()=>playGameEffect("tap")}>Tap</button>
       <button type="button" disabled={!prefs.effects||prefs.effectsVolume===0} onClick={()=>playGameEffect("star")}>✨ Star sparkle</button>
       <button type="button" disabled={!prefs.effects||prefs.effectsVolume===0} onClick={()=>playGameEffect("applause")}>🏆 Applause</button>
      </div>
    </div>
    <p className={s.note}>Original synthesized music and playful effects. No recordings, streaming or robotic voices.</p>
   </div>}
   <button ref={openButton} type="button" className={s.open} aria-expanded={open} aria-controls={open?"luna-sound-panel":undefined} onClick={()=>setOpen(x=>!x)}><SlidersHorizontal size={17} aria-hidden="true"/><span>Sound</span>{musicPlaying||prefs.effects?<Volume2 size={15} aria-hidden="true"/>:<VolumeX size={15} aria-hidden="true"/>}</button>
 </aside>;
}