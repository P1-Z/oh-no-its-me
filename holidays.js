// Holidays: when they are, and what they change. Only how things look, never the rules.
// Several can be on at once (Hanukkah and Christmas often are). To see one: index.html#try-dark-hanukkah, #try-ice-christmas, #try-bombs-july4, #try-play-oktoberfest
(function (root) {
const { INK, paint, dot, HEART } = root.Looks;
const DAY = 864e5, at = (y, m, d) => new Date(y, m - 1, d, 12).getTime();
const hebrew = (() => { try { const f = new Intl.DateTimeFormat('en-u-ca-hebrew', { month: 'long', day: 'numeric' }); return ms => { const q = {}; for (const p of f.formatToParts(ms)) q[p.type] = p.value; return [q.month, +q.day]; }; } catch { return () => ['', 0]; } })();
const evening = ms => ms + 6 * 36e5; // Jewish days start the evening before
function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - (b >> 2) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return at(y, Math.floor(n / 31), n % 31 + 1); }
const night = ms => { for (let n = 0; n < 8; n++) { const [m, d] = hebrew(evening(ms) - n * DAY); if (m === 'Kislev' && d === 25) return n + 1; } return 0; }; // which night of Hanukkah

// on(ms, year, month, day): is it on? The rest is what it brings. hat: on by itself (also: a second one to pick in Dress up). death: how you burst (deaths.js). treat: what lies there instead of the star (in: only in that twist)
const LIST = {
  hanukkah: { on: ms => night(ms) > 0, hat: 'candle', death: 'donut', menorah: true, treat: 'donut' },
  christmas: { on: (ms, y, m, d) => m === 12 && d >= 20 || m === 1 && d === 1, hat: 'santa', death: 'snow', snow: true, treat: 'cane', in: 'ice' },
  newyear: { on: (ms, y, m, d) => m === 12 && d === 31 || m === 1 && d === 1, first: true, hat: 'year', death: 'cork', rockets: true, treat: 'glass' },
  valentine: { on: (ms, y, m, d) => m === 2 && d === 14, hat: 'arrow', death: 'heart', treat: 'heart' },
  july4: { on: (ms, y, m, d) => m === 7 && d === 4, hat: 'sam', death: 'paper', rockets: true },
  oktoberfest: { on: (ms, y, m, d) => { const s = new Date(y, 8, 16, 12); while (s.getDay() !== 6) s.setDate(s.getDate() + 1); const e = new Date(y, 9, 1, 12); while (e.getDay()) e.setDate(e.getDate() + 1); if (e.getDate() < 3) e.setDate(3); return at(y, m, d) >= s.getTime() && at(y, m, d) <= e.getTime(); }, hat: 'stein', death: 'beer', treat: 'beer' },
  halloween: { on: (ms, y, m, d) => m === 10 && d >= 30, hat: 'alien', death: 'ghost', treat: 'corn' },
  easter: { on: (ms, y, m, d) => { const n = Math.round((at(y, m, d) - easter(y)) / DAY); return n >= -2 && n <= 1; }, hat: 'flowers', also: 'shell', death: 'egg', treat: 'egg' },
};
function today(ms = Date.now(), only = '') { // everything that is on, put together; the first one in the list wins
  const d = new Date(ms), names = only ? [only].filter(k => LIST[k]) : Object.keys(LIST).filter(k => LIST[k].on(ms, d.getFullYear(), d.getMonth() + 1, d.getDate())), q = names.map(k => LIST[k]), lead = [...q].sort((a, b) => !!b.first - !!a.first), y = d.getFullYear() - (d.getMonth() === 0 ? 1 : 0);
  const hat = names.find(k => LIST[k].first && LIST[k].hat) || names.find(k => LIST[k].hat); // New Year falls into Christmas, and goes first
  return { names, hat: hat ? LIST[hat].hat : '', hats: lead.flatMap(k => [k.hat, k.also]).filter(Boolean), id: hat ? hat + y : '', theme: hat || '', snow: q.some(k => k.snow), death: mode => { const a = q.filter(k => k.death); return (mode === 'dark' && a.find(k => k.menorah) || a.at(-1))?.death || ''; }, // several at once: the last one, but with the menorah in your hand it is Hanukkah
    rockets: q.some(k => k.rockets), candles: q.some(k => k.menorah) ? night(ms) || 8 : 0,
    treat: mode => lead.find(k => k.treat && (!k.in || k.in === mode))?.treat || '' };
}

/* ---------- what lies there instead of the star, about as big as the star ---------- */
const P = d => new Path2D(d), flat = (c, col, d) => paint(c, col, d, 0), line = (c, col, w, d) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(typeof d === 'string' ? P(d) : d); c.strokeStyle = INK; };
const HOOK = 'M-3 31L6 -10Q9 -29 -5 -30Q-18 -30 -17 -15';
function mug(c, L = 5) { // without a face: the one you collect has eyes, the one you turn into has crosses
  for (const [col, w] of [[INK, 6 + L * 2], ['#fff', 6]]) line(c, col, w, 'M18 -6C36 -10 37 4 35 13C33 24 24 24 16 22');
  const glass = P('M-24 -14L-21 27Q-20 33 -13 34Q-1 36 11 34Q18 33 18 27L21 -14z'); c.save(); c.clip(glass); c.fillStyle = '#FFB31A'; c.fillRect(-40, -40, 80, 90); flat(c, '#FFD25E', 'M-26 -20L-15 -20L-12 40L-24 40z'); for (const [x, y, r] of [[13, 24, 2.4], [8, 29, 1.7], [14, 14, 1.6]]) flat(c, '#FFE9A8', dot(x, y, r)); c.restore(); paint(c, '', glass, L);
  paint(c, '#fff', 'M-25 -9C-35 -14 -31 -28 -20 -26C-19 -37 -4 -40 2 -32C11 -40 26 -32 23 -23C32 -19 28 -7 19 -9C16 -3 9 -4 7 -9C3 -7 -1 -7 -4 -10C-6 -2 -16 -1 -17 -9Q-21 -6 -25 -9z', L);
}
const TREATS = {
  beer: ['beer', c => { c.rotate(.07); mug(c); flat(c, INK, dot(-8, 4, 3.1)); flat(c, INK, dot(7, 2.5, 3.1)); line(c, INK, 4.6, 'M-4 15Q2 14.4 8 14.8'); }],
  cane: ['candy cane', c => { c.lineCap = 'round'; line(c, INK, 19, HOOK); line(c, '#fff', 10, HOOK); c.lineCap = 'butt'; c.setLineDash([8, 9]); line(c, '#E8302A', 10, HOOK); c.setLineDash([]); c.lineCap = 'round'; }],
  donut: ['donut', c => { // a sufganiyah: a pale stripe around it, dusted with sugar, jam on top
    const bun = 'M-31 3C-31 -15 -17 -24 0 -24C17 -24 31 -15 31 3C31 19 17 26 0 26C-17 26 -31 19 -31 3z'; flat(c, '#DE9A4E', bun); c.save(); c.clip(P(bun)); line(c, '#F6D9A2', 6, 'M-36 6Q0 21 36 6'); c.restore();
    for (const [x, y, r] of [[-19, -6, 1.7], [-13, -14, 1.5], [-22, 2, 1.4], [18, -8, 1.7], [13, -15, 1.4], [23, 1, 1.5], [-12, -3, 1.3], [14, -1, 1.4], [-3, 3, 1.4], [6, 5, 1.2]]) flat(c, '#fff', dot(x, y, r));
    paint(c, '', bun, 5); paint(c, '#D8232F', 'M-10 -19C-11 -27 -4 -30 0 -30C5 -30 11 -27 10 -19C9 -13 -9 -13 -10 -19z', 4); flat(c, '#FF9AA2', dot(-3.5, -24, 2.6, 1.7)); }],
  glass: ['champagne', c => {
    const g = 'M-11 -31L11 -30C13 -10 9 7 0 7C-10 7 -13 -10 -11 -31z'; line(c, INK, 5, 'M0 6L0 26'); paint(c, '#fff', 'M-12 28Q0 23 12 28Q0 32 -12 28z', 5);
    flat(c, '#EAF6FF', g); c.save(); c.clip(P(g)); flat(c, '#FFD54A', 'M-20 -20Q0 -16 20 -21L20 20L-20 20z'); for (const [x, y, r] of [[-3, -9, 2.2], [4, -14, 1.8], [1, -2, 1.6]]) flat(c, '#fff', dot(x, y, r)); c.restore(); line(c, INK, 5, g);
  }],
  corn: ['candy corn', c => { // three colors and his face
    const e = 'M-2 -33Q4 -34 7 -28L29 20Q31 29 22 30Q0 34 -23 30Q-32 28 -29 20L-9 -28Q-7 -33 -2 -33z'; c.rotate(.12); c.save(); c.clip(P(e)); c.fillStyle = '#FFF6E0'; c.fillRect(-40, -40, 80, 80); flat(c, '#FF8A26', 'M-40 -13Q0 -7 40 -14L40 40L-40 40z'); flat(c, '#FFC90E', 'M-40 15Q0 21 40 14L40 40L-40 40z'); c.restore(); paint(c, '', e, 5);
    flat(c, INK, dot(-8, -2, 3.1)); flat(c, INK, dot(7, -3.5, 3.1)); line(c, INK, 4.6, 'M-4 9Q2 8.4 8 8.8'); }],
  heart: ['heart', c => { c.rotate(-.1); flat(c, '#E8302A', HEART); line(c, '#FF8A84', 6, 'M-22 -12Q-21 -20 -14 -21'); paint(c, '', HEART, 5); flat(c, INK, dot(-7, -5, 3.1)); flat(c, INK, dot(8, -6.5, 3.1)); line(c, INK, 4.6, 'M-3 6Q3 5.4 9 5.8'); }],
  egg: ['egg', c => { const e = 'M-4 -34C13 -36 27 -8 27 9C27 25 14 33 -1 33C-18 33 -28 23 -27 7C-26 -10 -18 -32 -4 -34z'; c.rotate(.13); c.save(); c.clip(P(e)); c.fillStyle = '#FF8FB9'; c.fillRect(-40, -40, 80, 80); line(c, '#fff', 7, 'M-32 -9L-20 -17L-11 -6L1 -18L9 -9L20 -20L32 -10'); line(c, '#FFD93B', 10, 'M-34 8Q-5 0 34 5'); for (const [x, y, r] of [[-15, 21, 4.6], [-2, 17, 3.4], [9, 24, 5], [20, 15, 3.6]]) flat(c, '#4AA3FF', dot(x, y, r)); c.restore(); paint(c, '', e, 5); }],
};
const treat = (c, id) => { c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; TREATS[id][1](c); c.restore(); };

