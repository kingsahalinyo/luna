/** Original, softly synthesized game ambience. No external recordings, downloads or speech. */
export const AUDIO_PREFERENCES_KEY="luna-nova-audio-v1";
export type AudioPreferences={effects:boolean;volume:number;effectsVolume:number};
export type GameEffect="tap"|"launch"|"retry"|"correct"|"star"|"applause";
export type MusicStatus="off"|"starting"|"on"|"paused"|"blocked"|"unavailable";
const defaults:AudioPreferences={effects:true,volume:20,effectsVolume:35};
let context:AudioContext|null=null;
let musicBus:GainNode|null=null;
let effectsBus:GainNode|null=null;
let intervalId:ReturnType<typeof setInterval>|null=null;
// User intent survives backgrounding; actual playback is reported separately.
let musicRequested=false;
let musicStatus:MusicStatus="off";
let musicRequestId=0;
let musicStartTimeout:ReturnType<typeof setTimeout>|null=null;
let pageHidden=false;
const musicStatusListeners=new Set<()=>void>();
let step=0;
let listenersAttached=false;
let lastImportant=0;
let lastTap=0;
let duckTimer:ReturnType<typeof setTimeout>|null=null;
let currentMusicVolume=20;
const activeMusicNotes=new Set<OscillatorNode>();
const activeEffects=new Set<AudioScheduledSourceNode>();
const lastEffectAt:Partial<Record<GameEffect,number>>={};
const cooldownMs:Record<GameEffect,number>={
 tap:180,launch:450,retry:260,correct:400,star:700,applause:1900
};

