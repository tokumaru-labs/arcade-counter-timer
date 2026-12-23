// Original Web Audio blips + lightweight visual effects.
// Nothing here loads external assets; every sound is synthesised on the fly.

const reducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------------- audio -- */

let ctx = null;

/** Lazily create the AudioContext and allow user gestures to resume audio. */
function audio() {
  if (!ctx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function blip(ac, { freq, start, duration, peak, type = 'square', sweepTo = null, attack = .008 }) {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (sweepTo !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, sweepTo), start + duration);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

// [waveform, starting notes, tap pitch, end pitch, decay]. Short envelopes
// keep a rapid series of counts distinct from the longer CHAIN arpeggio.
const voices = {
  'space-age': ['sine', [392, 784, 1175], 880, 1320, .086],
  arcade: ['square', [523, 659, 1047], 620, 420, .055],
  editorial: ['triangle', [247, 196], 340, 85, .043],
  steampunk: ['triangle', [131, 196, 262], 205, 62, .089],
  'art-deco': ['sine', [523, 784, 988], 1047, 1047, .19],
  nixie: ['sawtooth', [165, 330, 660], 450, 240, .057]
};

// Hold one audio turn across visible extension views. Losing a view releases
// its Web Lock automatically. A second view can take over on the next beat.
let releaseTick, pendingTick;
function clockClick(ac, theme, second) {
  const [wave, notes] = voices[theme];
  const freq = (second % 2 ? 1 : .76) * (900 + notes[0] * 1.8);
  blip(ac, {
    freq, type: wave, start: ac.currentTime, duration: .038, attack: .001,
    peak: wave === 'square' || wave === 'sawtooth' ? .018 : .04, sweepTo: freq * .56
  });
}

export const sounds = {
  tick(theme, second) {
    const ac = ctx || audio();
    if (ac?.state !== 'running') { sounds.silenceTick(); return; }
    if (releaseTick || !navigator.locks) {
      clockClick(ac, theme, second);
      return;
    }
    const started = performance.now();
    const request = Symbol();
    pendingTick = request;
    navigator.locks.request('arcade-timer-tick', { ifAvailable: true }, lock => {
      if (pendingTick !== request || !lock || document.hidden || performance.now() - started > 120) return;
      clockClick(ac, theme, second);
      return new Promise(resolve => { releaseTick = resolve; });
    }).catch(() => {}); // Audio is optional where browser policy blocks locks.
  },
  silenceTick() {
    pendingTick = null;
    releaseTick?.();
    releaseTick = null;
  },
  /** Short, dry click. Pitch creeps up slightly with the streak. */
  count(streak = 1, theme = 'arcade') {
    const ac = audio();
    if (!ac) return;
    const now = ac.currentTime;
    const step = 1 + Math.min(streak - 1, 8) * .05;
    const [type, , freq, end, duration] = voices[theme];
    blip(ac, {
      freq: freq * step, start: now, duration, type,
      peak: type === 'sawtooth' ? .055 : .105, sweepTo: end * step
    });
    if (theme === 'steampunk' || theme === 'editorial') {
      blip(ac, { freq: 1440, start: now + .018, duration: .034, peak: .04, type: 'triangle', sweepTo: 430 });
    }
  },

  /** Rising arpeggio; 50 / 100 chains get an extra top note. */
  chain(level = 1) {
    const ac = audio();
    if (!ac) return;
    const now = ac.currentTime;
    const root = 440 * Math.pow(2, Math.min(level - 1, 6) / 12);
    const steps = [0, 4, 7];
    if (level % 5 === 0) steps.push(12);
    steps.forEach((semitone, i) => {
      blip(ac, {
        freq: root * Math.pow(2, semitone / 12),
        start: now + i * 0.075,
        duration: 0.16,
        peak: 0.1,
        type: i === steps.length - 1 ? 'triangle' : 'square'
      });
    });
  },

  /** Gentle descending sweep for reset; `long` is the whole-session variant. */
  reset(long = false) {
    const ac = audio();
    if (!ac) return;
    blip(ac, {
      freq: 330,
      start: ac.currentTime,
      duration: long ? 0.4 : 0.2,
      peak: 0.09,
      type: 'triangle',
      sweepTo: long ? 90 : 150
    });
  },

  /** Two dry descending ticks — a "cleared" sound for the counter. */
  clear() {
    const ac = audio();
    if (!ac) return;
    const now = ac.currentTime;
    [520, 340].forEach((freq, i) => {
      blip(ac, { freq, start: now + i * 0.07, duration: 0.06, peak: 0.08, type: 'square' });
    });
  },

  toggle(on, theme = 'arcade') {
    const ac = audio();
    if (!ac) return;
    const now = ac.currentTime;
    const [type, notes] = voices[theme];
    if (!on) {
      blip(ac, { freq: 380, start: now, duration: .07, peak: .07, type: 'triangle', sweepTo: 260 });
      return;
    }
    notes.forEach((freq, i) => blip(ac, {
      freq, start: now + i * .058, duration: theme === 'editorial' ? .045 : .14,
      peak: type === 'sawtooth' ? .04 : .075, type,
      sweepTo: theme === 'space-age' ? freq * 1.5 : null
    }));
  }
};

/* --------------------------------------------------------------- visuals -- */

const PRAISE = [
  { streak: 3, text: 'GOOD!', tone: 'good' },
  { streak: 5, text: 'NICE!', tone: 'nice' },
  { streak: 7, text: 'GREAT!', tone: 'great' },
  { streak: 9, text: 'FANTASTIC!', tone: 'fantastic' }
];

/** Which praise (if any) a streak earns. Null means stay quiet. */
export function praiseForStreak(streak) {
  const exact = PRAISE.find((p) => p.streak === streak);
  if (exact) return exact;
  if (streak >= 13 && (streak - 13) % 4 === 0) {
    return { streak, text: 'FANTASTIC!', tone: 'fantastic' };
  }
  return null;
}

function rand(range) {
  return (Math.random() * 2 - 1) * range;
}

export function flyText(layer, text, tone) {
  const el = document.createElement('div');
  el.className = `fly fly--${tone}`;
  el.textContent = text;
  el.style.setProperty('--dx', `${rand(10).toFixed(1)}px`);
  el.style.setProperty('--dy', `${rand(6).toFixed(1)}px`);
  layer.appendChild(el);
  el.addEventListener('animationend', () => el.remove(), { once: true });
}

/** Drop any fly text / sparks still animating. */
export function clearFx(layer) {
  layer.replaceChildren();
}

export function chainBurst(layer, level, screen) {
  const el = document.createElement('div');
  el.className = 'fly fly--chain';
  el.textContent = level === 1 ? 'CHAIN!' : `${level} CHAIN!`;
  if (level % 5 === 0) el.classList.add('fly--chain-major');
  layer.appendChild(el);
  el.addEventListener('animationend', () => el.remove(), { once: true });

  screen.classList.add('is-flash');
  setTimeout(() => screen.classList.remove('is-flash'), 260);

  if (reducedMotion()) return;

  const sparks = level % 5 === 0 ? 12 : 8;
  for (let i = 0; i < sparks; i += 1) {
    const spark = document.createElement('span');
    spark.className = 'spark';
    const angle = (Math.PI * 2 * i) / sparks + Math.random() * 0.4;
    const distance = 26 + Math.random() * 22;
    spark.style.setProperty('--sx', `${Math.cos(angle) * distance}px`);
    spark.style.setProperty('--sy', `${Math.sin(angle) * distance}px`);
    layer.appendChild(spark);
    spark.addEventListener('animationend', () => spark.remove(), { once: true });
  }
}
