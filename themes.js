// What a holiday does to everything around the paper: its own colors, one thing in the background that moves, and what flies out of a smashed copy.
// Nothing here changes the rules, and nothing here may ever lie over somebody who can kill you. See one: index.html#try-play-halloween. Pictures of all: tools/themes.mjs
(function (root) {
const { INK, paint, dot, stick, ball, HATS } = root.Looks, TAU = Math.PI * 2, L = 7;
const P = d => typeof d === 'string' ? new Path2D(d) : d, flat = (c, col, d) => paint(c, col, d, 0), line = (c, col, w, d) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(P(d)); c.strokeStyle = INK; };
const some = (n, f, s = 1) => { const r = () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 3266489917 | 0, (s >>> 0) / 4294967296); return Array.from({ length: n }, (_, i) => f(r, i)); }; // the same "random" things every time

// Everything is in paper units: the paper is 0..1000. v: x0 y0 x1 y1 = the edges of the screen, t = the clock, tilt = how far it all leans because you run (a spring), res = pixels per unit,
// tall = a phone held upright, playing, menu, nights = how many candles, sway = how fast you go sideways, 1 is walking
function corner(c, v, side, wide, draw) { // something that stands in a bottom corner of the screen. On an upright phone there is no room next to the paper: there it looks out from behind the top edge, and only while you play
  if (v.tall) { if (!v.playing) return; const z = Math.min(.9, (-v.y0 - 120) / 380); if (z < .3) return; c.save(); c.translate(side < 0 ? 165 : 800, 8); c.scale(z, z); draw(z); c.restore(); return; }
  const room = side < 0 ? -v.x0 : v.x1 - 1000, z = Math.min(1.1, room / wide); if (z < .35) return;
  c.save(); c.translate(side < 0 ? v.x0 + room * .5 : 1000 + room * .5, v.y1 + 34); c.scale(z, z); draw(z); c.restore(); // 34: it slides up and down a little with the desk
}
const put = (c, v, key, x, y, w, h, draw) => stick(c, 'th' + key, x, y, w, h, v.res, draw);
const glow = (c, v, x, y, r, col) => { c.save(); c.translate(x, y); c.scale(r / 50, r / 50); stick(c, 'thglow' + col, -50, -50, 100, 100, 1, q => { const f = q.createRadialGradient(0, 0, 0, 0, 0, 50); f.addColorStop(0, `rgba(${col},.55)`); f.addColorStop(1, `rgba(${col},0)`); q.fillStyle = f; q.fillRect(-50, -50, 100, 100); }); c.restore(); };

/* ---------- New Year: a sparkler in the corner ---------- */
const RAYS = some(4, r => Array.from({ length: 21 }, (_, i) => [i / 21 * TAU + r() * .3, 34 + r() ** 1.6 * 100, r() > .45]), 11), EMBERS = some(20, r => ({ a: -Math.PI / 2 + (r() - .5) * 4.4, v: 90 + r() * 190, long: .55 + r() * .8, ph: r() * 9, r: 3 + r() * 4, col: ['#FFE36B', '#FFFFFF', '#FFC90E'][r() * 3 | 0] }), 5);
function sparkler(c, v) {
  corner(c, v, 1, 380, () => {
    put(c, v, 'wire', -70, -270, 160, 300, q => { line(q, INK, 17, 'M-34 20L10 -130'); line(q, '#C9CEDB', 4, 'M-34 20L10 -130'); line(q, INK, 26, 'M10 -130L38 -226'); line(q, '#8D8AA0', 12, 'M10 -130L38 -226'); });
    const f = Math.floor(v.t * 14) % 4; c.translate(39, -230); glow(c, v, 0, 0, 170 + Math.sin(v.t * 23) * 12, '255,227,107'); c.save(); c.rotate(Math.floor(v.t * 14) * 2.4);
    put(c, v, 'rays' + f, -145, -145, 290, 290, q => { for (const [a, d, star] of RAYS[f]) { const x = Math.cos(a), y = Math.sin(a); line(q, star ? '#FFE36B' : '#FFFFFF', 4.5, `M${x * 14} ${y * 14}L${x * d} ${y * d}`); if (star) for (let k = 0; k < 3; k++) { const b = a + k * Math.PI / 3; line(q, '#FFFFFF', 3.6, `M${x * d - Math.cos(b) * 8} ${y * d - Math.sin(b) * 8}L${x * d + Math.cos(b) * 8} ${y * d + Math.sin(b) * 8}`); } } flat(q, '#FFFFFF', dot(0, 0, 13)); });
    c.restore(); for (const e of EMBERS) { const u = (v.t + e.ph) % e.long, k = u / e.long; ball(c, e.col, Math.cos(e.a) * e.v * u, Math.sin(e.a) * e.v * u + 260 * u * u, e.r * (1 - k * .8)); }
  });
}