export function getAudioPreferences():AudioPreferences{
 try{
  const saved=JSON.parse(localStorage.getItem(AUDIO_PREFERENCES_KEY)||"null");
  if(!saved||typeof saved!=="object")return {...defaults};
  return {
   effects:typeof saved.effects==="boolean"?saved.effects:defaults.effects,
   volume:typeof saved.volume==="number"&&Number.isFinite(saved.volume)?Math.max(0,Math.min(40,Math.round(saved.volume))):defaults.volume,
   effectsVolume:typeof saved.effectsVolume==="number"&&Number.isFinite(saved.effectsVolume)?Math.max(0,Math.min(50,Math.round(saved.effectsVolume))):defaults.effectsVolume
  };
 }catch{return {...defaults}}
}
export function saveAudioPreferences(prefs:AudioPreferences){
 try{localStorage.setItem(AUDIO_PREFERENCES_KEY,JSON.stringify(prefs))}catch{}
}
export function getMusicStatus():MusicStatus{return musicStatus}
export function subscribeMusicStatus(listener:()=>void):()=>void{
 musicStatusListeners.add(listener);
 return ()=>{musicStatusListeners.delete(listener)};
}
function updateMusicStatus(status:MusicStatus){
 if(musicStatus===status)return;
 musicStatus=status;
 for(const listener of musicStatusListeners){
  try{listener()}catch{/* A subscriber must not interrupt audio cleanup. */}
 }
}
function clearMusicStartTimeout(){
 if(musicStartTimeout!==null){clearTimeout(musicStartTimeout);musicStartTimeout=null}
}
function pageIsInactive(){
 return pageHidden||(typeof document!=="undefined"&&document.hidden);
}
function handleContextStateChange(c:AudioContext){
 if(c!==context||!musicRequested)return;
 if(c.state==="running"){
  // resume() may dispatch statechange before its promise resolves.
  // A pending start must still wait for that promise before scheduling notes.
  if(musicStatus==="paused"&&!pageIsInactive())resumeMusic();
  return;
 }
 musicRequestId++;
 clearMusicStartTimeout();
 cancelScheduledMusic();
 updateMusicStatus(c.state==="closed"?"unavailable":"paused");
}
function getContext():AudioContext|null{
 if(typeof window==="undefined")return null;
 try{
  if(context&&context.state!=="closed")return context;
  const C=window.AudioContext||(window as Window&{webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
  if(!C)return null;
  // A closed context's buses cannot be connected to a replacement context.
  musicBus=null;effectsBus=null;
  const c=new C();
  context=c;
  c.addEventListener("statechange",()=>handleContextStateChange(c));
  return c;
 }catch{return null}
}
/** True only for confirmed playback, not a pending resume or background pause. */
export function isMusicPlaying(){return musicStatus==="on"}

function note(freq:number,time:number,duration:number,peak:number,type:OscillatorType="sine"){
 const c=context,bus=musicBus;
 if(!c||!bus)return;
 const osc=c.createOscillator(),gain=c.createGain();
 osc.type=type;osc.frequency.setValueAtTime(freq,time);
 gain.gain.setValueAtTime(.00001,time);
 gain.gain.linearRampToValueAtTime(peak,time+.07);
 gain.gain.exponentialRampToValueAtTime(.00001,time+duration);
 osc.connect(gain);gain.connect(bus);
 activeMusicNotes.add(osc);
 osc.start(time);osc.stop(time+duration+.02);
 osc.onended=()=>{activeMusicNotes.delete(osc);try{osc.disconnect();gain.disconnect()}catch{}};
}
function cancelScheduledMusic(){
 if(intervalId!==null){clearInterval(intervalId);intervalId=null}
 for(const osc of activeMusicNotes){try{osc.stop(context?context.currentTime+.02:0)}catch{}}
 activeMusicNotes.clear();
}
function playPhrase(){
 const c=context;
 if(musicStatus!=="on"||!c||c.state!=="running"||pageIsInactive())return;
 const t=c.currentTime+.04;
 // An original, deliberately simple four-phrase ambient pattern, not a recording.
 const phrases=[
  [220,261.63,329.63,392],
  [196,246.94,293.66,369.99],
  [174.61,220,261.63,349.23],
  [196,246.94,329.63,392]
 ];
 const chord=phrases[step%phrases.length];
 chord.forEach((f,i)=>note(f,t+i*.56,2.1,.050,"sine"));
 note(chord[0]/2,t,2.65,.045,"triangle");
 step++;
}
function startMusicSchedule(){
 if(musicStatus!=="on"||!context||context.state!=="running"||pageIsInactive()||intervalId!==null)return;
 // Start a fresh phrase after interruption instead of replaying queued notes.
 step=0;
 playPhrase();
 intervalId=setInterval(playPhrase,2900);
}
function resumeMusic(){
 const c=context;
 if(!c||!musicRequested)return;
 if(pageIsInactive()){updateMusicStatus("paused");return}
 if(musicStatus==="on"&&c.state==="running"&&intervalId!==null)return;
 const requestId=++musicRequestId;
 clearMusicStartTimeout();
 cancelScheduledMusic();
 updateMusicStatus("starting");
 const isCurrent=()=>requestId===musicRequestId&&musicRequested&&context===c;
 const failed=()=>{
  if(!isCurrent())return;
  clearMusicStartTimeout();
  cancelScheduledMusic();
  updateMusicStatus(c.state==="closed"?"unavailable":"blocked");
 };
 // Some mobile/embedded browsers leave resume() pending instead of rejecting it.
 // Never claim playback indefinitely if the browser has not confirmed it.
 musicStartTimeout=setTimeout(()=>{
  if(!isCurrent()||musicStatus!=="starting")return;
  musicRequestId++;
  clearMusicStartTimeout();
  cancelScheduledMusic();
  updateMusicStatus("blocked");
 },3500);
 try{
  void c.resume().then(()=>{
   if(!isCurrent())return;
   clearMusicStartTimeout();
   if(pageIsInactive()){updateMusicStatus("paused");return}
   if(c.state!=="running"){
    updateMusicStatus(c.state==="closed"?"unavailable":"paused");
    return;
   }
   updateMusicStatus("on");
   startMusicSchedule();
  }).catch(failed);
 }catch{failed()}
}
function pauseForPage(){
 musicRequestId++;
 clearMusicStartTimeout();
 cancelScheduledMusic();
 silenceActiveEffects();
 if(musicRequested)updateMusicStatus("paused");
 if(context&&context.state!=="closed"){
  try{void context.suspend().catch(()=>{})}catch{}
 }
}
function connectVisibility(){
 if(listenersAttached||typeof document==="undefined"||typeof window==="undefined")return;
 listenersAttached=true;
 document.addEventListener("visibilitychange",()=>{
  if(document.hidden)pauseForPage();
  else if(musicRequested&&!pageHidden)resumeMusic();
 });
 window.addEventListener("pagehide",()=>{pageHidden=true;pauseForPage()});
 window.addEventListener("pageshow",()=>{
  pageHidden=false;
  if(musicRequested&&!document.hidden)resumeMusic();
 });
}
export function setMusicVolume(volume:number){
 const v=Math.max(0,Math.min(40,volume));
 currentMusicVolume=v;
 if(!musicBus||!context)return;
 musicBus.gain.setTargetAtTime(v/100*(duckTimer!==null ? .3 : 1),context.currentTime,.09);
}
/** Legacy boolean means a playback request was accepted; subscribe for its outcome. */
export function startMusic(volume:number):boolean{
 musicRequested=true;
 const c=getContext();
 if(!c){
  musicRequestId++;
  cancelScheduledMusic();
  updateMusicStatus("unavailable");
  return false;
 }
 try{
  connectVisibility();
  if(!musicBus){musicBus=c.createGain();musicBus.connect(c.destination)}
  setMusicVolume(volume);
  resumeMusic();
  return getMusicStatus()!=="blocked"&&getMusicStatus()!=="unavailable";
 }catch{
  musicRequestId++;
  cancelScheduledMusic();
  updateMusicStatus("unavailable");
  return false;
 }
}
export function stopMusic(){
 musicRequested=false;
 musicRequestId++;
 clearMusicStartTimeout();
 cancelScheduledMusic();
 if(duckTimer!==null){clearTimeout(duckTimer);duckTimer=null}
 updateMusicStatus("off");
 if(musicBus&&context){try{musicBus.gain.setTargetAtTime(0,context.currentTime,.055)}catch{}}
}
function silenceActiveEffects(){
 for(const source of activeEffects){
  try{source.stop()}catch{}
 }
 activeEffects.clear();
 if(effectsBus&&context)effectsBus.gain.setTargetAtTime(0,context.currentTime,.008);
}
/** Updates an already-playing effects bus immediately; turning sound off cancels pending tones. */
export function setEffectsVolume(volume:number,enabled:boolean){
 if(!context||!effectsBus)return;
 const v=Math.max(0,Math.min(50,volume));
 if(!enabled||v===0){silenceActiveEffects();return}
 effectsBus.gain.setTargetAtTime(v/100,context.currentTime,.04);
}
function effectTone(c:AudioContext,bus:GainNode,freq:number,at:number,duration:number,peak:number,type:OscillatorType="sine",endFreq=freq){
 const osc=c.createOscillator(),gain=c.createGain();
 osc.type=type;
 osc.frequency.setValueAtTime(freq,at);
 if(freq!==endFreq)osc.frequency.exponentialRampToValueAtTime(endFreq,at+duration*.8);
 gain.gain.setValueAtTime(.00001,at);
 gain.gain.linearRampToValueAtTime(peak,at+Math.min(.023,duration*.16));
 gain.gain.exponentialRampToValueAtTime(.00001,at+duration);
 osc.connect(gain);gain.connect(bus);
 activeEffects.add(osc);
 osc.start(at);osc.stop(at+duration+.02);
 osc.onended=()=>{activeEffects.delete(osc);try{osc.disconnect();gain.disconnect()}catch{}};
}
function applauseNoise(c:AudioContext,bus:GainNode,at:number){
 const count=Math.floor(c.sampleRate*.070);
 const buffer=c.createBuffer(1,count,c.sampleRate);
 const samples=buffer.getChannelData(0);
 for(let i=0;i<count;i++)samples[i]=(Math.random()*2-1)*(1-i/count);
 const noise=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();
 noise.buffer=buffer;filter.type="bandpass";filter.frequency.value=1450;filter.Q.value=.72;
 gain.gain.setValueAtTime(.00001,at);
 gain.gain.linearRampToValueAtTime(.12,at+.008);
 gain.gain.exponentialRampToValueAtTime(.00001,at+.065);
 noise.connect(filter);filter.connect(gain);gain.connect(bus);
 activeEffects.add(noise);
 noise.start(at);noise.stop(at+.071);
 noise.onended=()=>{activeEffects.delete(noise);try{noise.disconnect();filter.disconnect();gain.disconnect()}catch{}};
}
function duckMusic(duration:number){
 if(musicStatus!=="on"||!musicBus||!context)return;
 if(duckTimer!==null)clearTimeout(duckTimer);
 musicBus.gain.setTargetAtTime(currentMusicVolume/100*.3,context.currentTime,.07);
 duckTimer=setTimeout(()=>{
  if(musicStatus==="on"&&musicBus&&context)musicBus.gain.setTargetAtTime(currentMusicVolume/100,context.currentTime,.3);
  duckTimer=null;
 },Math.round(duration*1000));
}
export function playGameEffect(effect:GameEffect){
 const preferences=getAudioPreferences();
 if(!preferences.effects||preferences.effectsVolume===0||typeof document==="undefined"||document.hidden)return;
 const now=Date.now();
 const previous=lastEffectAt[effect]??0;
 if(now-previous<cooldownMs[effect])return;
 if(effect==="tap"){
  if(now-lastImportant<350||now-lastTap<160)return;
  lastTap=now;
 }else{
  if(now-lastImportant<105&&effect==="retry")return;
  lastImportant=now;
 }
 lastEffectAt[effect]=now;
 const c=getContext();if(!c)return;
 try{
  connectVisibility();
  if(!effectsBus){effectsBus=c.createGain();effectsBus.connect(c.destination)}
  effectsBus.gain.setTargetAtTime(preferences.effectsVolume/100,c.currentTime,.035);
  void c.resume().catch(()=>{});
  const t=c.currentTime+.035, bus=effectsBus;
  if(effect==="tap")effectTone(c,bus,540,t,.095,.065,"sine",640);
  if(effect==="launch"){
   effectTone(c,bus,300,t,.24,.095,"triangle",500);
   effectTone(c,bus,570,t+.15,.28,.085,"sine",850);
  }
  if(effect==="retry"){
   effectTone(c,bus,420,t,.14,.08,"sine",335);
   effectTone(c,bus,375,t+.12,.15,.06,"sine",320);
  }
  if(effect==="correct"||effect==="star"){
   effectTone(c,bus,650,t,.22,.09,"sine",790);
   effectTone(c,bus,880,t+.12,.27,.085,"sine",1046);
  }
  if(effect==="star"){
   // Six tiny glints cascade in step with the visible reward stars' .14s delays.
   [1174.66,1567.98,1318.51,1760,1567.98,2093].forEach((freq,i)=>
    effectTone(c,bus,freq,t+.2+i*.14,.27,.052,"sine",freq*1.015));
  }
  if(effect==="applause"){
   duckMusic(1.55);
   // Subtle celebratory claps, with a little victory chord: no audio file, no crowd recording.
   for(let i=0;i<8;i++)applauseNoise(c,bus,t+.1+i*.14+(i%2)*.015);
   [523.25,659.25,783.99,1046.5].forEach((freq,i)=>
    effectTone(c,bus,freq,t+.08+i*.15,.55,.058,"sine"));
  }
 }catch{/* Game interaction and written feedback must continue even without Web Audio. */}
}

/** Backwards-compatible mission feedback: correct answers earn a sparkling star. */
export function playGameSound(correct:boolean){playGameEffect(correct?"star":"retry")}

/** Soft navigation sounds only, never on every puzzle tap. */
export function playNavigationSound(target:EventTarget|null){
 if(!(target instanceof Element))return;
 const item=target.closest("button,a[href]");
 if(!item||item.hasAttribute("disabled")||item.getAttribute("aria-disabled")==="true")return;
 if(item.closest('[aria-label="Game audio settings"]'))return;
 const name=((item.textContent||"")+" "+(item.getAttribute("aria-label")||"")).trim().replace(/^[^A-Za-z]+/,"");
 // Award-opening buttons already play a victory flourish; don't layer a navigation tap underneath.
 if(/(see my|view my|get my).*(award|badge|certificate)/i.test(name))return;
 if(/^(play your|let.s|start|explore|continue|next|skip|back|home|how to play|view story|see my|go to|return|adventure map|all adventures|finish|begin|help find|play this clue)/i.test(name)){
  const effect:GameEffect=/^(play your|let.s|start|begin|help find)/i.test(name)?"launch":"tap";
  playGameEffect(effect);
 }
}