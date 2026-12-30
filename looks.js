// How everybody looks: the little guy, his angry copies, the hats and the splatter. No rules in here.
(function (root) {
const INK = '#141414', YOU = '#FFC90E', COPY = '#7F7F7F', BLOOD = '#BDBDBD';

/* ---------- the guy ---------- */
// P1Z's own drawing, traced pixel by pixel and smoothed. One unit here is one pixel of that drawing.
// The outline runs clockwise; the lean and the lopsided face are on purpose.
const BODY = [[49.7,32.9],[50.4,36.7],[50.5,40.5],[50.5,44.3],[50.2,48.2],[48.5,51.6],[45.2,53.4],[41.5,54.4],[37.6,54.5],[33.8,54.5],[29.9,54.5],[26.1,54.5],[22.3,54],[18.5,53.5],[15,52.2],[13.8,48.6],[13.5,44.7],[13.5,40.9],[13.5,37.1],[13.5,33.2],[13.5,29.4],[14,25.6],[15.3,21.9],[17.1,18.5],[19.5,15.6],[22.7,13.4],[26.2,11.9],[30,11.5],[33.8,11.6],[37.6,12.3],[41.4,13],[44.8,14.7],[47,17.8],[48.2,21.5],[48.9,25.2],[49.5,29]];
const SCALE = 1.25, MID = [32, 44.4]; // the point of the drawing that sits on the spot you stand on

// a smooth closed line through the points
function loop(pts) {
  const p = new Path2D(), n = pts.length; p.moveTo(...pts[0]);
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], d = pts[(i + 2) % n];
    p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  p.closePath(); return p;
}
// three slightly different drawings of the same body, swapped while you play
const BODIES = [0, 1, 2].map(f => loop(BODY.map(([x, y], i) => {
  const a = i / BODY.length * Math.PI * 2, out = .4 * Math.sin(2 * a + f * 2.1) + .35 * Math.sin(3 * a + f * 4.4) + .25 * Math.sin(5 * a + f * 1.3), l = Math.hypot(x - 32, y - 33);
  return [x + (x - 32) / l * out, y + (y - 33) / l * out];
})));
const FROWN = new Path2D('M26.8 42Q31.5 36.4 37 36.5Q43.5 36.8 46 43'), GRIN = new Path2D('M26.8 38Q31.5 44.4 37 44.4Q43.5 44.2 46 37.4');
const BROWS = new Path2D('M25.2 22.6Q30 23.2 35 26.3M38.4 25.8Q40.5 23.2 42.6 21.2'), FLAT = new Path2D('M32.6 43.6Q37 43.2 42.4 43.6');

const look = { frame: 0, clock: 0 }; // set by the game every frame

/* ---------- stickers ---------- */
// Firefox and Zen stop using the graphics chip, for good, once most of a frame is freshly drawn shapes (165 fps falls to 12).
// So in the game every shape is drawn once on a small canvas of its own and that picture is used from then on.
const stickers = new Map(); let held = 0; // held: how many pixels they are together
const sizes = new Map(); // size -> '@1.50': making that text for every single picture took a tenth of the time
function sticker(key, x, y, w, h, res, draw) {
  let at = sizes.get(res); if (!at) { if (sizes.size > 300) sizes.clear(); sizes.set(res, at = '@' + res.toFixed(2)); }
  key += at; let s = stickers.get(key);
  if (!s) {
    if (held > 12e6 || stickers.size > 400) for (const [k, q] of stickers) if (performance.now() - q.used > 1500) { held -= q.width * q.height; q.width = 0; stickers.delete(k); } // every score is a big one: old ones have to go
    const cv = document.createElement('canvas'); cv.width = Math.ceil(w * res); cv.height = Math.ceil(h * res); const c = cv.getContext('2d');
    c.setTransform(cv.width / w, 0, 0, cv.height / h, -x * cv.width / w, -y * cv.height / h); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; c.fillStyle = INK; draw(c);
    stickers.set(key, s = cv); held += cv.width * cv.height;
  }
  s.used = performance.now(); return s;
}
const stick = (c, key, x, y, w, h, res, draw) => c.drawImage(sticker(key, x, y, w, h, res, draw), x, y, w, h);
const ball = (c, col, x, y, rx, ry = rx, turn = 0) => { const img = sticker('ball' + col, -1.05, -1.05, 2.1, 2.1, 30, q => { q.fillStyle = col; q.beginPath(); q.arc(0, 0, 1, 0, 7); q.fill(); }); if (turn) { c.save(); c.translate(x, y); c.rotate(turn); c.drawImage(img, -rx * 1.05, -ry * 1.05, rx * 2.1, ry * 2.1); c.restore(); } else c.drawImage(img, x - rx * 1.05, y - ry * 1.05, rx * 2.1, ry * 2.1); };

function legs(c, moving, ph) { // his L-shaped leg, twice
  c.lineWidth = 3.4; c.beginPath();
  for (const [hip, turn] of [[24.5, 1], [38, -1]]) {
    const s = moving ? Math.sin(ph) * turn : 0, up = moving ? Math.max(0, Math.cos(ph) * turn) * 5 : 0, ax = hip - 1.9 + s * 6.5, ay = 66 - up;
    c.moveTo(hip, moving ? 47 : 56); c.quadraticCurveTo(hip + .1, 58, ax, ay); c.lineTo(ax + 9.2, ay - .2 + up * .35);
  }
  c.stroke();
}
function torso(c, fill, frame) { c.lineWidth = 3.4; c.fillStyle = fill; c.fill(BODIES[frame]); c.stroke(BODIES[frame]); }
function face(c, copy, mood) {
  c.lineWidth = 3; c.fillStyle = INK;
  if (mood === 'dead') {
    c.beginPath(); for (const [ex, ey] of [[30, 29], [43, 28]]) { c.moveTo(ex - 3, ey - 3); c.lineTo(ex + 3, ey + 3); c.moveTo(ex + 3, ey - 3); c.lineTo(ex - 3, ey + 3); } c.stroke();
  } else for (const [ex, ey] of [[30, 29], [43, 28]]) { c.beginPath(); c.arc(ex, ey, mood === 'scared' ? 3.2 : 2.3, 0, 7); c.fill(); }
  if (copy) { c.stroke(BROWS); c.stroke(mood === 'grin' ? GRIN : FROWN); }
  else if (mood === 'scared') { c.beginPath(); c.ellipse(37.5, 43.6, 3.2, 4, 0, 0, 7); c.fill(); }
  else c.stroke(FLAT);
}

// o: copy (angry and grey), fill, hat, face (1 right, -1 left), look (angle), moving, step, dash (angle or null), mood, alpha, flash, size, fast (pixels per unit: use stickers)
function guy(c, x, y, o) {
  const turns = 16, step = o.fast ? Math.round((o.step || 0) / Math.PI / 2 * turns) : 0, ph = o.fast ? step / turns * Math.PI * 2 : o.step || 0;
  const hop = o.moving ? Math.abs(Math.sin(o.step || 0)) * 4 : 0, side = o.face || (Math.cos(o.look) < -.01 ? -1 : 1), f = look.frame, res = o.fast * SCALE * 1.25;
  const put = o.fast ? (key, x, y, w, h, draw) => stick(c, key, x, y, w, h, res, draw) : (key, x, y, w, h, draw) => { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; draw(c); };
  c.save(); c.translate(x, y); c.scale(o.size || 1, o.size || 1); c.globalAlpha = o.alpha ?? 1;
  if (!o.air) put('shade', -26, 21, 52, 14, q => { q.fillStyle = 'rgba(0,0,0,.16)'; q.beginPath(); q.ellipse(0, 28, 25, 6.5, 0, 0, 7); q.fill(); });
  if (o.dash != null) { c.rotate(o.dash); c.scale(1.5, .72); c.rotate(-o.dash); }
  c.scale(side * SCALE, SCALE); c.translate(-MID[0], -MID[1]);
  put('legs' + (o.moving ? (step % turns + turns) % turns : ''), 10, 44, 50, 26, q => legs(q, o.moving, ph));
  c.translate(0, -hop);
  if (o.moving) { c.translate(32, 56); c.rotate(Math.sin(o.step || 0) * .06); c.translate(-32, -56); }
  const fill = o.flash ? '#fff' : o.fill || (o.copy ? COPY : YOU);
  put('body' + f + fill, 8, 6, 48, 54, q => torso(q, fill, f));
  const lx = Math.cos(o.look) * side * 1.4 - .7, ly = Math.sin(o.look) * 2.2; // the face slides a little towards what it is looking at
  c.translate(lx, ly); put('face' + (o.copy ? 'c' : '') + (o.mood || ''), 21, 17, 32, 34, q => face(q, o.copy, o.mood)); c.translate(-lx, -ly);
  if (o.hat && HATS[o.hat]) {
    const suit = SUITS.includes(o.hat); c.translate(32.3, 15 - (suit ? 0 : hop * .4)); c.rotate(.04 + (suit ? 0 : [0, .02, -.02][f])); // a hat wobbles and bounces on his head, a suit sits still on him
    const spin = o.hat === 'propeller' && o.fast ? Math.round(look.clock * 11 / Math.PI / 2 * 12) % 12 : 0;
    put('hat' + o.hat + spin, -50, -46, 100, 92, q => { const t = look.clock; if (o.fast) look.clock = spin / 12 * Math.PI * 2 / 11; HATS[o.hat][1](q, true); look.clock = t; });
    if (HATS[o.hat][2]) { // the part that moves by itself. o.wind: how fast he goes, 1 is walking; x is forward
      const [wx, wy] = o.wind || [0, 0]; HATS[o.hat][2](c, { x: Math.max(-1.6, Math.min(1.6, wx * side)), y: wy, clock: look.clock, left: side < 0, put });
    }
  }
  c.restore();
}

/* ---------- hats ---------- */
const HOLE = 'M3 4.8C12.4 4.2 17.6 10.4 17.6 20C17.6 31 12.2 35.8 3 35.8C-6.2 35.8 -11.4 31 -11.4 20C-11.4 10.4 -6.2 5.2 3 4.8z'; // where his face looks out of a costume
const SUITS = ['alien', 'candle', 'arrow'];
const YEAR = new Date(Date.now() + 40 * 864e5).getFullYear(); // in December it is already the next one
const DIGITS = ['M0 -8C-7 -8 -7 8 0 8C7 8 7 -8 0 -8z', 'M-3 -5L1 -8L1 8', 'M-5 -4.4C-4 -10 6 -9.4 5 -3.4C4 1 -3 4 -5 8L6 7.4', 'M-5 -7C0 -10 6 -8 4.6 -4C4 -1 1 -.6 -1 -.6C4 -.6 6.6 2 5 5.6C3 9 -3 9 -5.4 6.4', 'M3 8L2.6 -8L-5.6 3L6 2.6', 'M5 -8L-4 -7.6L-4.6 -1C1 -3 6 -1 5.4 3.4C5 8 -2 9.4 -5.4 6.4', 'M4 -8C-3 -6 -6 1 -4.6 5C-3 9 4.6 8.6 5 4C5 0 -2 -.6 -4.6 3', 'M-5.4 -7.4L5.4 -8L-1.4 8.4', 'M0 -.6C-5 -2 -5 -8 0 -8C5 -8 5 -2 0 -.6C-6 .6 -6 8 0 8C6 8 6 .6 0 -.6z', 'M-4 8C3 6 6 -1 4.6 -5C3 -9 -4.6 -8.6 -5 -4C-5 0 2 .6 4.6 -3'];
// 0,0 is the middle of the brim, up is negative, the guy faces right.
const paint = (c, fill, d, line = 3) => { const p = typeof d === 'string' ? new Path2D(d) : d; if (fill) { c.fillStyle = fill; c.fill(p); } if (line) { c.lineWidth = line; c.stroke(p); } };
const dot = (x, y, r, ry = r) => { const p = new Path2D(); p.ellipse(x, y, r, ry, 0, 0, 7); return p; };
const HATS = {
  party: ['party hat', c => { paint(c, '#F25C8A', 'M-11 1L3 -25L12 1Q1 5 -11 1z'); paint(c, '#fff', 'M-6.6 -7.4L-3.4 -13.2L9 -8L10.7 -2.6z', 0); paint(c, '', 'M-11 1L3 -25L12 1Q1 5 -11 1z'); paint(c, '#6EC1EE', dot(3, -26, 4.2)); }],
  cap: ['cap', c => { paint(c, '#E8483A', 'M10 -3Q22 -4 26 2Q18 5 9 3z'); paint(c, '#E8483A', 'M-14 2C-16 -17 13 -19 13 1Q0 5 -14 2z'); paint(c, '#E8483A', dot(-1, -14, 1.6)); }],
  cone: ['traffic cone', c => { paint(c, '#FF8126', 'M-10 0L-3 -26Q0 -28 3 -26L10 0z'); paint(c, '#fff', 'M-7.6 -8L-5.3 -16.5L5.3 -16.5L7.6 -8z', 2.4); paint(c, '#FF8126', 'M-17 -1L17 -1L17 4L-17 4z'); }],
  top: ['top hat', c => { paint(c, '#4B4B5E', 'M-11 0L-13 -24Q0 -27 13 -24L11 0z'); paint(c, '#E8483A', 'M-11.4 -3L-12 -9.5L12 -9.5L11.4 -3z', 2.4); paint(c, '#4B4B5E', 'M-20 -1Q0 -4 20 -1Q21 3 18 3Q0 1 -18 3Q-21 3 -20 -1z'); }],
  egg: ['fried egg', c => { paint(c, '#fff', 'M-19 3C-24 -2 -15 -7 -11 -6C-8 -12 2 -9 7 -10C12 -11 14 -5 18 -4C24 -1 20 5 14 3C8 1 5 5 -2 3C-8 1 -13 7 -19 3z'); paint(c, '#FFB300', 'M-7 -4C-7 -14 8 -15 8 -4Q0 -1 -7 -4z'); paint(c, '#fff', dot(-2, -8, 1.5), 0); }],
  propeller: ['propeller hat', c => { paint(c, '#3E8EDB', 'M-14 2C-16 -17 14 -17 14 2Q0 5 -14 2z', 0); paint(c, '#FFC90E', 'M-6 3C-7 -8 -4 -12 0 -12.4C4 -12 7 -8 6 3Q0 4 -6 3z', 2.2); paint(c, '', 'M-14 2C-16 -17 14 -17 14 2Q0 5 -14 2z'); paint(c, '', 'M0 -13L0 -19'); const w = 15 * Math.cos(look.clock * 11); paint(c, '#E8483A', dot(w / 2, -20, Math.abs(w / 2) + .5, 2.6), 2.4); paint(c, '#62C46A', dot(-w / 2, -20, Math.abs(w / 2) + .5, 2.6), 2.4); }],
  cowboy: ['cowboy hat', c => { paint(c, '#A8683A', 'M-11 0C-13 -20 -5 -21 0 -16C5 -21 13 -20 11 0z'); paint(c, '#5E3517', 'M-11.4 -1L-11.8 -6L11.8 -6L11.4 -1z', 0); paint(c, '#A8683A', 'M-25 -7Q-20 -1 -11 -2Q0 -4 11 -2Q20 -1 25 -7Q24 5 10 4Q0 3 -10 4Q-24 5 -25 -7z'); }],
  chef: ['chef hat', c => { paint(c, '#fff', 'M-10 -7C-21 -8 -20 -22 -10 -21C-8 -29 8 -29 10 -21C20 -22 21 -8 10 -7z'); paint(c, '#fff', 'M-11 1L-11 -9Q0 -7 11 -9L11 1Q0 4 -11 1z'); }],
  plunger: ['plunger', c => { paint(c, '#D9A05B', 'M-1.8 -10L-1 -32L2.6 -32L2.4 -10z', 2.6); paint(c, '#D8422F', 'M-14 3C-14 -7 -7 -8 -5 -13Q0 -15 5 -13C7 -8 14 -7 14 3Q0 6 -14 3z'); }],
  duck: ['rubber duck', c => { paint(c, '#FF8126', 'M12 -19Q19 -20 20 -17Q18 -14 12 -15z', 2.6); paint(c, '#FFDE3B', 'M-16 -9Q-13 -6 -6 -8Q-1 -9 0 -13C-3 -26 15 -27 14 -15Q13 -11 12 -9C15 0 8 4 0 4C-11 4 -16 0 -16 -9z'); paint(c, INK, dot(8, -18.5, 1.5), 0); paint(c, '', 'M-6 -3Q-1 1 4 -4', 2.4); }],
  viking: ['viking helmet', c => { for (const s of [-1, 1]) paint(c, '#FFF3D6', `M${s * 10} -5Q${s * 18} -5 ${s * 18} -20Q${s * 27} -8 ${s * 20} 0Q${s * 15} 3 ${s * 10} 1z`); paint(c, '#B9C3CC', 'M-13 2C-15 -19 15 -19 13 2z'); paint(c, '#E0A92E', 'M-14.5 -3L14.5 -3L14.5 3L-14.5 3z'); }],
  wizard: ['wizard hat', c => { paint(c, '#6C4AC9', 'M-12 0Q-6 -14 -4 -24Q-5 -31 -14 -30Q-2 -38 5 -26Q9 -12 12 0z'); paint(c, '#FFDE3B', dot(1, -9, 2.8), 0); paint(c, '#FFDE3B', dot(0, -20, 1.8), 0); paint(c, '#6C4AC9', dot(0, 1, 20, 3.4)); }],
  me: ['tiny you', c => { c.save(); c.translate(0, -12.5); c.scale(.42, .42); guy(c, 0, 0, { look: 0, face: 1, air: true }); c.restore(); }],
  crown: ['crown', c => { paint(c, '#FFDC4A', 'M-14 2L-17 -16L-8 -8L0 -21L8 -8L17 -16L14 2Q0 5 -14 2z'); paint(c, '#E8483A', dot(0, -4, 2.4), 0); for (const s of [-1, 1]) paint(c, '#3E8EDB', dot(s * 8, -3, 1.8), 0); }],
};
const HEART = new Path2D('M-5 28C-15 19 -33 7 -32 -13C-31 -30 -10 -33 -1 -18C8 -34 31 -31 32 -12C33 7 15 18 5 28Q0 32 -5 28z'); // about as big as the star
function arrow(c, a, b, l = 3.4) { // Cupid's: it flies to the right, from -a to b, with a heart for a tip. l: how thick the lines are, the stick is one line, like his legs. The feathers are as big as the tip
  for (const s of [-1, 1]) paint(c, '#FF7FB0', `M${17 - a} 0L${11.5 - a} ${s * 10.6}L${-a} ${s * 10.6}L${6 - a} 0z`, l);
  paint(c, '', `M${6 - a} 0L${b - 11} 0`, l); c.save(); c.translate(b - 10.4, 0); c.rotate(-Math.PI / 2); c.scale(.345, .345); paint(c, '#E8302A', HEART, l / .345); c.restore();
}
const HEAD = loop(BODY.map(([x, y]) => { const l = Math.hypot(x - 32, y - 33); return [x + (x - 32) / l * .7 - 32.3, y + (y - 33) / l * .7 - 15]; })); // where his head is, seen from a hat
// only during a holiday (holidays.js), and then you wear them without having won them
const FESTIVE = {
  santa: ['Santa hat', c => { // traced from p1z's drawing: a round dome, a cloud for a brim, the pompom behind him. The outline goes around the clouds, inside it would eat the puffs
    paint(c, '#E8302A', 'M-20.6 -4.5C-19.6 -9.5 -17.9 -15.6 -16.1 -18.5C-13.7 -21.8 -9.9 -22.5 -5.7 -22.5C-2.6 -22.6 -0.8 -22.3 1.3 -20.6C4 -18.4 7.5 -16.2 9.2 -13.1C10.6 -10.6 12 -7.6 12.8 -4.5z'); paint(c, '', 'M-15.3 -11.1C-15.4 -8.9 -14.9 -7.2 -13.6 -5.1', 1.7);
    for (const d of ['M-21.2 -5.1C-22.5 -7.4 -26.3 -6.5 -26 -3C-28.5 -1.2 -27.9 3 -24.5 2.8C-23.2 2.8 -22.5 2.5 -21.8 1.9C-20.7 3.5 -18.3 3.5 -16.5 3.1L-14.6 -0.3L-15.7 -4.5C-16.4 -7.2 -19.6 -7.6 -21.2 -5.1z', 'M-13.2 -4C-13.2 -5.9 -9.9 -5.4 -5.7 -5.9C-1.5 -7.2 4 -7.2 6.8 -6.5C8.5 -6 9 -5.4 9.9 -4.9C14.5 -5.6 18.6 -4 18.5 -1.5C18.3 0.5 16 1.9 12.9 2.2C14.9 3.7 13.5 5.1 11.8 4.9C10.3 4.9 8.8 4.7 7.2 4C6 6.7 1.9 7 -0.1 7C-4.3 7 -8.1 6.7 -9.2 3.7C-11.3 5.5 -15 5.1 -15.2 1.2C-17.2 0.2 -17.9 -0.7 -17.8 -1.7C-17.5 -3.3 -15.4 -4 -13.2 -4z']) { paint(c, '', d, 5); paint(c, '#fff', d, 0); } }],
  sam: ['Uncle Sam hat', c => { // few and wide stripes, one star, a little crooked: from afar it has to read as red, white and blue
    const b = new Path2D('M-12.6 1L-16 -29.4Q-2 -33.6 13.4 -31.4L12.4 1z'); c.save(); c.clip(b); paint(c, '#fff', b, 0); paint(c, '#E8302A', 'M-19 -36L-10.6 -36L-8.4 2L-19 2z', 0); paint(c, '#E8302A', 'M-3.6 -38L4.8 -38L4.4 2L-2.6 2z', 0); paint(c, '#E8302A', 'M11 -38L20 -38L20 2L9.6 2z', 0); paint(c, '#2F5FCB', 'M-20 -15.4Q-1 -17.6 20 -15.8L20 4L-20 4z', 0); c.restore(); paint(c, '', b, 3.4);
    let p = ''; for (let i = 0; i < 10; i++) { const w = i * Math.PI / 5 - 1.45, r = i % 2 ? 2.3 : 5; p += (i ? 'L' : 'M') + (-.6 + Math.cos(w) * r).toFixed(2) + ' ' + (-10.2 + Math.sin(w) * r).toFixed(2); } paint(c, '#fff', p + 'z', 0);
    paint(c, '#2F5FCB', 'M-21.6 -1.6Q-1 -4.6 21 -2.4C25 -1.4 24.4 4.6 19.6 4.4Q0 2 -19.4 5C-24.4 5.2 -25.6 -.8 -21.6 -1.6z', 3.4); }],
  stein: ['drinking helmet', c => { // Bavarian diamonds, a mug on each side (one half empty) because that one has the straw
    const L = 3.4, P = d => new Path2D(d), tube = (col, w, l, d) => { c.lineWidth = w + l * 2; c.stroke(P(d)); c.strokeStyle = col; c.lineWidth = w; c.stroke(P(d)); c.strokeStyle = INK; };
    const straw = 'M30 0L28.4 19Q27.4 29 19 29.3L14.5 29.6'; tube('#fff', 3, L, straw); c.lineCap = 'butt'; c.setLineDash([4, 4.4]); c.strokeStyle = '#E8302A'; c.lineWidth = 3; c.stroke(P(straw)); c.setLineDash([]); c.lineCap = 'round'; c.strokeStyle = INK;
    for (const [x, y, r, m, top] of [[-30, -8, -.12, -1, -4], [30.5, -6, .14, 1, 2]]) {
      const l = L / .8, glass = P('M-10 -10L-9 12Q-8.6 15 -5 15.4Q0 16 5.4 15.2Q8.6 14.6 9 11.6L10 -10z'); c.save(); c.translate(x, y); c.rotate(r); c.scale(m * .8, .8); tube('#fff', 3, l, 'M8 -5Q18 -7 17 3Q16 11 8 9');
      c.save(); c.clip(glass); c.fillStyle = '#EAF6FC'; c.fillRect(-20, -20, 40, 50); c.fillStyle = '#FFB31A'; c.fillRect(-20, top, 40, 50); c.fillStyle = '#FFD25E'; c.fillRect(-7.4, top, 4, 50); if (top > 0) paint(c, '#fff', `M-12 ${top - 1}Q-8 ${top - 6} -4 ${top - 2}Q0 ${top - 6} 4 ${top - 2}Q8 ${top - 5} 12 ${top - 1}L12 ${top + 3}L-12 ${top + 3}z`, 0); c.restore(); paint(c, '', glass, l);
      if (top < 0) paint(c, '#fff', 'M-11 -5C-17 -9 -15 -17 -9 -16C-8 -23 2 -24 4 -18C10 -21 16 -14 12 -9C13 -4 8 -2 6 -5C4 -3 2 -3 1 -5C0 2 -6 2 -6 -4Q-9 -3 -11 -5z', l); c.restore(); }
    const dome = P('M-23 2C-26 -16 -14 -30 1 -30C16 -30 26 -17 23 2z'); c.save(); c.clip(dome); c.fillStyle = '#fff'; c.fillRect(-30, -34, 60, 40); c.save(); c.translate(1, -13); c.rotate(.12); c.fillStyle = '#3F8DEB'; c.beginPath();
    for (let j = -2; j < 3; j++) for (let i = -3; i < 4; i++) { const x = i * 15, y = j * 19; c.moveTo(x, y - 9.5); c.lineTo(x + 7.5, y); c.lineTo(x, y + 9.5); c.lineTo(x - 7.5, y); c.closePath(); } c.fill(); c.restore(); c.restore();
    paint(c, '', dome, L); paint(c, '#3F8DEB', 'M-25 -2Q0 3 25 -3Q28 3 24 6Q0 10 -24 7Q-28 4 -25 -2z', L); }],
  year: ['bouncy year', c => { const d = 'M-19 3C-15 -9 14 -10 17 2', p = new Path2D(d); c.lineWidth = 8.8; c.stroke(p); c.strokeStyle = '#4B4B5E'; c.lineWidth = 2; c.stroke(p); c.strokeStyle = INK; }, (c, { x, y, clock, left, put }) => { // every number on its own spring. They hang back when he runs and swing past when he stops
    const all = [...String(YEAR)], spots = [[-26, -24.5, -.22, -10], [-9, -30.5, .06, -4], [9.4, -28.5, -.05, 5], [26, -23, .2, 11]], run = Math.min(1, Math.hypot(x, y)), at = spots.map(([tx, ty, turn, foot], i) => {
      const own = 1 + (i * 37 % 4) * .13, sway = -x * 6.5 * own + Math.sin(clock * 5 + i * 1.9) * .9 + Math.sin(clock * 17 + i * 2.3) * 1.5 * run;
      return [tx + sway, ty + Math.max(-3, Math.min(5, -y * 4 * own)) + Math.abs(sway) * .16 + Math.cos(clock * 13 + i * 2.7) * 1.2 * run, turn + sway * .035, foot]; });
    for (const [tx, ty, , foot] of at) { const dx = tx - foot, base = -9.5 + Math.abs(foot) * .22, dy = ty - base; c.save(); c.translate(foot, base); c.rotate(Math.atan2(dx, -dy)); c.scale(1, Math.hypot(dx, dy) / 26); put('spring', -4, -30, 8, 34, c => { c.lineWidth = 3.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -26); c.stroke(); }); c.restore(); }
    at.forEach(([tx, ty, turn], i) => { const k = left ? 3 - i : i, n = all[k]; c.save(); c.translate(tx, ty); c.rotate(turn); if (left) c.scale(-1, 1); // so you can read it when he walks to the left
      put('digit' + n + k, -16, -18, 32, 36, c => { const p = new Path2D(DIGITS[n]); c.lineWidth = 12; c.stroke(p); c.strokeStyle = ['#F25C8A', '#FFC90E', '#8FE07A', '#F25C8A'][k]; c.lineWidth = 5.2; c.stroke(p); c.strokeStyle = INK; }); c.restore(); });
  }],
  candle: ['candle costume', c => {
    const P = d => new Path2D(d), L = 3.4, body = P('M-22 -13C-22 -19 -12 -20 0 -20C13 -20 22.6 -19 22.6 -12L23 34Q22 42.6 12 42.8L-12 41.4Q-23 41 -23 32z'), hole = P(HOLE), both = new Path2D(body); both.addPath(hole);
    paint(c, '', 'M0 -17L.6 -23', L); c.save(); c.clip(both, 'evenodd'); c.fillStyle = '#F4F8FF'; c.fillRect(-40, -30, 80, 80); c.strokeStyle = '#3F8DEB'; c.lineWidth = 7; c.stroke(P('M-30 -4Q0 2 30 -4M-30 41Q0 47 30 41')); c.restore(); paint(c, '', body, L); paint(c, '', hole, L);
    paint(c, '#F4F8FF', 'M-22 -13C-22 -20 -10 -21 0 -21C14 -21 23 -19 23 -12C23 -5 17 -5 16 -10C13 -11 10 -11 8 -10C8 1 0 1 -1 -9C-4 -10 -8 -10 -10 -9C-11 -1 -22 -3 -22 -13z', L);
  }, (c, { x: go, y: wy, clock, put }) => { // the flame, 0,0 is the wick. bend: the tip trails behind even more
    const fr = Math.floor(clock * 9) % 3, bend = Math.round(-go * 1.5), tall = 1 + Math.max(-.25, Math.min(.3, wy * .22));
    c.translate(.6, -22); c.rotate(Math.max(-1.3, Math.min(1.3, Math.atan2(-go * 1.15, Math.max(.35, 1 + wy * .5)))) + Math.sin(clock * 7) * .05); c.scale(2 - tall, tall);
    put('flame' + bend + fr, -18, -34, 36, 40, c => {
    const x = 1 + bend * 3 + [0, 1.1, -.9][fr], y = -22 + [0, -1.6, .9][fr] + Math.abs(bend); paint(c, '#FF8A26', `M0 0C-8 -1 -9 -9 -5 -13C-3 -15 ${x - 3} ${y + 5} ${x} ${y}C${x + 3} ${y + 5} 8 -12 7.4 -7C7 -2 4 0 0 0z`, 3.4); paint(c, '#FFE36B', `M0 -2.4C-3.6 -3 -4 -7 ${bend * .5} -11C4 -7 4 -3 0 -2.4z`, 0); });
  }],
  alien: ['alien costume', c => { // from a drawing by a friend of p1z. All of him is in it, only his face looks out
    const P = d => new Path2D(d), L = 3.4, suit = P('M-1 -34C14 -35 23 -25 22 -13L22.8 4L23.2 32Q22 42.4 12 42.8L-12 41.4Q-23.4 41 -23.4 30L-23.6 4L-24 -12C-25 -25 -16 -34 -1 -34z'), hole = P(HOLE), both = new Path2D(suit);
    both.addPath(hole); c.save(); c.clip(both, 'evenodd'); c.fillStyle = '#9BCB6B'; c.fillRect(-40, -50, 80, 110); c.restore(); paint(c, '', suit, L); paint(c, '', hole, L);
    paint(c, INK, 'M-3 -5C-7 -2 -16 -7 -17 -14C-18 -21 -12 -23 -8 -20C-4 -17 -1 -10 -3 -5z', 0); paint(c, INK, 'M4 -5C8 -2 16 -7 17 -14C18 -21 12 -23 9 -20C5 -17 2 -10 4 -5z', 0);
    for (const [x, y, r, q] of [[-12.6, -16.4, 2.1, 2.5], [-7.4, -10.4, 1.1, 1.2], [10, -16.2, 2.2, 2.6], [12.4, -9.8, 1.1, 1.2]]) paint(c, '#fff', dot(x, y, r, q), 0); }],
  arrow: ['arrow', (c, on) => { // straight through his head, and he has not noticed. on: he wears it, so the middle is inside him
    c.save(); if (on) { const p = new Path2D('M-60 -60L60 -60L60 60L-60 60z'); p.addPath(HEAD); c.clip(p, 'evenodd'); } c.translate(.4, 14.7); c.rotate(-.36); arrow(c, 43, 44); c.restore(); }],
  shell: ['eggshell', c => { // the top half of an egg, tight around his head. The cracks go up over his eyes
    const p = new Path2D('M-20.3 11C-20 -4 -12 -15 -1 -15.4C10 -15.4 17 -4 18.4 10L12 2.6L4.6 9.4L-2 2.2L-9 9.4L-14 3z'); c.save(); c.clip(p); c.fillStyle = '#B49AE8'; c.fillRect(-30, -30, 60, 60);
    for (const [x, y, r] of [[-11, -4, 2.7], [-1, -10.4, 2.1], [4, -1, 3.1], [12, -6.4, 1.9], [-16, 5, 1.6]]) paint(c, '#fff', dot(x, y, r), 0); c.restore(); paint(c, '', p, 3.4); }],
  flowers: ['flower crown', c => { // the outline of a flower goes around all of its petals together
    c.translate(0, -2); for (const [x, y, r] of [[-19, 2, 2.9], [19, -2, .3], [-6, -7, -1.9], [9, -7, -1.1]]) { c.save(); c.translate(x, y); c.rotate(r); paint(c, '#3F9A4A', 'M0 0Q5 -8 14 -3Q9 5 0 0z', 3.4); c.restore(); }
    for (const [x, y, r, col, mid, t] of [[-18, 0, 5, '#FFF6E0', '#FFC90E', .2], [18.5, -3.5, 5.4, '#B49AE8', '#FFF3B0', .9], [6, -5, 4.4, '#fff', '#FF8A26', .5], [-6, -4, 6.6, '#FF7FB0', '#FFD93B', 0]]) {
      const petals = more => { for (let i = 0; i < 5; i++) paint(c, more ? INK : col, dot(x + Math.cos(t + i * 1.257) * r, y + Math.sin(t + i * 1.257) * r, r * .78 + more), 0); };
      petals(3.4); petals(0); paint(c, col, dot(x, y, r), 0); paint(c, mid, dot(x, y, r * .55), 0);
    } }],
};
Object.assign(HATS, FESTIVE);
function hat(c, id) { if (!HATS[id]) return; c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; HATS[id][1](c); HATS[id][2]?.(c, { x: 0, y: 0, clock: 0, left: false, put: (key, x, y, w, h, draw) => draw(c) }); c.restore(); }

