// What a holiday does to everything around the paper: its own colors, one quiet thing in the background, and how a smashed copy bursts.
// Nothing here changes the rules. See one: index.html#try-play-halloween. Pictures of all: tools/themes.mjs
(function (root) {
const { INK, paint, dot, stick, HEART } = root.Looks, TAU = Math.PI * 2;
const P = d => typeof d === 'string' ? new Path2D(d) : d, flat = (c, col, d) => paint(c, col, d, 0), line = (c, col, w, d) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(P(d)); c.strokeStyle = INK; };
const some = (n, f, s = 1) => { const r = () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 3266489917 | 0, (s >>> 0) / 4294967296); return Array.from({ length: n }, (_, i) => f(r, i)); }; // the same "random" things every time

// The background is made like the big score on the paper: flat shapes without outlines, a little darker (DIM) or lighter than the desk, so it fits every color. Drawings with outlines, made see-through, looked weird.
// Everything is in paper units: the paper is 0..1000. v: x0 y0 x1 y1 = the edges of the screen, t = the clock, tilt = how far it all leans because you run (a spring), res = pixels per unit,
// tall = a phone held upright, playing, menu, nights = how many candles, sway = how fast you go sideways, 1 is walking, keys = how far the drawn keys of the menu reach out to the left of the paper
const DARK = '#000000', LIGHT = '#FFFFFF', DIM = .13;
const put = (c, v, a, key, x, y, w, h, draw) => { const was = c.globalAlpha; c.globalAlpha = was * a; stick(c, 'th' + key, x, y, w, h, v.res, draw); c.globalAlpha = was; }; // a: how much you see of it. One sticker is one shape: parts that lie over each other never show
const cut = (c, f) => { c.globalCompositeOperation = 'destination-out'; f(); c.globalCompositeOperation = 'source-over'; }; // holes: you see the desk through them
function corner(c, v, side, wide, draw) { // something that stands in a bottom corner of the screen. On an upright phone there is no room next to the paper: there it looks out from behind the top edge, and only while you play
  if (v.tall) { if (!v.playing) return; const z = Math.min(.9, (-v.y0 - 120) / 380); if (z < .3) return; c.save(); c.translate(side < 0 ? 165 : 800, 8); c.scale(z, z); draw(z); c.restore(); return; }
  const room = side < 0 ? -v.x0 : v.x1 - 1000, z = Math.min(1.1, room / wide); if (z < .35) return;
  c.save(); c.translate(side < 0 ? v.x0 + room * .5 : 1000 + room * .5, v.y1 + 34); c.scale(z, z); draw(z); c.restore(); // 34: it slides up and down a little with the desk
}

/* ---------- New Year: a sparkler in the corner ---------- */
const RAYS = some(4, r => Array.from({ length: 17 }, (_, i) => [i / 17 * TAU + r() * .34, 36 + r() ** 1.4 * 70]), 11), EMBERS = some(12, r => ({ a: -Math.PI / 2 + (r() - .5) * 4.4, v: 90 + r() * 170, long: .6 + r() * .8, ph: r() * 9, r: 3 + r() * 3 }), 5);
function sparkler(c, v) {
  corner(c, v, 1, 420, () => {
    put(c, v, DIM, 'wire', -60, -250, 130, 280, q => line(q, DARK, 13, 'M-36 20L38 -222'));
    const f = Math.floor(v.t * 9) % 4; c.translate(39, -230); c.save(); c.rotate(Math.floor(v.t * 9) * 2.4);
    put(c, v, .42, 'rays' + f, -145, -145, 290, 290, q => { for (const [a, d] of RAYS[f]) { const x = Math.cos(a), y = Math.sin(a); line(q, LIGHT, 5.4, `M${x * 22} ${y * 22}L${x * d} ${y * d}`); } flat(q, LIGHT, dot(0, 0, 11)); });
    c.restore(); for (const e of EMBERS) { const u = (v.t + e.ph) % e.long, k = u / e.long; c.save(); c.translate(Math.cos(e.a) * e.v * u, Math.sin(e.a) * e.v * u + 260 * u * u); c.scale(e.r * (1 - k * .7) / 6, e.r * (1 - k * .7) / 6); put(c, v, .42, 'ember', -7, -7, 14, 14, q => flat(q, LIGHT, dot(0, 0, 6))); c.restore(); }
  });
}

