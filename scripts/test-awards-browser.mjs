// Run against the real service worker in a disposable, synthetic-data profile.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = resolve(import.meta.dirname, '..');
const qa = join(root, '.render', `awards-${Date.now()}`);
mkdirSync(qa, { recursive: true });
const context = await chromium.launchPersistentContext(join(qa, 'profile'), {
  headless: true, channel: 'chromium', locale: 'ja-JP',
  args: [`--disable-extensions-except=${root}`, `--load-extension=${root}`]
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.setDefaultTimeout(5000);
const capture = name => page.screenshot({ path: join(qa, name + '.png') });
const faces = {
  'space-age': ['liftoff', 'traverse'], arcade: ['warp', 'collect'], editorial: ['write', 'print'],
  steampunk: ['pressure', 'ratchet'], 'art-deco': ['unfold', 'traverse'], nixie: ['strike', 'strike']
};
const checkCount = n => page.waitForFunction(value =>
  document.getElementById('count-value').getAttribute('aria-label') === String(value), n);
try {
  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
  const url = `chrome-extension://${new URL(worker.url()).host}/popup.html`;
  const open = async (surface = 'popup') => {
    await page.goto(`${url}?surface=${surface}`);
    await page.locator('#screen:not([inert])').waitFor();
    await page.evaluate(() => document.fonts.ready);
  };
  const seed = async (theme, count = 9, history = { '2024-02-10': { count: 9, timeMs: 0 } }) =>
    worker.evaluate(data => chrome.storage.local.set(data), {
      theme, sessionCount: count, countUndo: null, history, displayPreferences: {},
      timer: { running: false, sessionElapsedMs: 1458000, runStartedAt: null },
      settings: { sound: false, themeEffects: true }
    });

  for (const [theme, expected] of Object.entries(faces)) {
    await seed(theme);
    await page.setViewportSize(['arcade', 'editorial'].includes(theme) ?
      { width: 360, height: 540 } : { width: 600, height: 520 });
    await open();
    assert.equal(await page.locator('.pip.lit').count(), 9);
    assert.equal(await page.locator('#award-toast').isVisible(), false);
    // Sample actual browser animations when the trigger changes. A trip
    // through the test runner can outlast a short hit under load.
    await page.evaluate(() => {
      window.observedAnimations = [[], []];
      ['timer-art', 'count-art'].forEach((id, i) => {
        const layer = document.getElementById(id);
        const observer = new MutationObserver(() => {
          if (!layer.classList.contains('playing')) return;
          for (const animation of layer.getAnimations({ subtree: true })) {
            window.observedAnimations[i].push(animation.animationName);
            animation.pause();
            animation.currentTime = 170;
          }
          observer.disconnect();
        });
        observer.observe(layer, { attributes: true, attributeFilter: ['class'] });
      });
    });
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await checkCount(10);
    await page.waitForFunction(names => names.every((name, i) =>
      window.observedAnimations[i].includes(name)), expected);
    await page.locator('#award-toast').waitFor();
    assert.equal(await page.locator('.pip.lit').count(), 10);
    assert.match(await page.locator('#award-toast').innerText(), /火花/);
    await capture(theme + '-unlock');
    await page.locator('#btn-undo-count').click();
    await checkCount(9);
    assert.equal(await page.locator('.pip.lit').count(), 9);
    assert.equal(await page.locator('#count-art.playing, #award-toast:not([hidden])').count(), 0);
    await page.locator('#timer').click();
    await page.locator('#timer:not(.is-running)').waitFor();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('#count-pad').click();
    await checkCount(10);
    await page.locator('#btn-start-stop').click();
    await page.locator('#timer.is-running').waitFor();
    assert.equal(await page.locator('.dial-art.playing').count(), 0);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    console.log('PASS', theme, 'START + COUNT motion, unlock, undo, reduced motion');
  }

  const history = {
    '2026-01-01': { count: 52, timeMs: 200000 },
    '2026-01-02': { count: 81, timeMs: 1600000 },
    '2026-01-03': { count: 9, timeMs: 2200000 }
  };
  await seed('space-age', 42, history);
  await open();
  await page.locator('#btn-awards').click();
  assert.equal(await page.locator('#earned-score').innerText(), '5 / 9');
  assert.equal(await page.locator('.badge-card:disabled').count(), 4);
  assert.match(await page.locator('#best-days li').first().innerText(), /2026-01-02/);
  await page.locator('#rank-time').click();
  assert.match(await page.locator('#best-days li').first().innerText(), /2026-01-03/);
  await page.locator('.badge-card').nth(1).click();
  await page.locator('.badge-card:nth-child(2)[aria-pressed=true]').waitFor();
  await capture('collection');
  await page.keyboard.press('Escape');
  await page.locator('#view-main').waitFor();
  await open();
  assert.match(await page.locator('#btn-awards').getAttribute('aria-label'), /炎/);
  assert.equal(await page.locator('#award-toast').isVisible(), false);
  await capture('main');
  await page.locator('#btn-settings').click();
  await page.locator('#set-themeEffects').uncheck();
  await page.waitForFunction(async () => !(await chrome.storage.local.get('settings')).settings.themeEffects);
  await page.locator('#btn-back').click();
  await page.locator('#btn-start-stop').click();
  await page.locator('#btn-count').click();
  await checkCount(43);
  assert.equal(await page.locator('.dial-art.playing').count(), 0);
  console.log('PASS pin persistence, device TOP 3, Escape and effects setting');

  for (const theme of Object.keys(faces)) {
    await seed(theme, 42, history);
    await page.setViewportSize({ width: 272, height: 390 });
    await open('floating');
    await page.locator('#btn-awards').click();
    await page.locator('#rank-time').click();
    await page.locator('#best-days').scrollIntoViewIfNeeded();
    assert.ok(await page.locator('#view-awards').evaluate(node => node.scrollWidth === node.clientWidth), theme);
    await page.keyboard.press('Escape');
    await page.locator('#view-main').waitFor();
  }
  console.log('PASS compact leaderboard navigation and no horizontal overflow');
  await seed('arcade', 0, { '2026-01-01': { count: 0, timeMs: 298000 } });
  await page.setViewportSize({ width: 360, height: 540 });
  await open();
  await page.locator('#btn-start-stop').click();
  await page.locator('#award-toast').waitFor();
  assert.match(await page.locator('#award-toast').innerText(), /発進/);
  await page.locator('#btn-awards').click();
  await capture('arcade-collection');
  page.once('dialog', dialog => dialog.accept());
  await page.keyboard.press('Escape');
  await page.locator('#btn-settings').click();
  await page.locator('#btn-clear').click();
  await page.locator('#btn-awards span').getByText('0/9').waitFor({ state: 'attached' });
  assert.deepEqual(errors, []);
  console.log('PASS live time unlock, explicit clear and no page errors. Screens:', qa);
} finally {
  await context.close();
}
