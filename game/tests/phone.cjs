const { chromium, devices } = require('playwright');
const SH = (process.env.SHOTS || require('path').join(__dirname, 'shots') + '/');
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  // portrait phone: rotate hint
  let ctx = await browser.newContext({ ...devices['Pixel 7'] });
  let page = await ctx.newPage();
  await page.goto('http://localhost:4173'); await page.waitForTimeout(600);
  await page.screenshot({ path: SH + 'phone-portrait.png' });
  await ctx.close();
  // landscape phone
  ctx = await browser.newContext({ ...devices['Pixel 7 landscape'] });
  page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://localhost:4173');
  await page.evaluate(() => localStorage.setItem('luna-nova.v2', JSON.stringify({ version: 2, activeId: 't1', settings: { voice: false, music: false, sfx: true, reducedMotion: false },
      profiles: [{ id: 't1', name: 'Ava', tier: 'explorer', suit: 'lilac', stars: {}, predictions: {}, journal: [], sky: [], equipped: { paint: 'classic', topper: 'none', decal: 'none' }, seenWorldIntro: { moon: true }, created: '' }] })));
  await page.reload(); await page.waitForTimeout(600);
  await page.screenshot({ path: SH + 'phone-title.png' });
  await page.tap('.btn-play', { force: true }); await page.waitForTimeout(500);
  await page.screenshot({ path: SH + 'phone-ship.png' });
  await page.tap('.r-bridge', { force: true }); await page.waitForTimeout(400);
  await page.tap('.dest.open', { force: true }); await page.waitForTimeout(500);
  await page.screenshot({ path: SH + 'phone-world.png' });
  await page.tap('.node >> nth=0', { force: true }); await page.waitForTimeout(600);
  await page.tap('.skip', { force: true }); await page.waitForTimeout(500);
  await page.tap('.predict-option >> nth=1', { force: true }); await page.waitForTimeout(2000);
  const tf = await page.evaluate(() => { const r = document.querySelector('.stage').getBoundingClientRect(); return { x: r.left, y: r.top, s: r.width / 1024 }; });
  console.log('stage', JSON.stringify(tf));
  // touch-drag Moon from e=300 to e=180 using CDP touch events
  const client = await ctx.newCDPSession(page);
  const P = (e) => { const th = (180 + e) * Math.PI / 180; return { x: tf.x + (360 + 165 * Math.cos(th)) * tf.s, y: tf.y + (275 - 165 * Math.sin(th)) * tf.s }; };
  let p = P(300);
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] });
  for (let i = 1; i <= 20; i++) { p = P(300 - 120 * i / 20); await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [p] }); await page.waitForTimeout(20); }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(900);
  const st = await page.evaluate(() => { const s = window.__lnGame.scene.getScene('orbit'); return { e: Math.round(s.e), task: s.taskIndex }; });
  console.log('after touch drag', JSON.stringify(st));
  await page.screenshot({ path: SH + 'phone-play.png' });
  console.log('errors', JSON.stringify(errors));
  await browser.close();
})();