/* ---------- 4 July: the flag, in the wind ---------- */
let cloth = null;
function flag(c, v) {
  const W = 320, H = 178, B = 8, m = Math.min(2.2, v.res * 1.1);
  if (!cloth || cloth.m !== m) { // painted once, then hung up in strips
    cloth = document.createElement('canvas'); cloth.m = m; cloth.width = Math.ceil((W + B * 2) * m); cloth.height = Math.ceil((H + B * 2) * m); const q = cloth.getContext('2d'); q.setTransform(m, 0, 0, m, B * m, B * m); q.lineJoin = 'round';
    for (let i = 0; i < 13; i++) { q.fillStyle = i % 2 ? '#FFFFFF' : '#E8302A'; q.fillRect(0, i * H / 13, W, H / 13 + .5); } q.fillStyle = '#2B57B8'; q.fillRect(0, 0, 134, H / 13 * 7); q.fillStyle = '#FFFFFF';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 6 - y % 2; x++) { const a = 14 + x * 21.4 + (y % 2) * 10.7, b = 12 + y * 18; q.beginPath(); for (let i = 0; i < 10; i++) { const w = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? 3.3 : 7.4; q.lineTo(a + Math.cos(w) * d, b + Math.sin(w) * d); } q.fill(); }
    q.strokeStyle = INK; q.lineWidth = L; q.strokeRect(0, 0, W, H);
  }
  corner(c, v, 1, 430, () => {
    put(c, v, 'pole', -190, -372, 60, 410, q => { line(q, INK, 11 + L * 2, 'M-160 30L-160 -342'); line(q, '#E9D9B0', 11, 'M-160 30L-160 -342'); paint(q, '#FFC90E', dot(-160, -350, 13), L); });
    const n = 26, sw = cloth.width / n, w = (W + B * 2) / n, wave = k => Math.sin(v.t * 3.4 - k * 8) * 17 * k + 13 * k * k; // every strip is slanted to meet the next one, or the stripes get steps
    for (let i = 0; i < n; i++) { const y = wave(i / n), next = wave((i + 1) / n); c.save(); c.transform(1, (next - y) / w, 0, 1, -156 - B + i * w, -330 + y); c.drawImage(cloth, i * sw, 0, Math.min(sw + 1.5, cloth.width - i * sw), cloth.height, 0, 0, w + 1.5 / m, H + B * 2); c.restore(); }
  });
}

/* ---------- Halloween: bats fly by ---------- */
const BATS = some(9, (r, i) => ({ y: (i + r()) / 9, v: 120 + r() * 170, ph: r(), z: .55 + r() * .85, way: r() > .4 ? 1 : -1, up: 18 + r() * 40, beat: 9 + r() * 5 }), 23);
function bats(c, v) {
  const w = v.x1 - v.x0 + 260, h = v.y1 - v.y0; for (const b of BATS) {
    const go = ((v.t * b.v / w + b.ph) % 1) * w, x = b.way > 0 ? v.x0 - 130 + go : v.x1 + 130 - go, y = v.y0 + 30 + (!v.menu ? b.y : v.tall ? b.y < .4 ? b.y * .1 : .85 + b.y * .15 : b.y < .5 ? b.y * .42 : .52 + b.y * .46) * (h - 60) + Math.sin(v.t * 1.7 + b.ph * 9) * b.up; if (x > 90 && x < 910 && y > 60 && y < 940) continue; // under the paper
    const f = [0, 1, 2, 1][Math.floor(v.t * b.beat + b.ph * 4) & 3], ty = [-30, -4, 24][f]; c.save(); c.translate(x, y - ty * .25); c.rotate(b.way * Math.cos(v.t * 1.7 + b.ph * 9) * .14); c.scale(b.z, b.z);
    put(c, v, 'bat' + f, -72, -52, 144, 104, q => { const side = s => `Q${s * 26} ${ty - 16} ${s * 64} ${ty}Q${s * 56} ${ty * .6 + 10} ${s * 50} ${ty * .55 + 20}Q${s * 39} ${ty * .4 + 8} ${s * 30} ${ty * .3 + 21}Q${s * 20} 8 ${s * 11} 15`, back = `Q-20 8 -30 ${ty * .3 + 21}Q-39 ${ty * .4 + 8} -50 ${ty * .55 + 20}Q-56 ${ty * .6 + 10} -64 ${ty}Q-26 ${ty - 16} -9 -8`;
      flat(q, '#2A2140', `M9 -8${side(1)}Q4 26 0 26Q-4 26 -11 15${back}L-8 -21L-3 -13L3 -13L8 -21z`); for (const s of [-1, 1]) flat(q, '#FFC90E', dot(s * 4.2, -5, 2.3)); }); c.restore();
  }
}