const COLORS = { pink: '#FF7DB2', blue: '#4AA3FF', green: '#5CCB66', red: '#F4512C' };
// what every new record gives you, in this order
const PRIZES = ['party', 'cap', '#pink', 'cone', 'egg', 'top', '#blue', 'propeller', 'plunger', 'cowboy', '#green', 'chef', 'duck', 'viking', '#red', 'wizard', 'me', 'crown'];

/* ---------- blood ---------- */
// It behaves like something wet: lumps thrown the way you dashed drag strings behind them that thin out and break into beads,
// what lands swells, and streams creep on for a while. Everything goes on one mask in one colour, so it melts together, and only
// then the whole puddle gets its dark lower edge and its shine, like one thick liquid. The shine goes away as it dries.
// It is shown see-through as a whole, so it mixes with the paper. (About as bright as the paper, so the white paths stand out.)
const DARK = '#9A9A9A', SHINE = '#F4F4F4', SEE = .55, DRAG = 7, SHAPES = 10;

// The shapes are poured once: drops that pull towards each other like liquid, with their edges bent a little by noise.
let shapes;
function pour() {
  let n = 20071; const rand = () => (n = n * 16807 % 2147483647) / 2147483647, N = 176;
  const grid = Float32Array.from({ length: 4096 }, rand), at = (x, y) => grid[(y & 63) << 6 | x & 63];
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
  const make = big => {
    const balls = big ? [[0, 0, .26]] : [[0, 0, .5]], ox = rand() * 50, oy = rand() * 50;
    if (big) {
      for (let i = 0; i < 6; i++) { const a = rand() * 7, d = .12 + rand() * .22; balls.push([Math.cos(a) * d, Math.sin(a) * d, .1 + rand() * .1]); }
      for (let i = 0; i < 8; i++) { const a = rand() * 7, to = .48 + rand() * .36, fat = .035 + rand() * .03; for (let d = .25; d < to; d += .03) balls.push([Math.cos(a) * d, Math.sin(a) * d, fat * (1.25 - d)]); balls.push([Math.cos(a) * to, Math.sin(a) * to, fat * (1.1 + rand() * .7)]); } // fingers, with a drop at the end
      for (let i = 0; i < 7; i++) { const a = rand() * 7, d = .6 + rand() * .3; balls.push([Math.cos(a) * d, Math.sin(a) * d, .012 + rand() ** 2 * .04]); }
    }
    const px = new Uint8ClampedArray(N * N), sum = new Float32Array(N * N), xs = new Float32Array(N * N), ys = new Float32Array(N * N), w = big ? .11 : .14, f = big ? 3 : 1.6;
    for (let j = 0, p = 0; j < N; j++) for (let i = 0; i < N; i++, p++) {
      const X = i / N * 2 - 1, Y = j / N * 2 - 1;
      xs[p] = X + (noise(X * f + ox, Y * f + oy) - .5) * w; ys[p] = Y + (noise(X * f + ox + 31, Y * f + oy) - .5) * w;
    }
    for (const [bx, by, r] of balls) { // each drop only pulls on what is close to it
      const far = r * 3.2 + w * .65, cut = v => Math.max(0, Math.min(N, Math.round((v + 1) / 2 * N))), x1 = cut(bx + far), y1 = cut(by + far), x0 = cut(bx - far);
      for (let j = cut(by - far); j < y1; j++) for (let i = x0, p = j * N + i; i < x1; i++, p++) { const k = r * r / ((xs[p] - bx) ** 2 + (ys[p] - by) ** 2 + 1e-5); sum[p] += k * k; }
    }
    for (let j = 0, p = 0; j < N; j++) for (let i = 0; i < N; i++, p++) px[p] = Math.max(0, Math.min(1, (Math.sqrt(sum[p]) - 1) * (big ? 5 : 9) + .5)) * 255 * Math.min(1, Math.max(0, (1 - Math.hypot(i / N * 2 - 1, j / N * 2 - 1)) * 20));
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d'), im = c.createImageData(N, N), v = parseInt(BLOOD.slice(1, 3), 16);
    for (let i = 0; i < N * N; i++) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = px[i]; }
    c.putImageData(im, 0, 0); return cv;
  };
  shapes = { clump: Array.from({ length: SHAPES }, () => make(true)), drop: Array.from({ length: 5 }, () => make(false)) };
}
const pick = rand => ({ i: Math.floor(rand() * SHAPES), under: Math.floor(rand() * SHAPES), turn: rand() * 7, flip: rand() < .5 ? -1 : 1 });
function stamp(m, img, x, y, half, a, long, turn, flip = 1) {
  m.save();
  m.translate(x, y); m.rotate(a); m.scale(long, 1); m.rotate(turn); m.scale(flip, 1); m.drawImage(img, -half, -half, half * 2, half * 2); m.restore();
}
const drip = (m, x, y, r, a, long, n = 0) => stamp(m, shapes.drop[n % 5], x, y, r * 1.7, a, long, 0);
const clump = (m, s, x, y, r, a, long) => stamp(m, shapes.clump[s.i], x, y, r * 2, a, long, s.turn, s.flip);

