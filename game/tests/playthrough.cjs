// Plays missions 1-6 end to end for a given tier. Usage: node all.cjs explorer|navigator [w h]
const { chromium } = require('playwright');
const SH = (process.env.SHOTS || require('path').join(__dirname, 'shots') + '/');
const tier = process.argv[2] || 'explorer';
const VW = +(process.argv[3] || 1024), VH = +(process.argv[4] || 576);
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: VW, height: VH } });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.goto('http://localhost:4173');
  await page.evaluate((tier) => {
    localStorage.setItem('luna-nova.v2', JSON.stringify({ version: 2, activeId: 't1', settings: { voice: false, music: false, sfx: true, reducedMotion: false },
      profiles: [{ id: 't1', name: 'Tester', tier, suit: 'teal', stars: {}, predictions: {}, journal: [], sky: [], equipped: { paint: 'classic', topper: 'none', decal: 'none' }, seenWorldIntro: { moon: true }, created: '' }] }));
  }, tier);
  await page.reload();
  await page.waitForTimeout(500); await page.click('text=Play', { force: true }); await page.waitForTimeout(400);
  // stage -> page coordinate transform
  const T = async () => page.evaluate(() => { const r = document.querySelector('.stage').getBoundingClientRect(); return { x: r.left, y: r.top, s: r.width / 1024 }; });
  const tf = await T();
  const P = (x, y) => [tf.x + x * tf.s, tf.y + y * tf.s];
  const click = async (x, y) => { const [a, b] = P(x, y); await page.mouse.click(a, b); };
  const scene = (expr) => page.evaluate(expr);
  const c = (sel) => page.click(sel, { force: true });
  const skipAll = async () => { for (let i = 0; i < 3; i++) { if (await page.$('.skip')) { await c('.skip'); await page.waitForTimeout(500); } } };
  async function finish(n) {
    await page.waitForSelector('.dialogue, .word', { timeout: 15000 });
    await skipAll();
    await page.waitForSelector('text=Got it!', { timeout: 8000 });
    await page.screenshot({ path: SH + `${tier}-m${n}-word.png` });
    await c('text=Got it!');
    await page.waitForSelector('.complete', { timeout: 5000 });
    await page.waitForTimeout(1600);
    await page.screenshot({ path: SH + `${tier}-m${n}-done.png` });
    const stars = await page.$$eval('.big-star.lit', e => e.length);
    console.log(`mission ${n} complete, stars=${stars}`);
    await c('text=Moon map');
    await page.waitForTimeout(300);
  }
  async function open(n, pick) {
    // give enough stars to unlock everything
    await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('luna-nova.v2')); });
    if (!(await page.$('.node'))) {
      await c('text=Bridge'); await page.waitForTimeout(300);
      await c('.dest.open'); await page.waitForTimeout(400);
    }
    await c(`.node >> nth=${n - 1}`); await page.waitForTimeout(600);
    await skipAll();
    if (pick !== undefined) { await page.waitForSelector('.predict-option'); await c(`.predict-option >> nth=${pick}`); }
    await page.waitForSelector('canvas'); await page.waitForTimeout(1500);
  }
  const posFor = (EX, EY, R, e) => { const th = (180 + e) * Math.PI / 180; return [EX + R * Math.cos(th), EY - R * Math.sin(th)]; };
  async function drag(pts) {
    const [a, b] = P(...pts[0]); await page.mouse.move(a, b); await page.mouse.down();
    for (const p of pts.slice(1)) { const [x, y] = P(...p); await page.mouse.move(x, y, { steps: 3 }); await page.waitForTimeout(12); }
    await page.mouse.up();
  }
  async function orbitDrag(EX, EY, R, from, to) {
    let d = to - from; if (d > 180) d -= 360; if (d < -180) d += 360;
    const pts = []; for (let i = 0; i <= 16; i++) pts.push(posFor(EX, EY, R, from + d * i / 16));
    await drag(pts); await page.waitForTimeout(800);
  }

  if ((+process.env.START||1) <= 1) { // ---------- Mission 1
  await open(1, 1);
  const targets1 = tier === 'navigator' ? [180, 90, 270, 320, 0] : [180, 90, 40, 0];
  let cur = 300;
  for (const t of targets1) { await orbitDrag(360, 275, 165, cur, t); cur = t; }
  await click(812, 510); await page.waitForTimeout(300);
  await orbitDrag(360, 275, 165, cur, 180);
  await page.screenshot({ path: SH + `${tier}-m1-play.png` });
  await finish(1);
  }

  // unlock all by granting stars
  await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('luna-nova.v2')); d.profiles[0].stars['moon-shapes'] = 3; d.profiles[0].stars['phase-catcher'] = d.profiles[0].stars['phase-catcher'] || 3; localStorage.setItem('luna-nova.v2', JSON.stringify(d)); });
  await page.reload(); await page.waitForTimeout(500); await c('text=Play'); await page.waitForTimeout(400);

  if ((+process.env.START||1) <= 2) { // ---------- Mission 2: snap when matching
  await open(2);
  for (let guard = 0; guard < 400; guard++) {
    const st = await scene(() => { const s = window.__lnGame.scene.getScene('catcher'); return { e: s.e, t: s.targets[s.idx], fin: s.finished }; });
    if (st.fin) break;
    let gap = Math.abs(((st.e - st.t) % 360 + 360) % 360); if (gap > 180) gap = 360 - gap;
    if (gap < 6) { await click(812, 490); await page.waitForTimeout(800); } else await page.waitForTimeout(40);
  }
  await page.screenshot({ path: SH + `${tier}-m2-play.png` });
  await finish(2);
  }

  if ((+process.env.START||1) <= 3) { // ---------- Mission 3: drag cards to slots
  await open(3, 1);
  const cards = await scene(() => { const s = window.__lnGame.scene.getScene('month'); return s.cards.map(c => ({ e: c.e, x: c.c.x, y: c.c.y })); });
  // one wrong drop first to test feedback
  { const k = cards[0]; const wrongE = (k.e + 180) % 360; await drag([[k.x, k.y], posFor(380, 290, 160, wrongE)]); await page.waitForTimeout(700); }
  await page.screenshot({ path: SH + `${tier}-m3-wrong.png` });
  for (const k of cards) { await drag([[k.x, k.y], [(k.x + posFor(380, 290, 160, k.e)[0]) / 2, (k.y + posFor(380, 290, 160, k.e)[1]) / 2], posFor(380, 290, 160, k.e)]); await page.waitForTimeout(450); }
  await page.waitForTimeout(3000);
  await page.screenshot({ path: SH + `${tier}-m3-play.png` });
  await page.waitForTimeout(7000);
  await finish(3);
  }

  if ((+process.env.START||1) <= 4) { // ---------- Mission 4: spin, then far side
  await open(4, 1);
  await page.waitForTimeout(2500);
  await page.screenshot({ path: SH + `${tier}-m4-nospin.png` });
  if (tier === 'navigator') { for (let i = 0; i < 4; i++) { await click(932, 440); await page.waitForTimeout(150); } }
  else await click(812, 450);
  await page.waitForTimeout(6000);
  await page.screenshot({ path: SH + `${tier}-m4-spin.png` });
  await page.waitForTimeout(9000);
  const st4 = await scene(() => { const s = window.__lnGame.scene.getScene('sameface'); return { part: s.part, e: s.e }; });
  console.log('m4 state', JSON.stringify(st4));
  await orbitDrag(350, 285, 160, 180, 0);
  await page.screenshot({ path: SH + `${tier}-m4-far.png` });
  await finish(4);
  }

  if ((+process.env.START||1) <= 5) { // ---------- Mission 5: jumps then lander
  await open(5, 0);
  await click(860, 480); await page.waitForTimeout(1200);
  await click(800, 260); await page.waitForTimeout(400);
  await click(860, 480); await page.waitForTimeout(1200);
  await page.screenshot({ path: SH + `${tier}-m5-jump.png` });
  await page.waitForTimeout(4500);
  // simple controller: thrust when falling too fast for the remaining height
  const [tx, ty] = P(860, 470);
  let down = false;
  for (let i = 0; i < 600; i++) {
    const st = await scene(() => { const s = window.__lnGame.scene.getScene('hop'); return { ly: s.ly, lv: s.lv, part: s.part, landed: s.landed }; });
    if (st.part === 'done') break;
    const want = st.lv > 30 + (470 - st.ly) * 0.12;
    if (want && !down) { await page.mouse.move(tx, ty); await page.mouse.down(); down = true; }
    if (!want && down) { await page.mouse.up(); down = false; }
    await page.waitForTimeout(25);
  }
  if (down) await page.mouse.up();
  await page.screenshot({ path: SH + `${tier}-m5-land.png` });
  await finish(5);
  }

  // ---------- Mission 6: craters
  await open(6, 1);
  await click(300, 400); await page.waitForTimeout(1500); // any
  await click(936, 150); await click(936, 262); await click(400, 420); await page.waitForTimeout(1800); // big fast
  await click(816, 150); await click(816, 262); await click(200, 330); await page.waitForTimeout(1800); // tiny
  if (tier === 'navigator') { await click(560, 360); await page.waitForTimeout(1200); await click(936, 262); await click(620, 450); await page.waitForTimeout(2000); }
  await page.waitForTimeout(1500);
  await page.screenshot({ path: SH + `${tier}-m6-moon.png` });
  await click(876, 460); await page.waitForTimeout(600); // go to earth
  await click(816, 150); await click(300, 400); await page.waitForTimeout(2200); // small burns
  await page.screenshot({ path: SH + `${tier}-m6-burn.png` });
  await page.waitForTimeout(1200);
  await click(936, 150); await click(400, 420); await page.waitForTimeout(1800); // big on earth
  await click(876, 534); await page.waitForTimeout(1000);
  await page.screenshot({ path: SH + `${tier}-m6-rain.png` });
  await page.waitForTimeout(2500);
  await finish(6);

  // rooms
  await c('.round-btn'); await page.waitForTimeout(300); await c('.round-btn'); await page.waitForTimeout(300);
  await c('text=Star Journal'); await page.waitForTimeout(500);
  await page.screenshot({ path: SH + `${tier}-journal.png` });
  await c('text=Sky Log'); await c('.sky-choice >> nth=3'); await page.waitForTimeout(500);
  await page.screenshot({ path: SH + `${tier}-sky.png` });
  await c('.round-btn'); await c('text=Workshop'); await page.waitForTimeout(400);
  await c('.ws-item >> nth=2'); await page.waitForTimeout(300);
  await page.screenshot({ path: SH + `${tier}-workshop.png` });
  await c('.round-btn'); await c('text=Sandbox Deck'); await page.waitForTimeout(400);
  await page.screenshot({ path: SH + `${tier}-sandbox.png` });
  console.log('errors:', JSON.stringify(errors.slice(0, 10)));
  await browser.close();
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