/* ---------- Oktoberfest: the desk is a beer, and it slops when you run ---------- */
const FIZZ = some(54, r => ({ x: r(), v: 60 + r() * 130, ph: r(), r: 4 + r() ** 2 * 12, w: r() * 7 }), 41);
function brew(c, v) {
  const w = v.x1 - v.x0, h = v.y1 - v.y0, mid = (v.x0 + v.x1) / 2, top = v.y0 + (v.tall ? 120 : 86), at = x => top + (x - mid) * v.tilt + Math.sin(v.t * 1.3 + x * .006) * 5; // where the beer ends and the foam begins
  for (const b of FIZZ) {
    const k = (v.t * b.v / (h + 60) + b.ph) % 1, y = v.y1 + 30 - k * (h + 60), x = v.x0 + ((b.x * w + Math.sin(v.t * 2 + b.w) * 9 - v.tilt * (v.y1 - y) * 1.5) % w + w) % w, near = y - at(x); if (near < 26 || x > 20 && x < 980 && y > 20 && y < 980) continue;
    c.save(); c.globalAlpha *= Math.min(1, near / 60) * .85; c.translate(x, y); c.scale(b.r / 12, b.r / 12); put(c, v, 'fizz', -14, -14, 28, 28, q => { flat(q, 'rgba(255,255,255,.35)', dot(0, 0, 12)); line(q, '#FFF3CF', 3, dot(0, 0, 10.6)); flat(q, '#FFFFFF', dot(-3.6, -4, 2.6)); }); c.restore();
  }
  c.save(); c.translate(mid, top); c.rotate(Math.atan(v.tilt)); c.fillStyle = '#FFF8E6'; c.fillRect(-w, -900, w * 2, 890); const n = Math.ceil(w * .62 / 300); // white up to far above the screen, and a lumpy edge
  for (let i = -n; i < n; i++) { c.save(); c.translate(i * 300, Math.sin(v.t * 1.3 + i * 1.8) * 5); put(c, v, 'foam', -30, -60, 360, 130, q => { const lumps = [[0, -8, 40], [48, 0, 46], [104, -12, 36], [150, 4, 50], [212, -10, 40], [262, 0, 42], [300, -8, 40]]; for (const [col, dy, dr] of [['#C98414', 9, 0], ['#FFF8E6', 0, 0]]) { q.fillStyle = col; for (const [x, y, r] of lumps) { q.beginPath(); q.arc(x, y + dy, r + dr, 0, TAU); q.fill(); } } for (const [x, y, r] of [[30, 8, 7], [70, -8, 5], [140, 14, 8], [172, 0, 5], [228, 4, 6], [282, 8, 5]]) flat(q, '#F1E2BC', dot(x, y, r)); }); c.restore(); }
  c.restore();
}