/* ---------- 4 July: the flag, in the wind ---------- */
function flag(c, v) { // white stripes and a darker corner with stars in it; between the stripes you see the desk
  corner(c, v, 1, 460, () => {
    put(c, v, DIM, 'pole', -180, -372, 40, 410, q => { line(q, DARK, 12, 'M-160 30L-160 -340'); flat(q, DARK, dot(-160, -350, 13)); });
    const F = 18, f = Math.floor(v.t * 10) % F, W = 300, H = 166, y = (k, b) => b + Math.sin(f / F * TAU - k * 6.4) * 15 * k + 10 * k * k, band = (a, b, k0 = 0, k1 = 1) => { const p = new Path2D(); for (let i = 0; i <= 24; i++) { const k = k0 + (k1 - k0) * i / 24; p.lineTo(k * W, y(k, a)); } for (let i = 24; i >= 0; i--) { const k = k0 + (k1 - k0) * i / 24; p.lineTo(k * W, y(k, b)); } p.closePath(); return p; };
    c.translate(-150, -326); const s = H / 13;
    put(c, v, .26, 'stripes' + f, -4, -24, W + 8, H + 60, q => { for (let i = 1; i < 13; i += 2) flat(q, LIGHT, band(i * s, i * s + s)); cut(q, () => flat(q, DARK, band(-3, s * 7, 0, .42))); });
    put(c, v, .2, 'union' + f, -4, -24, W * .42 + 8, H, q => { flat(q, DARK, band(0, s * 7, 0, .42)); cut(q, () => { for (let r = 0; r < 4; r++) for (let j = 0; j < 5 - r % 2; j++) { const k = (.045 + j * .083 + (r % 2) * .041), cy = y(k, 13 + r * 21.5); q.beginPath(); for (let i = 0; i < 10; i++) { const w = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? 3.6 : 8; q.lineTo(k * W + Math.cos(w) * d, cy + Math.sin(w) * d); } q.fill(); } }); });
  });
}

/* ---------- Halloween: bats fly by ---------- */
const BATS = some(9, (r, i) => ({ y: (i + r()) / 9, v: 110 + r() * 150, ph: r(), z: .6 + r() * .9, way: r() > .4 ? 1 : -1, up: 18 + r() * 40, beat: 8 + r() * 5 }), 23);
function bats(c, v) {
  const w = v.x1 - v.x0 + 260, h = v.y1 - v.y0; for (const b of BATS) {
    const go = ((v.t * b.v / w + b.ph) % 1) * w, x = b.way > 0 ? v.x0 - 130 + go : v.x1 + 130 - go, y = v.y0 + 30 + (!v.menu ? b.y : v.tall ? b.y < .4 ? b.y * .1 : .85 + b.y * .15 : b.y < .5 ? b.y * .42 : .52 + b.y * .46) * (h - 60) + Math.sin(v.t * 1.7 + b.ph * 9) * b.up; if (x > 90 && x < 910 && y > 60 && y < 940) continue; // under the paper
    const f = [0, 1, 2, 1][Math.floor(v.t * b.beat + b.ph * 4) & 3], ty = [-30, -4, 24][f]; c.save(); c.translate(x, y - ty * .25); c.rotate(b.way * Math.cos(v.t * 1.7 + b.ph * 9) * .14); c.scale(b.z, b.z);
    put(c, v, .2, 'bat' + f, -72, -52, 144, 104, q => { const side = s => `Q${s * 26} ${ty - 16} ${s * 64} ${ty}Q${s * 56} ${ty * .6 + 10} ${s * 50} ${ty * .55 + 20}Q${s * 39} ${ty * .4 + 8} ${s * 30} ${ty * .3 + 21}Q${s * 20} 8 ${s * 11} 15`, back = `Q-20 8 -30 ${ty * .3 + 21}Q-39 ${ty * .4 + 8} -50 ${ty * .55 + 20}Q-56 ${ty * .6 + 10} -64 ${ty}Q-26 ${ty - 16} -9 -8`;
      flat(q, DARK, `M9 -8${side(1)}Q4 26 0 26Q-4 26 -11 15${back}L-8 -21L-3 -13L3 -13L8 -21z`); cut(q, () => { for (const s of [-1, 1]) flat(q, DARK, dot(s * 4.4, -4, 2.6)); }); }); c.restore();
  }
}