// everything that comes out of one copy: a pool that spreads, pieces that fly, streams that creep
// boom: to all sides, and more of it. color: your own, instead of the gray of the copies. hue: a copy that bleeds something else on a holiday, as see-through as the gray. yolk: the inside of an egg, smaller, with a round middle and pieces of shell. small: less of it
function splat(x, y, dx, dy, { boom = false, color = '', hue = '', yolk = false, small = yolk } = {}, rand = Math.random) {
  if (!shapes) pour();
  const a = Math.atan2(dy, dx), side = () => rand() + rand() - 1, to = wide => boom ? rand() * 7 : side() * wide, lots = small ? .45 : boom ? 1.7 : 1, bits = [], runs = [];
  const add = (turn, v, r) => { const q = a + turn; bits.push({ x: x + side() * 12, y: y + side() * 12, ux: Math.cos(q), uy: Math.sin(q), a: q, v: small ? v * .7 : v, v0: v, r: small ? r * .72 : r, wet: 0, n: Math.floor(rand() * 5), beat: rand() * 7, shape: r > 9 ? pick(rand) : null }); };
  for (let i = 0; i < 11 * lots; i++) { const v = 300 + rand() * 1500; add(to(.55), v, 31 - v / 1800 * 17 + rand() * 7); } // lumps
  for (let i = 0; i < 16 * lots; i++) add(to(.75), 500 + rand() * 1900, 4 + rand() * 4.5);                                    // drops
  for (let i = 0; i < 34 * lots; i++) add(to(.95), 400 + rand() ** 1.5 * 2300, 1.8 + rand() ** 2 * 3.2);                         // small drops
  for (let i = 0; i < 6; i++) add(rand() * 7, 150 + rand() * 350, 4 + rand() * 5);                                           // the bit that goes everywhere
  for (let i = 0; i < 7 * lots; i++) { const q = a + to(.9), d = 26 + rand() * 70; runs.push({ x: x + Math.cos(q) * d, y: y + Math.sin(q) * d, a: q, v: 90 + rand() * 190, r: 4 + rand() * 4.5, wait: .1 + rand() * .3, step: 0, n: i }); }
  const chips = yolk ? SHELLS.map((_, i) => ({ i, x, y, a: rand() * 7, d: i < 2 ? 90 + rand() * 60 : 70 + rand() ** .7 * 250, turn: rand() * 7, spin: (rand() - .5) * 16 })) : [];
  return { bits, runs, color, hue, yolk, chips, grow: [], wet: [], t: 0, pool: { age: 0, x: x + dx * 14, y: y + dy * 14 + 12, a, r: (small ? 34 : boom ? 62 : 42) + rand() * 8, shape: pick(rand) } };
}
// Moves it all by dt. What lands goes on the splat's lists until the game puts it on its mask; false once nothing moves any more.
function bleed(s, dt, rand = Math.random) {
  for (let left = dt; left > 0; left -= .02) flow(s, Math.min(left, .02), rand);
  return s.bits.length + s.runs.length + s.grow.length > 0 || s.pool.age < 1;
}
function flow(s, dt, rand) {
  const keep = Math.exp(-DRAG * dt); s.t += dt;
  s.bits = s.bits.filter(b => {
    const go = b.v * (1 - keep) / DRAG, x = b.x, y = b.y; b.x += b.ux * go; b.y += b.uy * go; b.v *= keep;
    if (b.r > 5.5) for (b.wet += go; b.wet > 3; b.wet -= 3) { // the string behind it: gets thinner, then breaks into beads
      const k = b.wet / go, thin = b.v / b.v0, r = b.r * .3 * (.35 + .65 * thin) * (1 + .75 * Math.sin(b.beat += .42)); if (r > 1.3) s.wet.push({ x: b.x + (x - b.x) * k, y: b.y + (y - b.y) * k, r: Math.min(6, r), a: b.a, long: 1.3, n: b.n });
    }
    if (b.v > 60) return true;
    s.grow.push({ x: b.x, y: b.y, r: b.r, a: b.a, long: 1 + b.v0 / (b.shape ? 2600 : 4200), shape: b.shape, n: b.n, age: 0 }); return false;
  });
  for (const q of s.grow) q.age += dt / .4;
  s.runs = s.runs.filter(q => {
    if ((q.wait -= dt) > 0) return true;
    const go = q.v * dt; q.v *= Math.exp(-1.7 * dt); q.a += (rand() - .5) * go * .05; q.x += Math.cos(q.a) * go; q.y += Math.sin(q.a) * go;
    if ((q.step += go) > 1.5) { q.step = 0; s.wet.push({ x: q.x, y: q.y, r: q.r * (.62 + .38 * Math.min(1, q.v / 160)), a: q.a, long: 1.15, n: q.n }); }
    if (q.v > 16) return true;
    s.grow.push({ x: q.x, y: q.y, r: q.r * 1.15, a: q.a, long: 1.2, n: q.n, age: 0 }); return false; // the fat drop at the end
  });
  s.pool.age = Math.min(1, s.pool.age + dt / 1.5);
}
const swollen = age => 1 - (1 - Math.min(1, age)) ** 3;
function stain(m, s) { // what has landed, onto the mask, for good
  for (const q of s.wet) drip(m, q.x, q.y, q.r, q.a, q.long, q.n); s.wet = [];
  for (const q of s.grow) { const r = q.r * (.7 + .3 * swollen(q.age)); q.shape ? clump(m, q.shape, q.x, q.y, r, q.a, q.long) : drip(m, q.x, q.y, r, q.a, q.long, q.n); } s.grow = s.grow.filter(q => q.age < 1);
  const p = s.pool; if (s.yolk) return drip(m, p.x, p.y, 60 * (.6 + .4 * swollen(p.age * 2)), p.a, 1.08, 1); clump(m, p.shape, p.x, p.y, p.r * (.45 + .6 * swollen(p.age)), p.a, 1.2);
}
// mask + what is still in the air -> the liquid you see. Shifted copies of the outline leave a dark edge below and a shine above.
const pots = [0, 1].map(() => typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d'));
function shine(to, mask, s) {
  const [all, lit] = pots, n = mask.canvas.width, h = mask.canvas.height, at = mask.getTransform(), k = at.a, wet = 1 - .92 * s.pool.age ** 2;
  for (const c of [all, lit, to]) { c.setTransform(1, 0, 0, 1, 0, 0); if (c.canvas.width !== n || c.canvas.height !== h) { c.canvas.width = n; c.canvas.height = h; } else c.clearRect(0, 0, n, h); }
  const put = (c, img, x = 0, y = 0, how = 'source-over') => { c.globalCompositeOperation = how; c.drawImage(img, x * k, y * k); }, tint = (c, col) => { c.globalCompositeOperation = 'source-atop'; c.fillStyle = col; c.fillRect(0, 0, n, h); };
  put(all, mask.canvas); all.setTransform(at);
  for (const b of s.bits) b.shape ? clump(all, b.shape, b.x, b.y, b.r * .8, b.a, 1 + b.v0 / 2600 + b.v / 700) : drip(all, b.x, b.y, b.r, b.a, 1.2 + b.v / 260, b.n);
  put(lit, all.canvas, 3.4, 4.2); put(lit, all.canvas, 5.6, 7, 'destination-out'); tint(lit, SHINE);
  const col = s.color || s.hue; if (col) { all.setTransform(1, 0, 0, 1, 0, 0); tint(all, col); }
  put(to, all.canvas); tint(to, DARK); if (col) { tint(to, col); tint(to, 'rgba(0,0,0,.3)'); } put(to, all.canvas, -1.3, -1.9, 'source-atop'); to.globalAlpha = wet; put(to, lit.canvas, 0, 0, 'source-atop'); to.globalAlpha = 1; to.globalCompositeOperation = 'source-over';
}
const SHELL = ['#FF8FB9', '#B49AE8', '#FFF6E0', '#4AA3FF', '#B49AE8', '#FF8FB9']; // painted, like the eggs you collect
const SHELLS = [[31, .7, .2, .5], [28, .2, .8, .3], [21, .5, .5, .9], [13, .9, .1, .2], [17, .1, .6, .7], [12, .6, .9, .4], [15, .3, .3, .1], [22, .8, .7, .6], [12, .4, .2, .8], [14, 0, .5, .3], [18, .7, .9, .1], [12, .2, .4, .6], [16, .9, .6, .9]]; // how big, how bent
function chip(c, q, t, res) { // a piece of eggshell: round outside, broken inside. Flies up, turns and stays where it lands
  const go = 1 - Math.exp(-6 * t), up = 1 + .8 * Math.sin(Math.PI * Math.min(1, t / .55)), [r, u, v, w] = SHELLS[q.i]; c.save(); c.translate(q.x + Math.cos(q.a) * q.d * go, q.y + Math.sin(q.a) * q.d * go); c.rotate(q.turn + q.spin * go); c.scale(up, up);
  stick(c, 'shell' + q.i, -r - 5, -r - 5, r * 2 + 10, r * 2 + 10, res, m => { m.lineCap = m.lineJoin = 'round'; m.strokeStyle = INK;
    paint(m, SHELL[q.i % SHELL.length], `M${-r} ${r * .25}C${-r * .9} ${-r * (.7 + u * .3)} ${r * .7} ${-r * (.8 + v * .3)} ${r} ${r * .1}L${r * .5} ${-r * .12}L${r * (.1 + w * .2)} ${r * .45}L${-r * .25} ${-r * .08}L${-r * .6} ${r * .5}z`, 3.8);
    if (r > 24) for (const [x, y, z] of [[-.38, -.22, .13], [.12, -.38, .1], [.45, -.28, .08]]) paint(m, '#fff', dot(x * r, y * r, z * r), 0); }); c.restore();
}
function yolk(c, s, t, res) { // the middle of the egg, alive: it wobbles like jelly, and what is left of his face slides around on it
  for (const q of s.chips) chip(c, q, s.age, res);
  const p = s.pool, k = .6 + .4 * swollen(s.age / .75), r = 54 * k, sway = Math.sin(t * 1.9), jig = 1 + .035 * Math.sin(t * 3.8) + .12 * Math.exp(-s.age * 2.5) * Math.sin(s.age * 22);
  c.save(); c.lineCap = c.lineJoin = 'round'; c.translate(p.x + sway * 3.5, p.y + Math.cos(t * 1.4) * 2); c.rotate(sway * .05); c.scale(jig, 2 - jig);
  paint(c, '#BC7C00', dot(1.5, 3, r, r * .97), 0); paint(c, '#FFAE00', dot(0, 0, r, r * .96), 0);
  c.save(); c.scale(k, k); c.strokeStyle = c.fillStyle = '#FFF3C4'; c.lineWidth = 7; c.stroke(new Path2D('M-39 -12q5 -19 22 -25')); c.fill(dot(-6, -42, 4)); c.restore();
  c.translate(Math.sin(t * 1.9 - .6) * 8 + 3, Math.cos(t * 1.4 - .5) * 5 + 3); c.rotate(Math.sin(t * 1.9 - .9) * .17); c.scale(k, k); c.strokeStyle = INK; c.lineWidth = 6;
  c.stroke(new Path2D('M-22 -14l12 12m0 -12l-12 12M11 -17l12 12m0 -12l-12 12M-9 17Q3 15.8 16 16.6')); c.restore();
}
function cracks(c, k) { // over him, just before he bursts. k: 0 to 1
  c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3.6; for (const [from, d] of [[.1, 'M-2 -30L-7 -24L0 -20L-4 -12'], [.35, 'M-23 -12L-15 -9L-18 -2L-9 1'], [.55, 'M22 -10L14 -7L17 0L9 4'], [.75, 'M0 -20L7 -17M-15 -9L-11 -15M8 12L5 5L11 1']]) if (k > from) c.stroke(new Path2D(d));
}

/* ---------- burn marks ---------- */
// What a bomb leaves on the paper: soot blown outwards in ragged streaks, a burnt middle with some ash in it. Made once, pixel by pixel.
let burns;
function burn(i, small = false) { // small: the lumps around it, without ash
  if (!burns) {
    let n = 7411; const rand = () => (n = n * 16807 % 2147483647) / 2147483647, grid = Float32Array.from({ length: 4096 }, rand), at = (x, y) => grid[(y & 63) << 6 | x & 63];
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; }, one = v => Math.max(0, Math.min(1, v));
    burns = [360, 150].map(N => Array.from({ length: 6 }, () => {
      const cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d'), im = c.createImageData(N, N), ox = rand() * 60, oy = rand() * 60;
      for (let j = 0, p = 0; j < N; j++) for (let i = 0; i < N; i++, p += 4) {
        const X = i / N * 2 - 1, Y = j / N * 2 - 1, r = Math.hypot(X, Y) || 1e-6; if (r > .99) continue;
        const u = X / r, v = Y / r, ray = noise(u * 5 + ox, v * 5 + oy) * .55 + noise(u * 17 + oy, v * 17 + ox) * .45; // the same all the way out: that makes the streaks
        const grain = noise(X * 34 + ox, Y * 34 + oy) * .6 + noise(X * 75, Y * 75 + ox) * .4, reach = .4 + 1.05 * Math.max(0, ray - .32) ** 1.1, body = .3 + .12 * noise(u * 2.4 + oy, v * 2.4 + oy);
        const soot = r < body ? 1 : one(((1 - (r - body) / Math.max(.05, reach - body)) - grain * .8) * 5), fleck = one((noise(X * 21 + oy, Y * 21) - .84 - r * .06) * 16);
        const ash = N < 200 ? 0 : one((.2 - r + (grain - .5) * .3) * 9) * .5, k = 20 + ash * 120;
        im.data[p] = im.data[p + 1] = im.data[p + 2] = k; im.data[p + 3] = Math.max(soot, fleck) * 255;
      }
      c.putImageData(im, 0, 0); return cv;
    }));
  }
  return burns[+small][i % 6];
}

