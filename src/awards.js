import { validDay } from './storage.js';
import { formatCount, formatDuration } from './time.js';

// Progress is a view of the same daily ledger as STATS. No parallel lifetime
// counters or receipts to drift on undo, midnight, restarts or data clearing.
export const awards = [
  ['count', 10, 'Spark', '火花', 'M26 6 12 23h8l-2 11 13-18h-8z'],
  ['count', 100, 'Blaze', '炎', 'M20 7Q30 13 24 20L31 16Q35 30 22 33Q29 27 20 22Q15 28 19 33Q6 28 12 15L16 20Q21 17 20 7'],
  ['count', 1000, 'Nova', '超新星', 'M21 5 24 15 34 10 29 20 37 24 26 25 27 35 21 28 14 35 16 25 5 24 13 20 8 10 18 15Z'],
  ['minutes', 5, 'Launch', '発進', 'M12 22Q16 9 33 8Q32 24 19 29ZM14 18 8 19 14 13 20 13M23 26 23 33 29 27 29 21M16 27 9 32 13 24M25 13a3 3 0 1 0 .01 0'],
  ['minutes', 60, 'Orbit', '軌道', 'M11 22a10 10 0 0 1 19-6ZM12 26l19-6a10 10 0 0 1-19 6M6 27l29-14 1 2L7 29Z'],
  ['minutes', 600, 'Eclipse', '月食', 'M24 7a13 13 0 1 0 10 20A14 14 0 0 1 24 7M29 9l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5z'],
  ['days', 3, 'Summit', '登頂', 'M9 30 20 13V7l12 3-10 4 11 16ZM16 23l4-2 5 2-4-7Z'],
  ['days', 7, 'Sunrise', '夜明け', 'M9 26a12 12 0 0 1 24 0ZM10 28h22v2H10ZM15 32h12v2H15ZM20 6h2v6h-2zM6 13l2-2 5 5-2 2ZM29 16l5-5 2 2-5 5Z'],
  ['days', 30, 'Royal', '王冠', 'M7 13l8 6 6-10 6 10 8-6-4 14H11ZM11 29h20v3H11zM21 18l-3 4 3 3 3-3Z']
].map(([metric, goal, en, ja, path], i) => ({
  metric, goal, en, ja, path, id: `${metric}-${i % 3 + 1}`, tier: i % 3
}));

export function progress(history) {
  let count = 0, timeMs = 0, days = 0;
  for (const [key, day] of Object.entries(history)) {
    if (!validDay(key)) continue;
    count += day.count;
    timeMs += day.timeMs;
    // A stray START/STOP doesn't earn a day. No consecutive days required.
    if (day.count > 0 || day.timeMs >= 60000) days++;
  }
  const totals = { count, minutes: Math.floor(timeMs / 60000), days };
  const earned = awards.filter(a => totals[a.metric] >= a.goal);
  return { totals, earned };
}

export function bestDays(history, metric) {
  return Object.entries(history)
    .filter(([date, day]) => validDay(date) && day[metric] >= (metric === 'count' ? 1 : 1000))
    .sort(([a, one], [b, two]) => two[metric] - one[metric] || b.localeCompare(a))
    .slice(0, 3)
    .map(([key, day]) => ({ key, value: day[metric] }));
}

// Enamel pins share a metal bevel. All geometry and colors are bundled constants.
const cup = 'M12 9h18v3h6v4q0 8-9 8l-4 3v3h5v3H14v-3h5v-3l-4-3q-9 0-9-8v-4h6ZM12 15H9q0 5 5 6ZM30 15h3q0 5-5 6Z';
function pin(award) {
  const metal = ['#ffa875', '#a8ecff', '#ffdf74'][award?.tier ?? 2];
  const enamel = { count: '#9e301b', minutes: '#165c88', days: '#126452' }[award?.metric] || '#3d301a';
  return `<svg viewBox="0 0 42 42" aria-hidden="true" class="pin" style="color:${metal}">
    <path d="M21 1 36 7 41 21 35 34 21 41 7 34 1 21 6 7Z" fill="currentColor" stroke="#432b1c" stroke-width="1.2"/>
    <path d="M2 21 7 7 21 2 36 8 21 21Z" fill="#fff" opacity=".45"/>
    <path d="M2 21 21 32 40 21 35 34 21 40 7 34Z" opacity=".32"/>
    <circle cx="21" cy="21" r="16.5" fill="${enamel}" stroke="#442921"/>
    <path d="${award?.path || cup}" fill="currentColor" fill-rule="evenodd"/>
    <path d="M5 19A16 16 0 0 1 35 13Q13 15 7 26Z" fill="white" opacity=".14"/>
    <path d="M8 29Q21 44 34 29" fill="none" stroke="#fff" opacity=".6"/>
  </svg>`;
}

