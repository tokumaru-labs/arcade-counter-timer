// Small, self-contained illustrations for the two instrument windows. The
// artwork is built only when the faceplate changes. Never replace live digits.
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const strip = content => `<svg class="strip" viewBox="0 0 240 46" preserveAspectRatio="none">${content}</svg>`;
const scene = content => `<svg class="scene" viewBox="0 0 240 160" preserveAspectRatio="none">${content}</svg>`;
const mirror = content => content + `<g transform="translate(240 0) scale(-1 1)">${content}</g>`;
const stars = repeat(45, i => `<circle cx="${(i * 97) % 239}" cy="${(i ** 2 * 71) % 157}" r="${i % 4 ? .55 : 1}" fill="currentColor" opacity="${.2 + i % 6 / 10}"/>`);
const ticks = repeat(41, i => `<path d="M${20 + i * 5} 0v${i % 5 ? 3 : 6}"/>`);
const star = '<path d="M0-8 2-2 8 0 2 2 0 8-2 2-8 0-2-2Z"/>';
const rocket = `<path fill="#ff6c2d" d="M-11-2-16-8Q-7-8-4-3V3Q-7 8-16 8L-11 2Z"/>
  <path fill="#ffdb95" d="M-12-3Q2-7 11 0Q2 7-12 3Z"/><circle r="2.3" fill="#602412"/>
  <path d="M-13-1-34 0-13 2Z" fill="#ff8a23"/>`;
const space = {
  background: scene(`<g color="#ffd197">${stars}</g><g class="halo">
    <path d="M-10 145Q100 75 260 133" stroke="#ff6e32" stroke-width=".65" fill="none" opacity=".35"/></g>`),
  timer: strip(`<defs><linearGradient id="horizon" x2="0" y2="1"><stop stop-color="#d96129"/><stop offset=".3" stop-color="#723116"/><stop offset="1" stop-color="#190e09"/></linearGradient></defs>
    <circle cx="48" cy="27" r="14" fill="#ff7835"/><circle cx="55" cy="30" r="13" fill="#401b12"/>
    <path d="M0 18Q30 14 88 39T240 15V47H0" fill="url(#horizon)" stroke="#ffac64"/>
    <path d="M0 27Q30 20 88 43T240 22" fill="none" stroke="#f4994a" opacity=".45"/>
    <path d="M8 33Q76-1 156 19T240 9" stroke="#ffbf84" stroke-dasharray="2 3" fill="none" opacity=".8"/>
    <g transform="translate(188 19) rotate(-10)"><g class="rocket">${rocket}</g></g>`),
  count: strip(`<g stroke="#ff8651" opacity=".66" transform="translate(0 8)">${ticks}</g>
    <path d="M22 26H218" stroke="#7d391e"/><g class="comet" fill="#fff9ce">${star}<path d="M0-2-50 0 0 2Z" fill="#ff6a26"/></g>`),
  pip: '<path d="M-8 0-3-5H8L3 5H-8L-3 0-8-5Z" fill="currentColor"/>'
};

const city = repeat(24, i => {
  const h = 4 + ((i * i * 13) % 17);
  return `<path d="M${i * 10} 32v-${h}h9v${h}" fill="#181349" stroke="#7d3ae4" stroke-width=".7"/>
  <path d="M${i * 10 + 2} ${34 - h}h2m1 0h2m-5 3h2" stroke="#ef67ff"/>`;
});
const skyline = `<g shape-rendering="crispEdges">${city}</g><path d="M0 32H240M0 36H240M0 43H240" stroke="#3868eb" opacity=".8"/>
  <g stroke="#4353dd" stroke-width=".7">${repeat(17, i => `<path d="M${(i - 8) * 11 + 120} 32l${(i - 8) * 8} 14"/>`)}</g>`;
