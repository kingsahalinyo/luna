import React from "react";
import {Link} from "react-router-dom";
import {Button} from "../components/Button";
import {ArrowLeft,Printer,BookOpen,Star,Rocket} from "lucide-react";
import s from "./activity-pack.module.css";
function Stars(){return <div className={s.starRow}>☆ ☆ ☆ ☆ ☆</div>}
export default function ActivityPack(){return <div className={s.app}>
<header className={s.header}><div className={s.top}><Button asChild variant="ghost"><Link to="/"><ArrowLeft size={18}/> Back to clubhouse</Link></Button><strong>⭐ LUNA & NOVA · SPACE ACTIVITY PACK</strong></div></header>
<main className={s.main}>
 <section className={s.intro}><div><span>✦ PRINTABLE COMPANION PACK</span><h1>Space fun, <em>off screen!</em></h1><p>Seven activity pages and a grown-up science guide to accompany all five Luna & Nova adventures. Print them for home, astronomy clubs, or classroom practice.</p><Button size="lg" onClick={()=>window.print()}><Printer size={20}/> Print all 8 pages</Button><small>In your print dialog, choose “Save as PDF” if you prefer a digital copy.</small></div><img src="/_cdn/static/66eb3b3a-87be-436a-98bd-e087713b59a1.webp" alt="Luna, your cheerful astronaut friend"/></section>
 <div className={s.pageList}>
 <section className={s.sheet} id="moon-activity"><div className={s.sheetHeader}><span>🌙 EPISODE 01 · WORKSHEET 1</span><strong>MOON SCIENCE LAB</strong></div><div className={s.name}>Space Detective's name: <span>________________________________________________</span></div><h2>The Moon's changing face</h2><p>Our Moon stays round. We see different amounts of its sunlit half as it orbits Earth. Draw each Moon phase in the blank circle below!</p>
 <div className={s.moons}>{["New Moon","Crescent","Quarter","Full Moon"].map(n=><div key={n}><div className={s.moonCircle}/><strong>{n}</strong></div>)}</div>
 <div className={s.answerArea}><strong>Circle the correct answer:</strong><p>Does Earth's shadow normally cause the Moon's phases?</p><div>☐ Yes &nbsp;&nbsp;&nbsp;&nbsp; ☐ No</div></div>
 <div className={s.answerArea}><strong>Tell Luna:</strong><p>Why can we sometimes see only a crescent Moon?</p><div className={s.writingLine}/><div className={s.writingLine}/></div>
 <Stars/></section>

 <section className={s.sheet} id="planet-activity"><div className={s.sheetHeader}><span>🪐 EPISODE 02 · WORKSHEET 2</span><strong>EXOPLANET LAB</strong></div><div className={s.name}>Space Detective's name: <span>________________________________________________</span></div><h2>Catch a hidden planet!</h2><p>When a planet passes in front of a distant star, the star's brightness can dip a little. Astronomers look for patterns in that brightness.</p>
 <div className={s.diagramBox}><div className={s.diagramRow}><span>☀️</span><span>🪐</span><span>🔭</span></div><div className={s.diagramLabels}><span>STAR</span><span>PLANET</span><span>TELESCOPE</span></div></div>
 <strong className={s.smallTitle}>ACTIVITY: DRAW THE DIP</strong><p>On the empty graph below, draw a line that starts high, dips a little in the middle, then returns high. Label the dip.</p>
 <div className={s.graphPaper}><div className={s.axisY}>BRIGHTNESS ↑</div><div className={s.axisX}>TIME →</div></div>
 <div className={s.answerArea}><strong>Which discovery is most convincing?</strong><p>☐ A star that never changes &nbsp;&nbsp; ☐ Dips that repeat regularly &nbsp;&nbsp; ☐ A single flash</p></div>
 <Stars/></section>

 <section className={s.sheet} id="constellation-activity"><div className={s.sheetHeader}><span>🌌 EPISODE 03 · WORKSHEET 3</span><strong>THE LOST STAR MAP</strong></div>
 <div className={s.name}>Space Detective's name: <span>________________________________________________</span></div>
 <h2>Connect your own star picture!</h2><p>People can imagine shapes between stars in the night sky. Connect the numbered stars from 1 to 5 to create your own playful star picture. Give it a name!</p>
 <div className={s.constellationChart}><svg viewBox="0 0 610 248" width="100%" role="img" aria-label="Connect five numbered stars in the blank star map">
 <rect width="610" height="248" rx="18" fill="#29275d"/>
 {[{x:85,y:154,n:1},{x:172,y:60,n:2},{x:294,y:169,n:3},{x:402,y:62,n:4},{x:526,y:171,n:5}].map(a=><g key={a.n}><circle cx={a.x} cy={a.y} r="18" fill="#fff3c8" opacity=".13"/><circle cx={a.x} cy={a.y} r="7" fill="#ffe7a2"/><text x={a.x+15} y={a.y-14} fontSize="17" fill="white" fontWeight="bold">{a.n}</text></g>)}
 </svg></div>
 <div className={s.answerArea}><strong>I call my star picture:</strong><div className={s.writingLine}/><p>Did you just create an official constellation? &nbsp; ☐ Yes &nbsp;&nbsp; ☐ No</p></div>
 <div className={s.answerArea}><strong>Circle the correct answer:</strong><p>What is the Big Dipper?</p><div>☐ A planet &nbsp;&nbsp; ☐ An asterism inside Ursa Major &nbsp;&nbsp; ☐ A star</div></div><p>Science note: real stars that appear close together in the sky may be far apart in space. This is an invented drawing, not an accurate sky map.</p>
 <Stars/></section>

 <section className={s.sheet} id="stargazing-activity"><div className={s.sheetHeader}><span>🌠 EPISODE 04 · WORKSHEET 4</span><strong>STARGAZING JOURNAL</strong></div>
 <div className={s.name}>Space Detective's name: <span>________________________________________________</span></div>
 <h2>What can you see in the night sky?</h2><p>Imagine visiting the Space Club's safe observatory garden with a trusted adult. Draw a nighttime Moon and two stars in the circles below.</p>
 <div className={s.moons}>{["Moon","Red star","Blue star"].map(n=><div key={n}><div className={s.moonCircle}/><strong>{n}</strong></div>)}</div>
 <div className={s.answerArea}><strong>Think like an astronomer:</strong><p>Where is it usually easier to notice faint stars?</p><div>☐ Under very bright city lights &nbsp;&nbsp; ☐ Under a darker, clear sky</div></div>
 <div className={s.answerArea}><strong>Sky journal:</strong><p>Why do many stars appear to move across the sky during the night?</p><div className={s.writingLine}/><div className={s.writingLine}/></div><p>Real stargazing is optional. You can complete this worksheet indoors—no night-time trip required.</p><Stars/></section>

 <section className={s.sheet} id="telescope-activity"><div className={s.sheetHeader}><span>🔭 EPISODE 05 · WORKSHEET 5</span><strong>TELESCOPE EXPLORER</strong></div>
 <div className={s.name}>Space Detective's name: <span>________________________________________________</span></div>
 <h2>How does a telescope work?</h2><p>Telescopes collect and focus light. Label three important parts of a simple telescope in your own words.</p>
 <div className={s.diagramBox}><div className={s.diagramRow}><span>🔍</span><span>👁️</span><span>🔧</span></div><div className={s.diagramLabels}><span>OBJECTIVE</span><span>EYEPIECE</span><span>MOUNT</span></div></div>
 <div className={s.answerArea}><strong>Match the telescope designs:</strong><p>A refractor uses a &nbsp; ☐ Lens &nbsp; ☐ Mirror</p><p>A reflector uses a &nbsp; ☐ Lens &nbsp; ☐ Mirror</p></div>
 <div className={s.answerArea}><strong>What does a wider objective usually do?</strong><div>☐ Collects more light &nbsp;&nbsp; ☐ Moves the Moon closer to Earth</div></div>
 <div className={s.answerArea}><strong>Circle the safe beginner target:</strong><div>☐ The Sun &nbsp;&nbsp; ☐ The nighttime Moon</div></div>
 <p><strong>IMPORTANT:</strong> Never look at the Sun through a telescope or binoculars. Real equipment should be used only with knowledgeable adult supervision.</p><Stars/></section>

 <section className={s.sheet} id="journal"><div className={s.sheetHeader}><span>🔎 SPACE DETECTIVE CHALLENGE</span><strong>MY CLUE JOURNAL</strong></div><div className={s.name}>Space Detective's name: <span>________________________________________________</span></div><h2>Five big discoveries</h2><p>Complete any of the five adventures and write down a fact you learned from each clue. Color a star when you solve it.</p>
 <div className={s.cluePages}>{[1,2,3,4,5].map(i=><div key={i}><strong>CLUE {i} &nbsp; ☆</strong><div className={s.writingLine}/><div className={s.writingLine}/></div>)}</div>
 <div className={s.secretQuestion}><strong>MY FAVORITE SPACE DISCOVERY WAS...</strong><div className={s.writingLine}/><div className={s.writingLine}/></div>
 <Stars/></section>

 <section className={s.sheet} id="stickers"><div className={s.sheetHeader}><span>⭐ CUT & COLLECT</span><strong>SPACE STICKER SHEET</strong></div><h2>Your cosmic reward collection!</h2><p>Color, cut out, or tape these badges into your detective journal. Ask a grown-up for help with scissors.</p>
 <div className={s.stickerGrid}>{[{e:"🌙",n:"Moon Spotter"},{e:"🚀",n:"Junior Explorer"},{e:"🪐",n:"Planet Hunter"},{e:"⭐",n:"Star Scientist"},{e:"🔭",n:"Telescope Hero"},{e:"🌗",n:"Light Detective"},{e:"🤖",n:"Nova's Friend"},{e:"🌟",n:"Space Detective"},{e:"🏆",n:"Mystery Master"}].map(x=><div key={x.n}><span>{x.e}</span><strong>{x.n}</strong></div>)}</div>
 <div className={s.stickerNote}>ALL STARS EARNED BY CURIOSITY, KINDNESS AND SCIENCE!</div>
 <Stars/></section>

 <section className={s.sheet} id="adults"><div className={s.sheetHeader}><span>📚 FOR PARENTS & EDUCATORS</span><strong>ANSWER & DISCUSSION GUIDE</strong></div><h2>Turn playtime into learning</h2><p>The worksheets support ages roughly 7–11. Help younger readers as needed. This short guide provides the science behind each episode.</p>
 <div className={s.guideGrid}><div><h3>🌙 Moon mission</h3><p><strong>Phases:</strong> The Moon's changing appearance comes from our view of its sunlit half, not normally Earth's shadow.</p><p><strong>Far side:</strong> Faces away from Earth but still experiences daytime and nighttime.</p><p><strong>Radio link:</strong> A suitable relay spacecraft can pass messages to a far-side rover when direct line of sight is blocked.</p></div><div><h3>🪐 Exoplanet mission</h3><p><strong>Transit:</strong> A planet crossing in front of a star can block a small fraction of its light.</p><p><strong>Light curve:</strong> A dip appears as the star grows slightly dimmer and then returns to normal.</p><p><strong>Repeating dips:</strong> Suggest an orbiting planet, but do not prove it without further checks.</p></div></div>
 <div className={s.guideGrid}><div><h3>🌌 Constellation mission</h3><p><strong>Star patterns:</strong> The International Astronomical Union recognizes 88 official constellations as regions of the sky.</p><p><strong>Orion:</strong> Orion's Belt is a famous three-star pattern. The Southern Cross belongs to Crux.</p><p><strong>Asterisms:</strong> The Big Dipper is an asterism within Ursa Major, not a separate official constellation.</p></div></div><div className={s.guideGrid}><div><h3>🌠 Stargazing mission</h3><p><strong>Light pollution:</strong> Nearby artificial lighting brightens the sky and hides many faint stars.</p><p><strong>Star colors:</strong> Blue stars generally have higher surface temperatures than red stars.</p><p><strong>Apparent motion:</strong> Earth rotates, so many stars seem to move across our sky.</p></div><div><h3>🔭 Telescope mission</h3><p><strong>Optics:</strong> Refractors use lenses; reflectors use mirrors to gather and focus light.</p><p><strong>Focus:</strong> Adjusting the eyepiece or detector position makes an image sharp.</p><p><strong>Aperture:</strong> Wider objectives generally gather more light; magnification alone is not the same as clarity.</p><p><strong>Safety:</strong> Never look at the Sun through telescopes or binoculars.</p></div></div><div className={s.questions}><h3>Ask your detective</h3><p>1. Why does the Moon sometimes look like a crescent?</p><p>2. Can the Moon's far side get sunlight?</p><p>3. How do scientists study a planet they cannot see directly?</p><p>4. What makes Orion's Belt and the Big Dipper recognizable star patterns?</p><p>5. Why does a telescope with a larger objective collect more light?</p></div>
 <div className={s.rights}>This companion pack is provided for individual and educational practice. The current prototype has no classroom license or paid-access system attached.</div><Stars/></section>
 </div>
</main><footer className={s.footer}>⭐ Luna & Nova Space Adventures · Playful mysteries that teach real space science</footer>
</div>}