export function createAwardsPanel(doc, onPin, japanese) {
  const $ = id => doc.getElementById(id);
  const tr = (en, ja) => japanese ? ja : en;
  const name = a => japanese ? a.ja : a.en;
  const units = { count: tr(' hits', '回'), minutes: tr(' min', '分'), days: tr(' days', '日') };
  const button = $('btn-awards'), grid = $('badge-grid'), toast = $('award-toast');
  const board = $('best-days');
  let selected = 'count', current, lastEarned, lastPin, toastTimer;
  const cards = awards.map(a => {
    const node = doc.createElement('button');
    node.type = 'button';
    node.className = 'badge-card';
    node.innerHTML = `${pin(a)}<b>${name(a)}</b><small></small><i></i>`;
    node.addEventListener('click', () => onPin(a.id));
    return node;
  });
  grid.replaceChildren(...cards);
  $('badge-hint').textContent = tr('Pick a medal to wear it. A day counts after 1 hit or 1 minute.',
    '獲得したメダルを選んで装着。1カウントまたは計測1分で利用1日。');
  $('best-title').textContent = tr('PERSONAL BESTS', '自己ベスト');
  $('board-hint').textContent = tr('Top 3 days · This device only', '日別 TOP 3 ・ この端末のみ');
  const tabs = { count: $('rank-count'), timeMs: $('rank-time') };
  function renderBoard() {
    for (const [key, tab] of Object.entries(tabs)) tab.setAttribute('aria-pressed', String(key === selected));
    const rows = bestDays(current.history, selected);
    board.replaceChildren(...Array.from({ length: 3 }, (_, i) => {
      const item = doc.createElement('li'), row = rows[i];
      const value = !row ? '—' : selected === 'count' ? formatCount(row.value) : formatDuration(row.value);
      item.innerHTML = `<i>0${i + 1}</i><time>${row?.key || '—'}</time><strong>${value}</strong>`;
      return item;
    }));
  }
  for (const [key, tab] of Object.entries(tabs)) {
    tab.addEventListener('click', () => { selected = key; renderBoard(); });
  }

  function renderPanel() {
    const { totals, earned, worn } = current;
    $('earned-score').textContent = `${earned.length} / ${awards.length}`;
    awards.forEach((a, i) => {
      const node = cards[i];
      const obtained = earned.includes(a);
      node.disabled = !obtained;
      node.setAttribute('aria-pressed', String(worn === a));
      const amount = obtained ? a.goal : `${totals[a.metric]}/${a.goal}`;
      node.querySelector('small').textContent = amount + units[a.metric];
      node.style.setProperty('--filled', Math.min(100, totals[a.metric] * 100 / a.goal) + '%');
    });
    renderBoard();
  }

  function dismiss() {
    clearTimeout(toastTimer);
    toast.hidden = true;
  }

  function update(history, preferred, celebrate) {
    const { totals, earned } = progress(history);
    const worn = earned.find(a => a.id === preferred) || earned.at(-1);
    current = { totals, earned, history, worn };
    const newlyEarned = lastEarned && earned.filter(a => !lastEarned.includes(a));
    if (lastEarned && lastEarned.some(a => !earned.includes(a))) dismiss();
    if (lastEarned?.length !== earned.length || lastPin !== worn) {
      button.innerHTML = `${pin(worn)}<span>${earned.length}/${awards.length}</span>`;
      const title = tr('Achievements', '実績') + ' · ' + earned.length + '/' + awards.length + (worn ? ' · ' + name(worn) : '');
      button.setAttribute('aria-label', title);
      button.title = title;
    }
    if (celebrate && newlyEarned?.length && !$('view-main').hidden) {
      dismiss();
      toast.hidden = false;
      toast.innerHTML = pin(newlyEarned.at(-1)) + tr('UNLOCKED · ', '獲得 · ') + newlyEarned.map(name).join(' + ');
      toastTimer = setTimeout(dismiss, 2600);
    }
    lastEarned = earned;
    lastPin = worn;
    if (!$('view-awards').hidden) renderPanel();
  }
  return { update, dismiss };
}