const arcade = {
  background: scene(`<g color="#8edfff">${stars}</g>
    <g fill="#ff65da">${mirror('<g transform="translate(12 48) scale(.48)">' + star + '</g>')}</g>`),
  timer: strip(`${skyline}
    <g transform="translate(46 17)"><g class="ship" shape-rendering="crispEdges">
    <path fill="#55f9ff" d="M-12 1h3v-4h5v-4h5v4h6v3h6v5h-25Z"/><path fill="#fff890" d="M-8 5v3h-4V5M8 5h4v3H8"/>
    <path fill="#ff63e2" d="M-3-3h5v4h-5ZM-13-1h-10v2h10zm0 4h-16v2h16Z"/></g></g>
    <path class="pulse-shot" d="M62 19h11" stroke="#fff977" stroke-width="3" opacity="0"/>`),
  count: strip(`<g opacity=".65">${skyline}</g>
    <g transform="translate(120 26)"><g class="coin"><path fill="#ff9133" d="M-5-9H5v3h3V6H5v3H-5V6H-8V-6h3Z"/>
    <path d="M-4-7h8v2h2V5H4v2h-8V5h-2V-5h2Z" fill="#fff678"/><path d="M-1-5H2V5H-1Z" fill="#eb8036"/></g></g>`),
  pip: '<path shape-rendering="crispEdges" fill="currentColor" fill-rule="evenodd" d="M-3-7H3V-5H5V5H3V7H-3V5H-5V-5H-3ZM-1-4V4H1V-4Z"/><path d="M-3-4v6" stroke="#fff" opacity=".44"/>'
};

const editorial = {
  background: '',
  timer: strip(`<path d="M0 32H154" stroke="#ad2522" stroke-width="2" class="rule"/>
    <g class="nib" transform="translate(148 32)"><path d="M0 0 4-12 15-16 19-12 12-3Z" fill="#ba2925"/>
    <path d="M0 0 9-9" stroke="#fff"/><circle cx="9" cy="-9" r="2" fill="#fff"/></g>`),
  count: strip(`<g transform="translate(196 -5) rotate(-12)"><g class="stamp" fill="#bd2419">
    <rect x="-19" y="-15" width="38" height="30" fill="none" stroke="#bd2419" stroke-width="2"/>
    <path d="M-14-1h5v-5h3v5h5v3h-5v5h-3V2h-5ZM4-6l6-4v17h4v2H2V7h4V-5L4-4Z"/></g></g>`),
  pip: '<path d="M-3 5-1-6H3L1 5Z" fill="currentColor"/>'
};

const cog = `<circle r="9" fill="#49311a" stroke="#e6ba6b" stroke-dasharray="3 2.14" stroke-width="4"/>
  <circle r="6" fill="none" stroke="#f6d485" stroke-width="2"/><path d="M-6 0H6M0-6V6" stroke="#bc8542" stroke-width="2"/><circle r="2.5" fill="#ffdfa7"/>`;
const steam = {
  background: '',
  timer: strip(`${mirror(`<path d="M12 28H90" stroke="#805b28" stroke-width="6"/><path d="M12 26H90" stroke="#efc471"/>
    <g transform="translate(54 32)"><path d="M-18 0a18 18 0 1 1 36 0V4h-36Z" stroke="#b47f40" stroke-width="3" fill="#ecd39d"/>
    <path d="M-14 0a14 14 0 0 1 28 0" stroke="#3f291a" stroke-width="4" stroke-dasharray="1 3.2" fill="none"/>
    <path d="M-14 0 0-2 3 0 0 2Z" fill="#ba3616" class="needle"/><circle r="2.5" fill="#443121"/></g>
    <g class="steam" fill="#ffefcd"><circle cx="27" cy="24" r="5"/><circle cx="21" cy="22" r="4"/><circle cx="26" cy="17" r="3"/></g>`)}`),
  count: strip(`<path d="M12 22H228V31H12Z" stroke="#876738" fill="#3e2c16"/>
    ${mirror(`<g transform="translate(15 22) scale(.8)"><g class="cog">${cog}</g></g>`)}`),
  pip: '<circle r="6.3" fill="#0d0908" stroke="#c1995a"/><circle r="4.5" fill="currentColor"/><path d="M-3-2Q-1-5 3-2" fill="none" stroke="#fff" opacity=".65"/>'
};