/* ---------- fire and smoke ---------- */
// Every blast is worked out live, point by point: noise that is carried outwards, folds into itself, glows while it is hot and is then eaten away
// until only wisps are left. A picture of it takes a few milliseconds, so only a piece is done every time the game draws.
const one = v => v < 0 ? 0 : v > 1 ? 1 : v, soft = (a, b, v) => { v = one((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const field = (() => { let n = 90211; return Float32Array.from({ length: 4096 }, () => (n = n * 16807 % 2147483647) / 2147483647); })();
function haze(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v);
  const a = (j & 63) << 6, b = (j + 1 & 63) << 6, l = i & 63, r = i + 1 & 63; return (field[a | l] * (1 - u) + field[a | r] * u) * (1 - v) + (field[b | l] * (1 - u) + field[b | r] * u) * v;
}
const HEAT = [[0, 40, 14, 10], [.25, 120, 26, 8], [.45, 214, 66, 12], [.65, 255, 138, 28], [.82, 255, 208, 92], [1, 255, 248, 214]];
const HOT = new Float32Array(256 * 3); for (let i = 0; i < 256; i++) { const v = i / 255; let k = 1; while (k < HEAT.length - 1 && v > HEAT[k][0]) k++; const a = HEAT[k - 1], b = HEAT[k], f = one((v - a[0]) / (b[0] - a[0])); for (let c = 0; c < 3; c++) HOT[i * 3 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * f; }
const WIDE = 1.2, LAST = 2.6; // how far it reaches, in blast sizes, and how long it takes
let spare = [];
const heaps = () => { const R = Math.random, turn = R() * 7; return Array.from({ length: 11 }, (_, i) => { const a = turn + i * 2.4 + R() * .5, d = i ? .2 + .3 * Math.sqrt(i / 10) + R() * .08 : 0; return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: i ? .2 + R() * .13 : .4, up: .05 + R() * .13, end: LAST * (.62 + R() * .38), cx: 0, cy: 0, k: 0, s: 0 }; }); }; // the billows it is made of
function cloud(size) { // size: points across. Fewer on phones
  const old = spare.pop(); if (old && old.N === size) { old.t = old.row = 0; old.seen = false; old.ox = Math.random() * 60; old.oy = Math.random() * 60; old.heaps = heaps(); old.c.clearRect(0, 0, size, size); return old; }
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const c = cv.getContext('2d');
  return { N: size, heaps: heaps(), cv, c, im: c.createImageData(size, size), H: new Float32Array(size * size), row: 0, t: 0, now: 0, seen: false, ox: Math.random() * 60, oy: Math.random() * 60 };
}
const done = q => { if (spare.length < 4) spare.push(q); };
function roll(q, t, ms) { // works on the picture of the smoke at time t, for at most ms milliseconds: a slow computer gets fewer pictures of smoke, never a slower game
  if (t === q.t && q.seen) return q.cv; q.t = t;
  for (const end = performance.now() + ms; ;) {
    if (!q.row) q.now = t; const to = Math.min(q.N, q.row + 4); strip(q, q.now, q.row, to); q.row = to;
    if (to === q.N) { q.c.putImageData(q.im, 0, 0); q.row = 0; q.seen = true; break; }
    if (q.seen && performance.now() > end) break; // the very first picture has to be there at once, and is small
  }
  return q.cv;
}
function strip(q, t, from, to) {
  const { N, H, ox, oy } = q, d = q.im.data, k = t / LAST, go = 1 - Math.exp(-t * 8), wide = .42 + go * .42 + t * .13, lift = .09 * t ** 1.4;
  for (const b of q.heaps) { const out = go * (1 + t * .16), r = b.r * (.35 + .65 * go) + .075 * t; b.cx = b.x * out; b.cy = b.y * out - b.up * t ** 1.4 + lift; b.k = 1 / (r * r); b.s = 1 - soft(b.end * .45, b.end, t); }
  const eaten = .12 + .98 * k ** 1.5, hot = one(1 - t / .62), z = t * .5, thin = 1 - .55 * k, fold = .13 + .3 * k, C = Math.cos(ox), S = Math.sin(ox); // C, S: every blast lies turned another way.
  // eaten: everything thinner than this is gone
  for (let j = from; j < to; j++) {
    const Y0 = (j / N * 2 - 1) * WIDE + lift;
    for (let i = 0, p = j * N; i < N; i++, p++) {
      const X0 = (i / N * 2 - 1) * WIDE, e = p * 4; let near = false; for (const b of q.heaps) if (((X0 - b.cx) ** 2 + (Y0 - b.cy) ** 2) * b.k < 2.3) { near = true; break; }
      if (!near) { H[p] = 0; d[e + 3] = 0; continue; }
      const u = (X0 * C - Y0 * S) / wide, v = (X0 * S + Y0 * C) / wide, wx = haze(u * 1.7 + ox + z, v * 1.7 + oy) - .5, wy = haze(u * 1.7 + oy, v * 1.7 + ox - z) - .5; // the folding
      const X = X0 + wx * fold, Y = Y0 + wy * fold; let a = (u + wx * .3) * 3.6, b = (v + wy * .3) * 3.6, lump = 0, amp = .5, f = 1;
      for (let o = 0; o < 3; o++) { // every finer layer is turned a bit, or you would see the grid
        const n = haze(a + ox + z * f, b + oy) + haze(a + oy + 31, b + ox - z * f) - 1; lump += amp * Math.sqrt(n * n * 1.8 + .004); amp *= .52; f *= 1.6; const q = a * 1.62 - b * 1.18; b = a * 1.18 + b * 1.62; a = q;
      }
      let left = 1, top = 0; for (const h of q.heaps) { const w = (1 - ((X - h.cx) ** 2 + (Y - h.cy) ** 2) * h.k) * h.s; if (w > 0) { left *= 1 - w * .8; if (w > top) top = w; } }
      const body = 1 - left, thick = body * .5 + top * .42 + lump * .85; H[p] = thick;
      const A = soft(eaten, eaten + .42 + .3 * k, thick) * soft(0, .34, body); if (A <= .004) { d[e + 3] = 0; continue; }
      const back = p - 2 - 2 * N, light = back >= 0 ? one(.42 + (thick - H[back]) * .75) : .42, grey = 26 + light * 104 + k * 52;
      let R = grey * 1.02, G = grey * .97, B = grey * 1.03;
      if (hot > 0) { const h = one(hot * 1.25 - .25 + (thick - .72) * .9 * hot), w = one(h * 2.6 - (1 - hot) * .7), c = (h * 255 | 0) * 3; R += (HOT[c] - R) * w; G += (HOT[c + 1] - G) * w; B += (HOT[c + 2] - B) * w; }
      d[e] = R; d[e + 1] = G; d[e + 2] = B; d[e + 3] = A * 246 * thin;
    }
  }
}
// the light of the flash, and the stain the smoke leaves on the paper
let marks;
function mark(kind) {
  const N = 180, make = paint => { const cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d'), im = c.createImageData(N, N); for (let p = 0; p < N * N; p++) { const X = p % N / N * 2 - 1, Y = Math.floor(p / N) / N * 2 - 1; paint(im.data, p * 4, X, Y, one(1 - Math.hypot(X, Y))); } c.putImageData(im, 0, 0); return cv; };
  marks ||= { glow: make((d, e, X, Y, r) => { d[e] = 255; d[e + 1] = 226; d[e + 2] = 160; d[e + 3] = r ** 1.5 * 255; }), soot: make((d, e, X, Y, r) => { d[e] = 22; d[e + 1] = 18; d[e + 2] = 16; d[e + 3] = r ** 1.1 * (.45 + .4 * haze(X * 5 + 20, Y * 5 + 20)) * (.75 + .5 * (haze(X * 60 + 80, Y * 60 + 80) - .5)) * 215; }) };
  return marks[kind];
}
// Browsers share one pot of graphics memory between all tabs of the game. Three open tabs were enough to make it stutter, so a hidden one gives everything back.
function letGo() { for (const s of stickers.values()) s.width = 0; stickers.clear(); held = 0; for (const c of pots) c.canvas.width = 0; for (const q of spare) q.cv.width = 0; spare = []; }

root.Looks = { arrow, HEART, paint, dot, cracks, yolk, FESTIVE, burn, cloud, roll, cloudDone: done, mark, letGo, WIDE, LAST, pour, stick, ball, INK, YOU, COPY, BLOOD, BODY, HATS, COLORS, PRIZES, look, guy, hat, SEE, splat, bleed, stain, shine };
})(window);