/* ---------- Oktoberfest: the desk is a beer, and it slops when you run ---------- */
const FIZZ = some(46, r => ({ x: r(), v: 60 + r() * 130, ph: r(), r: 4 + r() ** 2 * 12, w: r() * 7 }), 41);
function brew(c, v) {
  const w = v.x1 - v.x0, h = v.y1 - v.y0, mid = (v.x0 + v.x1) / 2, top = v.y0 + (v.tall ? 120 : 86), at = x => top + (x - mid) * v.tilt; // where the beer ends and the foam begins
  for (const b of FIZZ) {
    const k = (v.t * b.v / (h + 60) + b.ph) % 1, y = v.y1 + 30 - k * (h + 60), x = v.x0 + ((b.x * w + Math.sin(v.t * 2 + b.w) * 9 - v.tilt * (v.y1 - y) * 1.5) % w + w) % w, near = y - at(x); if (near < 40 || x > 20 && x < 980 && y > 20 && y < 980) continue;
    c.save(); c.translate(x, y); c.scale(b.r / 12, b.r / 12); put(c, v, .3 * Math.min(1, (near - 40) / 40), 'fizz', -14, -14, 28, 28, q => flat(q, LIGHT, dot(0, 0, 12))); c.restore();
  }
  c.save(); c.translate(mid, top); c.rotate(Math.atan(v.tilt)); const T = 1800; // one long piece of foam, wider than any screen: two pieces would show a seam
  for (const [dx, a, y] of [[0, .26, 0], [90, .2, 16]]) { c.save(); c.translate(dx + Math.sin(v.t * .7 + dx) * 14, y); if (w > T * 2 - 300) c.scale(w / (T * 2 - 300), 1); put(c, v, a, 'foam', -T, -160, T * 2, 230, q => { q.fillStyle = LIGHT; q.beginPath(); q.rect(-T, -160, T * 2, 160); q.fill(); for (const [i, [r, dy]] of LUMPS.entries()) { q.beginPath(); q.arc(-T + 40 + i * 74, dy, r, 0, TAU); q.fill(); } }); c.restore(); }
  c.fillStyle = 'rgba(255,255,255,.408)'; c.fillRect(-w, -1100, w * 2, 940 + .5); c.restore(); // far above the foam: as white as the two together
}
const LUMPS = some(48, r => [38 + r() * 20, -12 + r() * 14], 77);

/* ---------- Hanukkah: a candle for every night ---------- */
const TALL = [150, 112, 170, 130, 146, 176, 120, 158];
function candles(c, v) {
  const one = (i, x, y, z) => { // i: 0 is the first night, that one stands on the right
    const h = TALL[i], on = i < v.nights; c.save(); c.translate(x, y); c.scale(z, z);
    put(c, v, .2, 'wax' + i, -34, -h - 30, 68, h + 70, q => { line(q, LIGHT, 6, `M0 ${-h}L0 ${-h - 20}`); flat(q, LIGHT, `M-26 40L-26 ${-h + 12}Q-26 ${-h} -14 ${-h}L14 ${-h}Q26 ${-h} 26 ${-h + 12}L26 40z`); });
    if (on) { const f = Math.floor(v.t * 7 + i * 1.3) % 3; c.translate(0, -h - 14); c.rotate(Math.max(-.6, Math.min(.6, -v.sway * .4)) + Math.sin(v.t * 2.3 + i * 2.1) * .07); put(c, v, .62, 'fire' + f, -26, -62, 52, 72, q => flat(q, '#FFE9A8', `M0 4C-17 3 -17 -14 -8 -26C-3 -33 ${-2 + f} -42 ${2 + [0, 2, -2][f]} ${-50 + f * 3}C6 -38 17 -26 15 -11C14 0 8 4 0 4z`)); }
    c.restore(); };
  if (v.tall) { if (v.playing) for (let i = 0; i < 8; i++) one(i, 920 - i * 120, 0, .82); return; }
  for (const side of [1, -1]) { const room = side > 0 ? v.x1 - 1000 : -v.x0, z = Math.min(1.1, room / 420); if (z < .35) continue; for (let i = 0; i < 4; i++) one(side > 0 ? i : i + 4, side > 0 ? v.x1 - 60 * z - i * 86 * z : -v.keys - 60 * z - i * 86 * z, v.y1 + 34, z); }
}