/* ---------- Hanukkah: a candle for every night ---------- */
const TALL = [168, 128, 186, 146, 160, 192, 136, 174];
function candles(c, v) {
  const one = (i, x, y, z) => { // i: 0 is the first night, that one stands on the right
    const h = TALL[i], on = i < v.nights, blue = i % 2; c.save(); c.translate(x, y); c.scale(z, z); if (on) glow(c, v, 0, -h - 44, 118 + Math.sin(v.t * 9 + i * 2) * 5, '255,238,180');
    put(c, v, 'wax' + i, -40, -h - 34, 80, h + 74, q => { line(q, INK, L, `M0 ${-h}L1 ${-h - 22}`); const body = P(`M-27 40L-27 ${-h + 8}Q-26 ${-h - 7} 0 ${-h - 8}Q26 ${-h - 7} 27 ${-h + 8}L27 40z`); flat(q, blue ? '#4C8FEA' : '#F4F8FF', body); q.save(); q.clip(body); line(q, blue ? '#F4F8FF' : '#4C8FEA', 12, `M-40 ${-h * .42}Q0 ${-h * .42 + 10} 40 ${-h * .42}`); q.restore(); paint(q, '', body, L);
      paint(q, blue ? '#4C8FEA' : '#F4F8FF', `M-27 ${-h + 8}Q-26 ${-h - 7} 0 ${-h - 8}Q26 ${-h - 7} 27 ${-h + 8}C27 ${-h + 26} 17 ${-h + 26} 16 ${-h + 13}C10 ${-h + 12} 9 ${-h + 14} 8 ${-h + 22}C7 ${-h + 44} -6 ${-h + 44} -7 ${-h + 20}C-9 ${-h + 13} -14 ${-h + 13} -15 ${-h + 20}C-16 ${-h + 32} -27 ${-h + 30} -27 ${-h + 8}z`, L); });
    if (on) { c.translate(-.2, -h + 26); c.scale(2.05, 2.05); HATS.candle[2](c, { x: v.sway * .5 + Math.sin(v.t * 1.1 + i * 2.1) * .12, y: 0, clock: v.t + i * 1.7, left: false, put: (key, x, y, w, h, draw) => put(c, v, key, x, y, w, h, draw) }); }
    c.restore(); };
  if (v.tall) { if (v.playing) for (let i = 0; i < 8; i++) one(i, 920 - i * 120, 0, .82); return; }
  for (const side of [1, -1]) { const room = side > 0 ? v.x1 - 1000 : -v.x0, z = Math.min(1.1, room / 420); if (z < .35) continue; for (let i = 0; i < 4; i++) one(side > 0 ? i : i + 4, side > 0 ? v.x1 - 52 * z - i * 84 * z : -24 * z - i * 84 * z - 24, v.y1 + 34, z); }
}

/* ---------- Christmas: a tree with lights ---------- */
const BULBS = [[-6, -246, 0], [-34, -196, 1], [22, -190, 2], [-4, -168, 3], [-62, -118, 2], [-18, -112, 0], [36, -122, 1], [58, -98, 3], [-92, -42, 1], [-46, -34, 3], [4, -46, 2], [48, -30, 0], [90, -44, 2]], LIGHTS = ['#FFC90E', '#FF5B52', '#6FD0FF', '#FF9BD0'];
function tree(c, v) {
  corner(c, v, 1, 520, () => {
    c.translate(0, v.tall ? 0 : -42); c.rotate(v.tilt * .35);
    put(c, v, 'tree', -140, -340, 280, 380, q => { paint(q, '#8A5A34', 'M-20 -14L-20 38L20 38L20 -14z', L); const tier = [['M-122 -14C-86 -34 -62 -66 -48 -98L48 -98C60 -66 88 -36 124 -16Q92 4 62 -10Q34 8 2 -6Q-32 8 -62 -8Q-92 6 -122 -14z', '#2F8A4B'], ['M-92 -88C-64 -106 -46 -132 -34 -164L36 -164C46 -132 66 -108 94 -90Q68 -70 46 -84Q22 -68 0 -82Q-24 -68 -46 -83Q-70 -70 -92 -88z', '#379A55'], ['M-66 -156C-36 -180 -14 -224 0 -272C16 -224 38 -182 68 -158Q46 -140 24 -152Q0 -138 -22 -151Q-46 -140 -66 -156z', '#41AB61']];
      for (const [d, col] of tier) paint(q, col, d, L); for (const d of ['M-14 -232C-6 -250 -4 -262 0 -272C6 -256 10 -244 16 -230Q8 -222 1 -232Q-6 -222 -14 -232z', 'M-60 -158Q-40 -172 -30 -186Q-26 -172 -18 -178Q-30 -156 -60 -158z', 'M34 -90Q52 -100 58 -116Q72 -98 90 -90Q66 -76 34 -90z', 'M-112 -16Q-88 -32 -78 -48Q-70 -32 -58 -36Q-74 -8 -112 -16z']) flat(q, '#FFFFFF', d);
      q.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2 + .08, d = i % 2 ? 15 : 33; q.lineTo(Math.cos(a) * d, -290 + Math.sin(a) * d); } q.closePath(); q.fillStyle = '#FFC90E'; q.fill(); q.lineWidth = L; q.stroke(); });
    for (const [i, [x, y, k]] of BULBS.entries()) { const on = Math.sin(v.t * 2.6 + k * 1.6) > -.25; if (on) glow(c, v, x, y, 26, k === 1 ? '255,120,110' : '255,236,170'); c.save(); c.translate(x, y); stick(c, 'thlamp' + k + on, -12, -12, 24, 24, v.res, q => { paint(q, on ? LIGHTS[k] : '#6C7A72', dot(0, 0, 7.4), 4); if (on) flat(q, '#FFFFFF', dot(-2, -2.4, 2)); }); c.restore(); }
  });
}