const fan = `<g fill="#ba934f" stroke="#f8d992" stroke-width=".6">${repeat(9, i => `<path d="M0 0-2-17 0-21 2-17Z" transform="rotate(${(i - 4) * 18})"/>`)}</g>`;
const deco = {
  background: scene(`<g fill="none" stroke="#dfbb74" stroke-width=".8" opacity=".5">${mirror('<path d="M16 42V28L29 15H87M22 34V30L31 21H68M43 25H78"/>')}</g>`),
  timer: strip(mirror(`<path d="M12 34H91M20 30H82M28 26H73" stroke="#ac8646"/>
    <g transform="translate(51 34)"><g class="fan">${fan}</g></g>`)),
  count: strip(`<path d="M14 26H226M25 17H215M25 35H215" stroke="#bb934e" opacity=".6"/>
    <g fill="#fffbc4" class="gilt">${star}</g>`),
  pip: '<path d="M-7 0 0-7 7 0 0 7Z" fill="currentColor" stroke="#ceaa5e"/><path d="M0-6V6L-6 0Z" fill="#fff" opacity=".23"/>'
};

const wave = 'M15 25H32l4-4 4 10 5-20 5 24 5-13 4 3H90M150 25H164l5-3 5 8 4-15 4 18 6-24 5 23 4-11 4 4H225';
const nixie = {
  background: '',
  timer: strip(`<path d="${wave}" stroke="#783414" fill="none"/><path d="${wave}" fill="none" stroke="#ffc271" stroke-width="2" class="wave" pathLength="100"/>`),
  count: strip(`<path d="M18 25H222" stroke="#613016"/>
    <path class="voltage" d="M5 25h28l7-6 10 13 22-16 11 9h30l9-12 10 21 9-9h37l5-8 10 12 7-4h42" stroke="#ffdd92" stroke-width="2" fill="none" pathLength="100"/>`),
  pip: '<rect x="-6" y="-8" width="12" height="16" rx="6" fill="#25140a" stroke="#814725"/><rect x="-3" y="-5" width="6" height="10" rx="3" fill="currentColor"/>'
};

const faces = { 'space-age': space, arcade, editorial, steampunk: steam, 'art-deco': deco, nixie };

export function createInstruments(timer, counter) {
  let theme, level;
  let beatEnd;
  function quiet() {
    clearTimeout(beatEnd);
    timer.classList.remove('ticking');
  }
  function tick() {
    quiet();
    void timer.offsetWidth;
    timer.classList.add('ticking');
    beatEnd = setTimeout(quiet, 460);
  }
  const cleanup = new Map();
  function reset(node) {
    if (node === timer) quiet();
    clearTimeout(cleanup.get(node));
    cleanup.delete(node);
    node.classList.remove('playing');
  }
  function render(next, count) {
    if (theme !== next) {
      theme = next;
      level = null;
      reset(timer);
      reset(counter);
      const face = faces[theme];
      timer.innerHTML = face.background + face.timer;
      counter.innerHTML = face.background + face.count +
        strip(repeat(10, i => `<g transform="translate(${30 + i * 20} 26)"><g class="pip">${face.pip}</g></g>`));
    }
    const filled = count ? (count - 1) % 10 + 1 : 0;
    if (level === filled) return;
    level = filled;
    counter.querySelectorAll('.pip').forEach((pip, i) => {
      pip.classList.toggle('lit', i < level);
      pip.classList.toggle('latest', i === level - 1);
    });
  }
  function play(node) {
    reset(node);
    void node.offsetWidth;
    node.classList.add('playing');
    // Clear the trigger even when a view switch cancels animationend.
    cleanup.set(node, setTimeout(() => reset(node), node === timer ? 850 : 560));
  }
  return {
    render, tick, launch: () => play(timer), hit: () => play(counter),
    stop: () => reset(timer), undo: () => reset(counter),
    clear: () => { reset(timer); reset(counter); }
  };
}
