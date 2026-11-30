import React,{useEffect,useState} from "react";
import {Download,Check,AlertCircle} from "lucide-react";
import {Button} from "./Button";
import {awardPdfFilename,buildSahyamAwardPdf,preloadSahyamLogo,SahyamAward} from "../helpers/sahyamCertificate";

/** Replaces print-dialog-only certificate buttons with genuine downloadable PDFs. */
export function AwardPdfButton({award,className}:{award:SahyamAward;className?:string}){
 const [busy,setBusy]=useState(false);
 const [url,setUrl]=useState<string|null>(null);
 const [error,setError]=useState("");
 useEffect(()=>{preloadSahyamLogo()},[]);
 useEffect(()=>()=>{if(url)URL.revokeObjectURL(url)},[url]);
 async function createPdf(){
  if(busy)return;
  setBusy(true);setError("");
  try{
   const blob=await buildSahyamAwardPdf(award);
   if(blob.size<1000||blob.type!=="application/pdf")throw Error("The PDF could not be created.");
   const fileUrl=URL.createObjectURL(blob);setUrl(fileUrl);
   const link=document.createElement("a");link.href=fileUrl;link.download=awardPdfFilename(award);
   document.body.appendChild(link);link.click();link.remove();
  }catch(e){setError(e instanceof Error?e.message:"Could not create the certificate. Try again.")}
  finally{setBusy(false)}
 }
  return <span style={{display:"inline-flex",flexDirection:"column",gap:8,alignItems:"center",maxWidth:"100%"}}>
  <Button className={className} disabled={busy} onClick={()=>void createPdf()}>
   {busy?<Download size={17}/>:url?<Check size={17}/>:<Download size={17}/>}
   {busy?"Preparing your PDF...":url?"Prepare PDF again":"Download my award (PDF)"}
  </Button>
  {url&&<span role="status" style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6,maxWidth:320}}>
    <a href={url} download={awardPdfFilename(award)} style={{display:"inline-flex",alignItems:"center",justifyContent:"center",gap:7,color:"#fff",background:"#174e84",padding:"11px 15px",borderRadius:12,fontWeight:900,fontSize:13,textDecoration:"none",textAlign:"center",minHeight:44}}>
      <Download size={17}/> Save your PDF
    </a>
    <a href={url} target="_blank" rel="noopener noreferrer" style={{color:"#196994",fontWeight:800,fontSize:12,textDecoration:"underline",textAlign:"center"}}>Open PDF in your browser</a>
    <span style={{color:"#576d82",fontWeight:650,fontSize:11,textAlign:"center",lineHeight:1.45}}>On iPhone, open the PDF and use Share → Save to Files if needed.</span>
  </span>}
  {error&&<span role="alert" style={{display:"inline-flex",alignItems:"center",gap:5,color:"#a33b43",fontWeight:700,fontSize:12}}><AlertCircle size={15}/>{error}</span>}
 </span>;
}