// Observe real TIME frames and Web Audio calls on an isolated test profile.
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = resolve(import.meta.dirname, '..');
const context = await chromium.launchPersistentContext(join(root, '.render', 'beats-' + Date.now()), {
  headless: true, channel: 'chromium', viewport: { width: 600, height: 520 },
  args: [`--disable-extensions-except=${root}`, `--load-extension=${root}`]
});
const errors = [];
context.on('page', page => page.on('pageerror', error => errors.push(error.message)));
try {
  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
  const url = `chrome-extension://${new URL(worker.url()).host}/popup.html`;
  await context.addInitScript(() => {
    window.notes = [];
    const start = OscillatorNode.prototype.start;
    const schedule = AudioParam.prototype.setValueAtTime;
    const values = new WeakMap();
    AudioParam.prototype.setValueAtTime = function (value, time) {
      values.set(this, value);
      return schedule.call(this, value, time);
    };
    OscillatorNode.prototype.start = function (...args) {
      notes.push({ freq: values.get(this.frequency), text: document.querySelector('#timer-value').textContent });
      return start.apply(this, args);
    };
  });
  const page = await context.newPage();
  page.setDefaultTimeout(4500);
  const open = async (view, surface) => {
    await view.goto(url + '?surface=' + surface);
    await view.locator('#screen:not([inert])').waitFor();
  };
  await open(page, 'popup');
  await page.click('#btn-settings');
  assert.equal(await page.isChecked('#set-tickSound'), false);
  await page.check('#set-tickSound');
  await page.waitForFunction(async () => (await chrome.storage.local.get('settings')).settings.tickSound);
  await page.click('#btn-back');
  await page.click('#btn-start-stop');
  await page.waitForFunction(() => notes.length === 3);
  await page.evaluate(() => { notes.length = 0; });
  await page.waitForFunction(() => notes.length >= 2);
  const pair = await page.evaluate(() => notes);
  assert.deepEqual(pair.map(note => note.text), ['00:00:01', '00:00:02']);
  assert.notEqual(pair[0].freq, pair[1].freq);
  console.log('PASS alternating tick on elapsed seconds, default opt-out');
  for (const [theme, effect] of Object.entries({
    'space-age': 'rocket-beat', arcade: 'laser-beat', editorial: 'pen-beat',
    steampunk: 'needle-beat', 'art-deco': 'fan-beat', nixie: 'voltage-beat'
  })) {
    await worker.evaluate(theme => chrome.storage.local.set({ theme }), theme);
    await page.locator(`#screen[data-theme="${theme}"]`).waitFor();
    await page.waitForFunction(name => document.querySelector('#timer-art')
      .getAnimations({ subtree: true }).some(animation => animation.animationName === name), effect);
    assert.equal(await page.locator('#count-value').getAttribute('aria-label'), '0');
  }
  console.log('PASS all six second animations, unchanged count');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => { notes.length = 0; });
  await page.waitForFunction(() => notes.length > 0);
  assert.equal(await page.locator('#timer-art.ticking').count(), 0);
  await page.click('#btn-awards');
  await page.evaluate(() => { notes.length = 0; });
  await page.waitForTimeout(1200);
  assert.equal(await page.evaluate(() => notes.length), 0);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => notes.length > 0);
  console.log('PASS reduced motion keeps audio, collection is quiet');

  const panel = await context.newPage();
  await open(panel, 'sidepanel');
  await panel.click('#btn-count'); // give both views a live AudioContext
  await panel.waitForFunction(() => notes.length > 0);
  await Promise.all([page, panel].map(view => view.evaluate(() => { notes.length = 0; })));
  await page.waitForFunction(() => notes.length >= 2);
  await panel.waitForTimeout(150);
  assert.equal(await panel.evaluate(() => notes.length), 0, 'two visible timers should sound only once');
  await page.close();
  await panel.waitForFunction(() => notes.length > 0, null, { timeout: 3000 });
  await panel.click('#btn-start-stop');
  await panel.locator('#timer:not(.is-running)').waitFor();
  await panel.evaluate(() => { notes.length = 0; });
  await panel.waitForTimeout(1200);
  assert.equal(await panel.evaluate(() => notes.length), 0, 'no ticks after STOP while SOUND remains enabled');
  await panel.click('#btn-start-stop');
  await panel.locator('#timer.is-running').waitFor();
  await panel.click('#btn-settings');
  await panel.uncheck('#set-sound');
  await panel.locator('#set-tickSound:disabled').waitFor({ state: 'attached' });
  await panel.click('#btn-back');
  await panel.evaluate(() => { notes.length = 0; });
  await panel.waitForTimeout(1200);
  assert.equal(await panel.evaluate(() => notes.length), 0);
  await panel.click('#btn-start-stop');
  await panel.locator('#timer:not(.is-running)').waitFor();
  assert.equal(await panel.locator('#timer-art.ticking').count(), 0);
  assert.deepEqual(errors, []);
  console.log('PASS single audio owner, handoff on close, mute, STOP');
} finally {
  await context.close();
}