/* ---------- Easter: grass with eggs in it, and somebody who lives there ---------- */
const NEST = some(12, (r, i) => ({ x: (i + .2 + r() * .6) / 12, z: .8 + r() * .5, turn: (r() - .5) * .9, col: ['#F9A8CC', '#A9D4FF', '#C9B0F5', '#FFE27A'][i % 4], k: i % 3 }), 8);
function meadow(c, v) {
  const y = v.y1 + 34 - (v.tall ? 10 : 34), turf = (key, dy, col, dark) => { for (let x = v.x0 - 60 - (key ? 90 : 0); x < v.x1 + 60; x += 240) { c.save(); c.translate(x, y + dy); put(c, v, 'turf' + key, -12, -76, 264, 146, q => { let d = 'M-2 -22'; for (let i = 0; i < 12; i++) { const a = i * 20, up = 26 + (i * 37 + key * 13) % 5 * 8; d += `Q${a + 1} ${-up * .5} ${a + 4 + (i * 7 % 5)} ${-20 - up}Q${a + 12} ${-up * .5} ${a + 20} -22`; } flat(q, col, d + 'L242 70L-2 70z'); line(q, dark, 5, d); }); c.restore(); } };
  turf(1, -22, '#4FA75B', '#2F7F41');
  const u = (v.t + 5) % 8.5, up = v.still ? 1 : Math.min(1, Math.max(0, u * 3)) * Math.min(1, Math.max(0, (4.2 - u) * 4)), spots = v.tall ? [180, 520, 330] : [1000 + (v.x1 - 1000) * .5, v.x0 + 110, v.x1 - 90], bx = spots[Math.floor((v.t + 5) / 8.5) % 3]; // a rabbit: up, a look around, gone
  if (up > 0) { c.save(); c.translate(bx, y - 66 + (1 - up) * 240); c.rotate(Math.sin(v.t * 2.2) * .05); put(c, v, 'rabbit', -70, -190, 140, 230, q => { for (const [d, e] of [['M-34 -78C-58 -128 -48 -178 -32 -178C-14 -178 -8 -130 -10 -86z', 'M-32 -96C-42 -128 -38 -156 -31 -156C-23 -156 -20 -126 -21 -98z'], ['M10 -86C10 -130 20 -176 38 -174C54 -172 54 -124 32 -76z', 'M21 -98C22 -128 28 -154 36 -153C43 -152 42 -122 30 -94z']]) { paint(q, '#FFFFFF', d, L); flat(q, '#F9A8CC', e); } paint(q, '#FFFFFF', 'M-52 40C-56 -20 -56 -92 0 -92C56 -92 56 -20 52 40z', L); for (const x of [-20, 20]) flat(q, INK, dot(x, -46, 6)); flat(q, '#F9A8CC', 'M-7 -34Q0 -38 7 -34Q4 -26 0 -26Q-4 -26 -7 -34z'); line(q, INK, 6, 'M-9 -15Q2 -16.5 11 -15'); }); c.restore(); }
  for (const e of NEST) { const x = v.x0 + e.x * (v.x1 - v.x0); c.save(); c.translate(x, y - 46); c.rotate(e.turn); c.scale(e.z, e.z); put(c, v, 'egg' + e.col + e.k, -32, -44, 64, 86, q => { const d = P('M0 -36C16 -36 25 -10 25 7C25 24 14 34 0 34C-14 34 -25 24 -25 7C-25 -10 -16 -36 0 -36z'); flat(q, e.col, d); q.save(); q.clip(d); if (e.k === 0) line(q, '#FFFFFF', 6, 'M-30 -4L-18 -12L-6 -4L6 -12L18 -4L30 -12'); else if (e.k === 1) for (const [a, b] of [[-12, -10], [8, -18], [12, 2], [-8, 8]]) flat(q, '#FFFFFF', dot(a, b, 5)); else line(q, '#FFFFFF', 8, 'M-30 -8Q0 -2 30 -8'); q.restore(); paint(q, '', d, 6); }); c.restore(); }
  turf(0, 0, '#6CC474', '#3C9150');
}

