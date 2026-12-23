import test from 'node:test';
import assert from 'node:assert/strict';
import { progress, bestDays } from '../src/awards.js';
import { createStore } from '../src/controller.js';
import { mergeState } from '../src/storage.js';
import { addIntervalToHistory } from '../src/time.js';

const ids = history => progress(history).earned.map(a => a.id);
const day = (count, timeMs = 0) => ({ count, timeMs });

test('medals include legacy history, with independent thresholds and no credit for empty days', () => {
  const log = {
    '2022-10-20': day(9, 239999),
    '2026-01-02': day(0, 60000),
    '2026-01-03': day(0, 59999),
    '2026-01-04': day(0),
    '2026-02-29': day(3000),
    invalid: day(3000, 3.6e8)
  };
  assert.deepEqual(progress(log).totals, { count: 9, minutes: 5, days: 2 });
  assert.deepEqual(ids(log), ['minutes-1']);
  log['2026-01-04'] = day(1);
  assert.deepEqual(ids(log), ['count-1', 'minutes-1', 'days-1']);
  assert.deepEqual(ids({ '2026-01-01': day(100, 3600000) }), ['count-1', 'count-2', 'minutes-1', 'minutes-2']);
  const full = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [
    '2026-01-' + String(i + 1).padStart(2, '0'), day(i === 0 ? 971 : 1, 1200000)
  ]));
  assert.equal(ids(full).length, 9);
});

test('live time can unlock a medal across midnight without writing or crediting time twice', () => {
  const before = new Date(2026, 11, 31, 23, 58).getTime();
  const log = { '2022-03-03': day(1) };
  assert.deepEqual(ids(addIntervalToHistory(log, before, before + 299999)), ['days-1']);
  const live = addIntervalToHistory(log, before, before + 300000);
  assert.deepEqual(ids(live), ['minutes-1', 'days-1']);
  assert.deepEqual(log, { '2022-03-03': day(1) });
  assert.deepEqual(bestDays(live, 'timeMs'), [
    { key: '2027-01-01', value: 180000 }, { key: '2026-12-31', value: 120000 }
  ]);
});

test('daily podium ranks independent metrics, prefers recent ties and omits empty days', () => {
  const log = { '2026-09-01': day(8, 3000), '2026-09-03': day(8, 4000),
    '2026-09-02': day(10, 999), '2026-09-04': day(7), '2026-09-05': day(0, 4100) };
  assert.deepEqual(bestDays(log, 'count'), [
    { key: '2026-09-02', value: 10 }, { key: '2026-09-03', value: 8 }, { key: '2026-09-01', value: 8 }
  ]);
  assert.deepEqual(bestDays(log, 'timeMs').map(d => d.value), [4100, 4000, 3000]);
  assert.deepEqual(bestDays({ '2026-09-01': day(0) }, 'count'), []);
});

test('COUNT and UNDO change earned medals; a session reset retains them and a full clear removes the pin', async () => {
  const log = { history: { '2026-01-02': day(9) } };
  const storage = { async get() { return structuredClone(log); }, async set(patch) { Object.assign(log, structuredClone(patch)); } };
  const { dispatch } = createStore(storage, () => new Date(2026, 9, 10).getTime());
  const { state } = await dispatch({ action: 'count' });
  assert.deepEqual(ids(state.history), ['count-1']);
  await dispatch({ action: 'preferences', value: { badge: 'count-1' } });
  assert.equal((await dispatch({ action: 'preferences', value: { mode: 'sidepanel' } })).preferences.badge, 'count-1');
  await dispatch({ action: 'undoCount', receiptId: state.countUndo.id });
  assert.deepEqual(ids(log.history), []);
  await dispatch({ action: 'count' });
  await dispatch({ action: 'resetSession' });
  assert.deepEqual(ids(log.history), ['count-1']);
  await dispatch({ action: 'clear' });
  assert.deepEqual(ids(log.history), []);
  assert.equal(log.displayPreferences.badge, undefined);
});

test('upgrades preserve opt-out while supporting a separate switch for instrument effects', () => {
  assert.equal(mergeState({ settings: { flyText: false, chainEffect: false } }).settings.themeEffects, false);
  assert.equal(mergeState({ settings: { themeEffects: true, flyText: false, chainEffect: false } }).settings.themeEffects, true);
  assert.equal(mergeState({ settings: { themeEffects: false } }).settings.themeEffects, false);
});