/* ---------- Christmas: a tree with lights ---------- */
const BULBS = [[2, -232], [-20, -192], [24, -176], [-6, -148], [-46, -122], [30, -118], [62, -100], [-10, -92], [-78, -54], [-34, -50], [14, -44], [54, -58], [92, -40]];
function tree(c, v) {
  corner(c, v, 1, 520, () => {
    c.translate(0, v.tall ? 0 : -34);
    put(c, v, DIM + .02, 'tree', -140, -320, 280, 360, q => { q.fillStyle = DARK; q.fillRect(-17, -20, 34, 58); for (const d of ['M0 -262L46 -176L-46 -176z', 'M0 -214L84 -96L-84 -96z', 'M0 -150L120 -18L-120 -18z']) { flat(q, DARK, d); line(q, DARK, 16, d + ''); } });
    put(c, v, .4, 'top', -34, -314, 68, 66, q => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? 13 : 27; q.lineTo(Math.cos(a) * d, -282 + Math.sin(a) * d); } q.closePath(); q.fillStyle = '#FFE9A8'; q.fill(); });
    BULBS.forEach(([x, y], i) => { c.save(); c.translate(x, y); put(c, v, .14 + .36 * Math.max(0, Math.sin(v.t * 1.8 + i * 2.4)), 'bulb', -9, -9, 18, 18, q => flat(q, LIGHT, dot(0, 0, 7))); c.restore(); });
  });
}

/* ---------- Easter: eggs in the grass, and somebody who lives there ---------- */
const NEST = some(10, (r, i) => ({ x: (i + .15 + r() * .7) / 10, z: .85 + r() * .45, turn: (r() - .5) * .5, k: i % 3 }), 8), TUFTS = some(15, (r, i) => ({ x: (i + r()) / 15, z: .7 + r() * .7 }), 31);
function meadow(c, v) {
  const y = v.y1 - (v.tall ? 34 : 20), wide = v.x1 - v.x0, ground = (a, h) => { c.fillStyle = `rgba(0,0,0,${a})`; c.fillRect(v.x0 - 60, y, wide + 120, h); };
  const u = (v.t + 5) % 8.5, up = v.still ? 1 : Math.min(1, Math.max(0, u * 2.4)) * Math.min(1, Math.max(0, (4.4 - u) * 3)), spots = v.tall ? [180, 520, 330] : [1000 + (v.x1 - 1000) * .5, v.x0 * .55, v.x1 - 110], bx = spots[Math.floor((v.t + 5) / 8.5) % 3]; // a rabbit: up, a look around, gone
  if (up > 0) { c.save(); c.beginPath(); c.rect(bx - 90, y - 260, 180, 260); c.clip(); c.translate(bx, y + (1 - up * up * (3 - 2 * up)) * 190); put(c, v, .3, 'rabbit', -62, -182, 124, 190, q => { q.fillStyle = LIGHT; for (const [x, t] of [[-20, -.13], [21, .16]]) { q.save(); q.translate(x, -76); q.rotate(t); q.beginPath(); q.ellipse(0, -48, 14, 54, 0, 0, TAU); q.fill(); q.restore(); } flat(q, LIGHT, 'M-50 8C-56 -46 -40 -88 0 -88C40 -88 56 -46 50 8z'); cut(q, () => { for (const x of [-19, 19]) flat(q, DARK, dot(x, -46, 5.6)); line(q, DARK, 6, 'M-10 -26L11 -27'); }); }); c.restore(); }
  for (const e of NEST) { const x = v.x0 + e.x * wide; if (Math.abs(x - bx) < 85 && up > 0) continue; c.save(); c.translate(x, y + 3); c.rotate(e.turn); c.scale(e.z, e.z); put(c, v, .3, 'egg' + e.k, -30, -66, 60, 70, q => { const d = P('M0 -62C15 -62 24 -38 24 -22C24 -7 13 0 0 0C-13 0 -24 -7 -24 -22C-24 -38 -15 -62 0 -62z'); flat(q, LIGHT, d); cut(q, () => { if (e.k === 0) line(q, DARK, 6, 'M-30 -26L-18 -35L-6 -26L6 -35L18 -26L30 -35'); else if (e.k === 1) for (const [a, b] of [[-10, -36], [9, -42], [12, -20], [-7, -14]]) flat(q, DARK, dot(a, b, 4.6)); else line(q, DARK, 7, 'M-30 -30Q0 -24 30 -30M-30 -15Q0 -9 30 -15'); }); }); c.restore(); }
  ground(DIM, 90); for (const t of TUFTS) { c.save(); c.translate(v.x0 + t.x * wide, y); c.rotate(Math.sin(v.t * 1.2 + t.x * 20) * .03); c.scale(t.z, t.z); put(c, v, DIM, 'tuft', -26, -46, 52, 46, q => flat(q, DARK, 'M-15 0Q-18 -18 -24 -28Q-8 -20 -6 -8Q-6 -30 1 -44Q8 -28 6 -8Q10 -22 23 -31Q17 -16 15 0z')); c.restore(); }
}