/* ---------- all of them ---------- */
// tones: [paper, desk], a new pair every 10 points. What is in the background shows through only faintly (FAINT in index.html), so the desk has to be a color it can fade into: a green tree on red turns brown. pop: add(how many, piece, size from, to, how far from, to, colors, more), see PIECES in deaths.js. bells: you hear sleigh bells when somebody bursts
const THEMES = {
  newyear: { tones: [['#8E86E6', '#6C62C0'], ['#E88FB8', '#B4567F'], ['#63B6C6', '#3A8798'], ['#EFA468', '#BE7440'], ['#A3AAD0', '#6A73A3']], back: sparkler, bells: true,
    pop(add) { add(20, 'square', 6, 11, 50, 260, ['#FFC90E', '#F25C8A', '#62C46A', '#4AA3FF', '#FFFFFF'], { flip: true, sway: 14, fall: [20, 60] }); add(3, 'ribbon', 17, 24, 70, 190, ['#F25C8A', '#FFC90E', '#4AA3FF']); } },
  hanukkah: { tones: [['#7FB4F5', '#4A7FCD'], ['#A9A0EE', '#726BC4'], ['#86CDE0', '#4294B0'], ['#C6B0EA', '#8C70BD'], ['#9DBCE8', '#6187C0']], back: candles,
    pop(add) { add(11, 'coin', 12, 17, 70, 230, ['#FFC90E'], { flip: true, high: 1 }); add(16, 'dust', 2, 5, 50, 220, ['#FFFFFF']); } },
  christmas: { tones: [['#F0938A', '#4C9C66'], ['#8CCBEF', '#46917F'], ['#8FD09F', '#4289BC'], ['#E9A5A0', '#4C9C66'], ['#B9A6E6', '#46917F']], back: tree, bells: true,
    pop(add) { add(12, 'snowball', 6, 15, 60, 220, ['#FFFFFF'], { high: 1 }); add(26, 'dust', 2, 5, 50, 260, ['#FFFFFF', '#DCEBF6']); } },
  july4: { tones: [['#7DB4F2', '#CF5049'], ['#F29A93', '#4474C4'], ['#A9C3E8', '#C24C45'], ['#F0A6A0', '#4E86D6'], ['#86A9EE', '#D0605A']], back: flag,
    pop(add) { add(11, 'star', 9, 18, 70, 250, ['#E8302A', '#2F6FE0'], { high: 1 }); add(12, 'square', 6, 10, 50, 240, ['#E8302A', '#FFFFFF', '#2F6FE0'], { flip: true, sway: 14, fall: [20, 60] }); } },
  oktoberfest: { tones: [['#79B8F0', '#EBA52B'], ['#F0A58A', '#E0961F'], ['#8CCB8B', '#EBA52B'], ['#B7A3E6', '#E0961F'], ['#8FCFDD', '#D98A22']], back: brew,
    pop(add) { add(9, 'suds', 8, 19, 40, 170, ['#FFFFFF'], { high: .4 }); add(16, 'bubble', 4, 10, 50, 230, ['#FFFFFF']); add(1, 'pretzel', 21, 21, 90, 150, ['#B5652B'], { high: 1 }); } },
  halloween: { tones: [['#F2954D', '#7C62B8'], ['#AE92E6', '#D4742F'], ['#8FCB7B', '#7C62B8'], ['#E98A8A', '#5F8A62'], ['#8FB0E0', '#D4742F']], back: bats,
    pop(add) { add(1, 'soul', 26, 26, 0, 6, ['#FFFFFF'], { up: 190, last: [1.15, 1.15], high: .15 }); add(7, 'shard', 9, 16, 50, 190, ['#FF8A26'], { inner: '#FFC98A' }); add(8, 'seed', 5, 8, 50, 220, ['#FFF0C8']); } },
  easter: { tones: [['#F9B3CF', '#7CC487'], ['#9ADB9C', '#6FB7D9'], ['#B5D3F7', '#8CC47C'], ['#D3BDF3', '#6FBFB0'], ['#F8C3A0', '#7CC487']], back: meadow,
    pop(add) { add(9, 'shard', 11, 20, 50, 200, ['#F9A8CC', '#A9D4FF', '#C9B0F5'], { inner: '#FFFFFF' }); add(1, 'chick', 20, 20, 0, 20, ['#FFE36B'], { up: 95, last: [.95, .95], high: 1.1 }); } },
};
root.Themes = { THEMES };
})(window);
