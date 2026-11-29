import React from "react";
import {SAHYAM_LOGO_URL,SahyamAward} from "../helpers/sahyamCertificate";
import s from "./SahyamAwardPreview.module.css";

/** On-screen appearance matches the Sahyam-branded PDF, without collecting a child's name. */
export function SahyamAwardPreview({award}:{award:SahyamAward}){
 return <section className={s.certificate} aria-label={"Sahyam Labs award: "+award.title}>
  <div className={s.header}>
   <img src={SAHYAM_LOGO_URL} alt="Sahyam Labs"/>
   <span>EDUCATION AND INNOVATION</span>
  </div>
  <div className={s.paper}>
   <span className={s.kicker}>LUNA &amp; NOVA / SPACE ADVENTURES</span>
   <h2>CERTIFICATE OF ACHIEVEMENT</h2>
   <div className={s.divider}/>
   <h3>{award.title}</h3>
   <p>Presented for successfully completing</p>
   <strong className={s.episode}>{award.episode}</strong>
   <span className={s.stars}>{award.stars} · {award.achievement}</span>
   <div className={s.nameLine}/>
   <small>Explorer's name — optional, write in after downloading</small>
   <span className={s.issuer}>ISSUED BY SAHYAM LABS</span>
   <em>Educational recognition, not an accredited academic qualification</em>
  </div>
  <div className={s.footer}>CURIOSITY · DISCOVERY · WONDER</div>
 </section>;
}