/* ---------- Valentine's Day: balloons that got away ---------- */
const BALLOONS = some(12, (r, i) => ({ x: .1 + r() * .8, v: 30 + r() * 34, ph: (i + r() * .8) / 12, z: 1 + r() * .9, w: r() * 9 }), 57);
function balloons(c, v) { // next to the paper, or on an upright phone above and below it
  const h = v.y1 - v.y0 + 420; BALLOONS.forEach((b, i) => {
    const y = v.y1 + 90 - ((v.t * b.v / h + b.ph) % 1) * h, x = (v.tall ? v.x0 + b.x * (v.x1 - v.x0) : i % 2 ? v.x0 * (1 - b.x) : 1000 + (v.x1 - 1000) * b.x) + Math.sin(v.t * .8 + b.w) * 16; if (v.tall && y > 60 && y < 800) return;
    c.save(); c.translate(x, y); c.rotate(Math.sin(v.t * .8 + b.w - .9) * .1 + v.tilt); c.scale(b.z, b.z);
    const F = 36, f = v.still ? 0 : Math.floor((v.t / 3 + b.ph) % 1 * F); put(c, v, DIM, 'string' + f, -16, 28, 32, 112, q => { let d = 'M0 32'; for (let k = .1; k < 1.01; k += .1) d += `L${(Math.sin(f / F * TAU - k * 5.2) * 10 * k ** .7).toFixed(2)} ${32 + k * 96}`; line(q, DARK, 4, d); }); // a slow wave runs down the string
    put(c, v, .26, 'balloon', -36, -36, 72, 72, q => { flat(q, LIGHT, HEART); flat(q, LIGHT, 'M-6 33L0 25L6 33z'); cut(q, () => line(q, DARK, 5, 'M-22 -11Q-21 -19 -14 -20')); }); c.restore();
  });
}

/* ---------- all of them ---------- */
// tones: [paper, desk], a new pair every 10 points. copy: how a smashed copy bursts, a small version of your own death (SMALL in deaths.js). sound: what you hear on top when somebody bursts, 'bells' or 'firework'
const THEMES = {
  newyear: { tones: [['#8E86E6', '#6C62C0'], ['#E88FB8', '#B4567F'], ['#63B6C6', '#3A8798'], ['#EFA468', '#BE7440'], ['#A3AAD0', '#6A73A3']], back: sparkler, copy: 'cork', sound: 'firework' },
  hanukkah: { tones: [['#7FB4F5', '#4A7FCD'], ['#A9A0EE', '#726BC4'], ['#86CDE0', '#4294B0'], ['#C6B0EA', '#8C70BD'], ['#9DBCE8', '#6187C0']], back: candles, copy: 'donut' },
  christmas: { tones: [['#F0938A', '#4C9C66'], ['#8CCBEF', '#46917F'], ['#8FD09F', '#4289BC'], ['#E9A5A0', '#4C9C66'], ['#B9A6E6', '#46917F']], back: tree, copy: 'snow', sound: 'bells' },
  valentine: { tones: [['#F7A3BE', '#D9597F'], ['#C9A6EC', '#D06A9C'], ['#F5B59A', '#C4527A'], ['#9CC4F0', '#D9597F'], ['#EFA0A8', '#A85A96']], back: balloons, copy: 'heart' },
  july4: { tones: [['#7DB4F2', '#CF5049'], ['#F29A93', '#4474C4'], ['#A9C3E8', '#C24C45'], ['#F0A6A0', '#4E86D6'], ['#86A9EE', '#D0605A']], back: flag, copy: 'paper', sound: 'firework' },
  oktoberfest: { tones: [['#79B8F0', '#EBA52B'], ['#F0A58A', '#E0961F'], ['#8CCB8B', '#EBA52B'], ['#B7A3E6', '#E0961F'], ['#8FCFDD', '#D98A22']], back: brew, copy: 'beer' },
  halloween: { tones: [['#F2954D', '#7C62B8'], ['#AE92E6', '#D4742F'], ['#E98A8A', '#7C62B8'], ['#8FB0E0', '#D4742F'], ['#F2B07C', '#5F6FB0']], back: bats, copy: 'ghost' },
  easter: { tones: [['#F9B3CF', '#7CC487'], ['#9ADB9C', '#6FB7D9'], ['#B5D3F7', '#8CC47C'], ['#D3BDF3', '#6FBFB0'], ['#F8C3A0', '#7CC487']], back: meadow, copy: 'egg' },
};
root.Themes = { THEMES };
})(window);
