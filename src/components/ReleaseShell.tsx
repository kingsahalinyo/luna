import React,{Component,useEffect,useState,ReactNode} from "react";
import {Link,useLocation} from "react-router-dom";
import {ShieldCheck,WifiOff,LifeBuoy,BookOpen,Info} from "lucide-react";
import {AudioControls} from "./AudioControls";
import {playNavigationSound} from "../helpers/gameAudio";
import {HowToPlayGuide,GUIDE_STORAGE_KEY} from "./HowToPlayGuide";
import s from "./ReleaseShell.module.css";

type Props={children:ReactNode};
type ErrorState={error:boolean};
export class AppErrorBoundary extends Component<Props,ErrorState>{
 state:ErrorState={error:false};
 static getDerivedStateFromError():ErrorState{return {error:true}}
 componentDidCatch(err:Error,info:React.ErrorInfo){console.error("Luna & Nova encountered a screen error",err,info.componentStack)}
 render(){
  if(!this.state.error)return this.props.children;
  return <main className={s.fallback} role="alert">
   <span className={s.icon}>🪐</span><h1>Oops! Our spaceship needs a restart.</h1>
   <p>Your completed stars are normally saved on this device. Try returning to the clubhouse or refreshing the page.</p>
   <div className={s.fallbackActions}><a href="/">🏠 Return to clubhouse</a><button type="button" onClick={()=>{this.setState({error:false});window.location.reload()}}>↻ Try again</button></div>
  </main>;
 }
}
export function ReleaseShell({children}:Props){
 const location=useLocation();
 const [offline,setOffline]=useState(false);
 const [guideOpen,setGuideOpen]=useState(false);
 useEffect(()=>{if(typeof navigator==="undefined")return;const refresh=()=>setOffline(navigator.onLine===false);refresh();window.addEventListener("online",refresh);window.addEventListener("offline",refresh);return()=>{window.removeEventListener("online",refresh);window.removeEventListener("offline",refresh)}},[]);
 useEffect(()=>{const onClick=(event:MouseEvent)=>playNavigationSound(event.target);document.addEventListener("click",onClick,true);return()=>document.removeEventListener("click",onClick,true)},[]);
 useEffect(()=>{if(!/^\/episode-[2-5]$/.test(location.pathname))return;try{if(localStorage.getItem(GUIDE_STORAGE_KEY)!=="1")setGuideOpen(true)}catch{setGuideOpen(true)}},[location.pathname]);
 function closeGuide(){try{localStorage.setItem(GUIDE_STORAGE_KEY,"1")}catch{}setGuideOpen(false)}
 return <>
 {offline&&<div role="status" className={s.offline}><WifiOff size={18} aria-hidden="true"/> You are offline. Your adventures still work, and your stars are saved on this device.</div>}
 <AppErrorBoundary key={location.pathname}>{children}</AppErrorBoundary>
 <footer className={s.siteFooter} aria-label="Game information">
   <span>✨ Luna & Nova — independent educational prototype</span>
   <nav aria-label="Information for adults">
    <button type="button" onClick={()=>setGuideOpen(true)}>🚀 How to Play</button>
    <Link to="/about"><Info size={15} aria-hidden="true"/> About project</Link>
    <Link to="/help"><LifeBuoy size={15} aria-hidden="true"/> Help</Link>
    <Link to="/science-sources"><BookOpen size={15} aria-hidden="true"/> Science sources</Link>
    <Link to="/privacy"><ShieldCheck size={15} aria-hidden="true"/> Privacy</Link>
   </nav>
 </footer>
  <AudioControls/>
  {guideOpen&&<HowToPlayGuide onClose={closeGuide} onContinue={closeGuide}/>}
 </>;
}