// 0,0 is the stem, where he holds it. lit: which night it is, the one in the middle lights the others. lean: how far it tips over. wind: how fast it goes, 1 is walking
// put(key, x, y, w, h, draw) draws a part, the game gives one that keeps the parts as stickers
function menorah(c, lit, { lean = 0, wind = [0, 0], clock = 0, put = (key, x, y, w, h, draw) => draw(c) } = {}) {
  const gap = 7.6, all = [-4, -3, -2, -1, 0, 1, 2, 3, 4]; c.save(); c.rotate(lean); c.translate(0, -14); c.lineCap = c.lineJoin = 'round';
  put('menorah', -38, -20, 76, 62, c => {
    const d = [4, 3, 2, 1].map(i => { const x = i * gap, b = i * 6.4 - 2; return `M${-x} -8C${-x} ${b - 1} ${-x * .55} ${b} 0 ${b}C${x * .55} ${b} ${x} ${b - 1} ${x} -8`; }).join('') + 'M0 -13L0 33M-10 34Q0 32 10 34';
    line(c, INK, 9.6, d); line(c, '#FFC90E', 3.6, d); });
  const on = all.filter(i => !i || (i > 0 ? 4 - i : 3 - i) < lit), tall = 1 + Math.max(-.25, Math.min(.3, wind[1] * .22)); // put in from the right
  for (const ink of [true, false]) for (const i of on) { // all the black first, so the flames share their lines like the arms do
    const own = 1 + (i * 37 % 5) * .06, x = Math.max(-1.6, Math.min(1.6, wind[0] * own)), bend = Math.round(-x * 1.5), fr = (Math.floor(clock * 9 + i * .4) + i + 9) % 3;
    c.save(); c.translate(i * gap, i ? -12.6 : -17.6); c.rotate(-lean + Math.max(-.6, Math.min(.6, -x * .36)) + Math.sin(clock * 7 + i * 1.9) * .07); c.scale(2 - tall, tall);
    put('flame' + ink + bend + fr, -16, -22, 32, 28, c => { const tx = .4 + bend * 1.7 + [0, .8, -.7][fr], ty = -14 + [0, -1.4, 1][fr] + Math.abs(bend) * .6, d = `M0 0C-4.4 -.4 -4.2 -5 -2.4 -7.6C-1.2 -9.4 ${tx - 1} ${ty + 3} ${tx} ${ty}C${tx + 1.6} ${ty + 4} 4.2 -6.6 3.7 -3.6C3.4 -1 2 0 0 0z`;
      if (ink) { line(c, INK, 5.4, d); flat(c, INK, d); } else { flat(c, '#FF8A26', d); flat(c, '#FFE36B', `M0 -1.2C-2 -1.6 -2 -4 ${bend * .3} -6.4C2 -4 2 -1.6 0 -1.2z`); } });
    c.restore();
  }
  c.restore();
}
const loop = pts => { // a closed shape with every corner rounded wider than the line, or the ink piles up there and looks thicker: [x, y, how round]
  const p = new Path2D(), cut = (a, b, r) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(r, d * .48) / d; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  pts.forEach((q, i) => { const a = cut(q, pts.at(i - 1), q[2] ?? 6), b = cut(q, pts[(i + 1) % pts.length], q[2] ?? 6); p[i ? 'lineTo' : 'moveTo'](...a); p.quadraticCurveTo(q[0], q[1], ...b); }); p.closePath(); return p;
};
function rocket(c, z = 1, lit = false, hot = false) { // a firework, where a bomb would be. It keeps a straight face. Every line is equally thick (p1z's rule)
  c.save(); c.scale(z * .88, z * .88); c.rotate(.12); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; const L = 5.4, stick = 'M2 28Q0 36 3 45';
  line(c, INK, 5 + L * 2, stick); line(c, '#E9D9B0', 5, stick);
  for (const fin of [[[-14, 4], [-31, 14, 12], [-37, 35, 8], [-14, 28]], [[14, 3], [32, 12, 12], [39, 33, 8], [14, 28]]]) paint(c, '#2F6FE0', loop(fin), L);
  const body = loop([[-21, 32, 7], [-26, 6, 20], [-19, -32, 22], [1, -58, 12], [21, -34, 22], [26, 6, 20], [20, 31, 7], [0, 35, 14]]);
  c.save(); c.clip(body); c.fillStyle = hot ? '#FFD93B' : '#fff'; c.fillRect(-50, -70, 100, 120); flat(c, hot ? '#F4512C' : '#E8302A', 'M-40 -70L-40 -14Q0 -9 40 -16L40 -70z'); line(c, INK, L, 'M-40 -13Q0 -8 40 -15'); c.restore(); paint(c, '', body, L);
  flat(c, INK, dot(-6, 4, 3.2)); flat(c, INK, dot(10, 2.5, 3.2)); line(c, INK, L, 'M-3 16Q4 15.4 10 15.8');
  if (lit) { const p = new Path2D(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 6 : 13; p[i ? 'lineTo' : 'moveTo'](4 + Math.cos(a) * r, 47 + Math.sin(a) * r); } p.closePath(); paint(c, '#FFC90E', p, 3.4); }
  c.restore();
}
function drifts(c) { // snow that has piled up along the bottom of the paper, and in its corners
  c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(P('M2 998L4 880Q22 900 34 934Q80 936 104 966Q170 956 214 978Q300 966 380 982Q470 972 560 985Q660 968 742 980Q800 958 868 968Q900 930 946 930Q972 890 996 862L998 998z'));
  c.strokeStyle = 'rgba(110,160,205,.45)'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(P('M30 962Q62 956 88 978M912 956Q940 944 972 950M640 990Q700 980 730 990'));
}
root.Feast = { LIST, TREATS, today, night, treat, mug, menorah, rocket, drifts };
})(typeof window === 'undefined' ? globalThis : window);
