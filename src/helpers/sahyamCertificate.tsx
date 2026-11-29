import {jsPDF} from "jspdf";

/** The original Sahyam Labs logo supplied by the project owner. */
export const SAHYAM_LOGO_URL="/_cdn/static/f3639e00-1cfa-4307-83a7-de52eab07418-sahyam-labs-logo.jpeg";

export type SahyamAward={
 title:string;
 episode:string;
 achievement:string;
 stars:string;
 filename:string;
};

let logoPromise:Promise<string>|null=null;
function loadLogo():Promise<string>{
 if(logoPromise)return logoPromise;
 logoPromise=new Promise<string>((resolve,reject)=>{
  const image=new Image();
  image.crossOrigin="anonymous";
  image.onload=()=>{
   try{
    // Crop large empty borders from the provided wide Sahyam Labs art,
    // retaining its actual icon, lettering and the original turquoise/blue treatment.
    const canvas=document.createElement("canvas");
    const sx=image.naturalWidth*.105,sy=image.naturalHeight*.255;
    const sw=image.naturalWidth*.79,sh=image.naturalHeight*.44;
    canvas.width=1100;canvas.height=Math.round(1100*sh/sw);
    const ctx=canvas.getContext("2d");
    if(!ctx)throw Error("Cannot prepare the Sahyam logo.");
    ctx.drawImage(image,sx,sy,sw,sh,0,0,canvas.width,canvas.height);
    resolve(canvas.toDataURL("image/jpeg",.94));
   }catch(err){reject(err)}
  };
  image.onerror=()=>reject(new Error("The Sahyam Labs logo could not be loaded."));
  image.src=SAHYAM_LOGO_URL;
 }).catch(err=>{logoPromise=null;throw err});
 return logoPromise;
}

export function preloadSahyamLogo(){if(typeof window!=="undefined")void loadLogo().catch(()=>{})}

function fitText(doc:jsPDF,text:string,maxWidth:number,initial:number,min:number){
 let size=initial;
 doc.setFontSize(size);
 while(size>min&&doc.getTextWidth(text)>maxWidth){size-=.5;doc.setFontSize(size)}
 return size;
}

/** Generates a REAL, standalone landscape A4 PDF. No account or child data required. */
export async function buildSahyamAwardPdf(award:SahyamAward):Promise<Blob>{
 const logo=await loadLogo();
 const pdf=new jsPDF({orientation:"landscape",unit:"mm",format:"a4",compress:true});
 const W=297,H=210;

 // Official project visual language: deep midnight blue, Sahyam aqua and electric blue.
 pdf.setFillColor(5,14,34);pdf.rect(0,0,W,H,"F");
 pdf.setDrawColor(45,234,205);pdf.setLineWidth(1.35);pdf.roundedRect(8,8,W-16,H-16,7,7,"S");
 pdf.setDrawColor(108,169,255);pdf.setLineWidth(.45);pdf.roundedRect(12,12,W-24,H-24,5,5,"S");

 // Logo on its native dark background, drawn from the actual uploaded image.
 pdf.addImage(logo,"JPEG",90,15,117,45,undefined,"FAST");
 pdf.setFont("helvetica","bold");pdf.setFontSize(8.1);pdf.setTextColor(122,178,243);
 pdf.text("SAHYAM LABS  |  EDUCATION AND INNOVATION",W/2,66,{align:"center"});

 pdf.setFillColor(249,252,255);pdf.roundedRect(23,74,W-46,115,5,5,"F");
 pdf.setDrawColor(205,226,241);pdf.setLineWidth(.4);pdf.roundedRect(27,78,W-54,107,4,4,"S");

 // Corner ornaments and symmetric bars.
 pdf.setFillColor(37,229,202);
 pdf.roundedRect(35,87,23,1.5,.7,.7,"F");
 pdf.roundedRect(W-58,87,23,1.5,.7,.7,"F");
 pdf.setTextColor(48,75,119);pdf.setFont("helvetica","bold");pdf.setFontSize(9);
 pdf.text("LUNA & NOVA  /  SPACE ADVENTURES",W/2,91,{align:"center"});

 pdf.setTextColor(7,29,60);pdf.setFont("helvetica","bold");pdf.setFontSize(18.5);
 pdf.text("CERTIFICATE OF ACHIEVEMENT",W/2,104,{align:"center"});
 pdf.setDrawColor(47,198,186);pdf.setLineWidth(.65);pdf.line(84,109,W-84,109);

 const title=(award.title||"COSMIC EXPLORER").toUpperCase();
 pdf.setTextColor(18,76,127);pdf.setFont("helvetica","bold");
 fitText(pdf,title,210,24,15);
 pdf.text(title,W/2,123.5,{align:"center"});

 pdf.setTextColor(72,94,121);pdf.setFont("helvetica","normal");pdf.setFontSize(10);
 pdf.text("Presented for successfully completing",W/2,132,{align:"center"});
 pdf.setTextColor(17,57,107);pdf.setFont("helvetica","bold");
 fitText(pdf,award.episode,200,11.5,9);
 pdf.text(award.episode,W/2,139,{align:"center"});

 pdf.setFillColor(230,248,249);pdf.roundedRect(96,144,105,12,4,4,"F");
 pdf.setTextColor(23,98,118);pdf.setFont("helvetica","bold");pdf.setFontSize(9.5);
 pdf.text(award.stars+"  |  "+award.achievement,W/2,152,{align:"center",maxWidth:96});

 pdf.setDrawColor(154,181,200);pdf.setLineWidth(.5);pdf.line(89,166,208,166);
 pdf.setTextColor(94,112,130);pdf.setFont("helvetica","normal");pdf.setFontSize(8);
 pdf.text("Explorer's name (optional: write in after downloading)",W/2,171,{align:"center"});

 const date=new Date().toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}).toUpperCase();
 pdf.setFontSize(7.5);pdf.setTextColor(88,113,135);
 pdf.text(date+"    |    ISSUED BY SAHYAM LABS",W/2,180,{align:"center"});
 pdf.setFontSize(6.6);pdf.setTextColor(112,131,150);
 pdf.text("Learning recognition for a game activity - not an accredited academic qualification",W/2,185,{align:"center"});

 pdf.setFont("helvetica","bold");pdf.setTextColor(166,207,255);pdf.setFontSize(8.5);
 pdf.text("CURIOSITY  -  DISCOVERY  -  WONDER",W/2,200,{align:"center"});
 return pdf.output("blob");
}

export function awardPdfFilename(award:SahyamAward){
 return award.filename.replace(/[^a-zA-Z0-9-_]/g,"-").replace(/-+/g,"-")+".pdf";
}