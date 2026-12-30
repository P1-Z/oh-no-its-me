// How you burst on a holiday. What is wet goes through splat() in looks.js; this file has the dry pieces that fly, and what is left of you: it sways, and still keeps a straight face.
// See one: index.html#try-play-christmas, then die. Pictures of all of them: tools/deaths.mjs. The egg of Easter lives in looks.js (yolk, chip).
(function (root) {
const { INK, paint, dot, stick, HEART, arrow } = root.Looks, TAU = Math.PI * 2, L = 5;
const flat = (c, col, d) => paint(c, col, d, 0), line = (c, col, w, d) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(new Path2D(d)); c.strokeStyle = INK; };
const BACK = { '#E8302A': '#B01F1C', '#FFFFFF': '#CFDBEA', '#2F6FE0': '#1F4DAE', '#FFC90E': '#D79E00', '#F25C8A': '#C23A66', '#62C46A': '#3F9A4A', '#4AA3FF': '#2678CE', '#B49AE8': '#8A6CC9', '#FFC9DC': '#FF9DC0', '#FF9DC0': '#FFC9DC' };

/* ---------- pieces: drawn around 0,0, r is how big ---------- */
const PIECES = {
  square: (c, r, col) => { c.fillStyle = col; c.fillRect(-r, -r, r * 2, r * 2); },
  ribbon: (c, r, col) => { line(c, BACK[col], r * .34, `M${-r} ${r * .12}q${r * .25} ${-r * .8} ${r * .5} 0t${r * .5} 0t${r * .5} 0t${r * .5} 0`); line(c, col, r * .34, `M${-r} 0q${r * .25} ${-r * .8} ${r * .5} 0t${r * .5} 0t${r * .5} 0t${r * .5} 0`); },
  suds: (c, r) => { const at = [[0, 0, .7], [.1, .55, .44], [.9, .48, .3], [2, .6, .38], [2.9, .74, .2], [3.7, .5, .47], [4.7, .66, .27], [5.4, .56, .4], [.55, 1.08, .1], [4.3, 1.04, .13]].map(([a, d, z]) => [Math.cos(a + r * 1.7) * d, Math.sin(a + r * 1.7) * d, z]); for (const [col, y0] of [['#CBD8E3', .16], ['#FFFFFF', 0]]) for (const [x, y, z] of at) flat(c, col, dot(x * r, (y + y0) * r, z * r)); if (r > 13) for (const [x, y, z] of [[-.22, .12, .1], [.3, -.12, .07]]) flat(c, '#DCE5EC', dot(x * r, y * r, z * r)); }, // foam from above
  love: (c, r, col) => { c.scale(r / 32, r / 32); flat(c, col, HEART); },
  dust: (c, r, col) => flat(c, col, dot(0, 0, r)),
  snowball: (c, r) => { flat(c, 'rgba(0,0,0,.22)', dot(r * .16, r * .3, r)); flat(c, '#A9CBE4', dot(0, 0, r)); c.save(); c.clip(dot(0, 0, r)); flat(c, '#FFFFFF', dot(-r * .16, -r * .2, r)); c.restore(); },
  coal: (c, r, col) => { paint(c, col, `M${-r} ${r * .2}L${-r * .5} ${-r * .8}L${r * .5} ${-r * .9}L${r} 0L${r * .4} ${r * .8}L${-r * .5} ${r * .8}z`, 3); line(c, '#6A6A6A', 2, `M${-r * .3} ${-r * .4}L${r * .3} ${-r * .5}`); },
  twig: (c, r, col) => { const d = `M${-r} ${r * .12}Q${-r * .2} ${-r * .12} ${r * .95} 0M${r * .35} ${-r * .02}L${r * .72} ${-r * .38}M${r * .5} 0L${r * .85} ${r * .3}`; line(c, INK, 13, d); line(c, col, 5.4, d); },
  bubble: (c, r) => { flat(c, 'rgba(255,255,255,.35)', dot(0, 0, r)); c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.6, r * .22); c.stroke(dot(0, 0, r * .86)); flat(c, '#fff', dot(-r * .3, -r * .32, r * .2)); },
  pretzel: (c, r) => { const d = `M${-r * .5} ${r * .7}Q${r * .3} ${r * .1} ${r * .62} ${-r * .3}Q${r * .8} ${-r * .85} ${r * .3} ${-r * .8}Q0 ${-r * .7} 0 ${-r * .1}Q0 ${-r * .75} ${-r * .34} ${-r * .8}Q${-r * .85} ${-r * .8} ${-r * .62} ${-r * .25}Q${-r * .3} ${r * .15} ${r * .52} ${r * .7}`; line(c, INK, r * .24 + 7, d); line(c, '#B5652B', r * .24, d); for (const [x, y] of [[-.55, -.5], [.55, -.45], [.1, .32], [-.3, .5]]) flat(c, '#FFF6E0', dot(x * r, y * r, r * .06)); },
  seed: (c, r) => paint(c, '#FFF0C8', `M0 ${-r}C${r * .75} ${-r * .1} ${r * .6} ${r * .8} 0 ${r * .8}C${-r * .6} ${r * .8} ${-r * .75} ${-r * .1} 0 ${-r}z`, 2.6),
  shard: (c, r, col, inner) => { const d = new Path2D(`M${-r} ${r * .25}C${-r * .9} ${-r * .8} ${r * .7} ${-r * .95} ${r} ${r * .1}L${r * .5} ${r * .02}L${r * .2} ${r * .5}L${-r * .25} ${r * .1}L${-r * .6} ${r * .5}z`); flat(c, col, d); c.save(); c.clip(d); line(c, inner, r * .4, `M${-r} ${r * .5}L${-r * .6} ${r * .4}L${-r * .25} ${r * .05}L${r * .2} ${r * .45}L${r * .5} 0L${r} ${r * .1}`); c.restore(); paint(c, '', d, 3.8); },
};
function face(c, t, x = 0, y = 0, wide = 1, alive = false) { // x eyes and a flat mouth, a little late for everything he moves with
  c.save(); c.translate(x + Math.sin(t * 1.9 - .6) * 5, y + Math.cos(t * 1.4 - .5) * 3); c.rotate(Math.sin(t * 1.9 - .9) * .1); c.strokeStyle = INK; c.lineWidth = 6;
  if (alive) for (const [a, b] of [[-17, -8], [17, -11]]) flat(c, INK, dot(a * wide, b, 5.6));
  c.stroke(new Path2D((alive ? '' : `M${-23 * wide} -14l12 12m0 -12l-12 12M${11 * wide} -17l12 12m0 -12l-12 12`) + 'M-9 17Q3 15.8 16 16.6')); c.restore();
}
function shroud(wave) { // a ghost with a tail that ends in a point. wave: where the wave in it is
  const n = 12, left = [], right = []; for (let j = 0; j <= n; j++) { const s = j / n, x = Math.sin(wave - s * 3.6) * 24 * s ** 1.4 - 8 * s, y = -10 + 138 * s, w = 43 * (1 - s ** 1.55); left.push([x - w, y]); right.unshift([x + w, y]); }
  const p = new Path2D(), side = q => { for (let j = 1; j < q.length - 1; j++) p.quadraticCurveTo(...q[j], (q[j][0] + q[j + 1][0]) / 2, (q[j][1] + q[j + 1][1]) / 2); p.lineTo(...q.at(-1)); };
  p.moveTo(...right.at(-1)); p.bezierCurveTo(45, -41, 24, -59, -2, -58); p.bezierCurveTo(-29, -57, -46, -38, ...left[0]); side(left); side(right); p.closePath(); return p;
}
const pop = (t, from = .1) => { const u = t - from; return u <= 0 ? 0 : 1 - Math.exp(-u * 9) * Math.cos(u * 17); }; // jumps up, too big first

/* ---------- the holidays ---------- */
// liquid: [color, small]. pieces: add(how many, shape, size from, to, distance from, to, colors, more). rest: what is left, drawn around 0,0. t: since the burst, T: the clock
const KINDS = {
  paper: { // 4 July: he was made of paper all along
    pieces(add, cols, skin) { add(120, 'square', 7, 13, 50, 520, [...cols, ...cols, skin], { last: [1.1, 2.7], fall: [30, 85], flip: true, sway: 24 }); add(11, 'ribbon', 26, 40, 90, 400, cols, { last: [1, 1.9], fall: [20, 60] }); },
    rest(c, t, T, o) {
      const u = Math.min(1, t / 1.15), flip = u < 1 ? Math.cos((1 - u) * 11) : 1, up = 1 + .7 * Math.sin(Math.PI * u); c.translate(Math.sin(u * 9) * 30 * (1 - u), 0); c.rotate(-.08 + Math.sin(T * 1.9) * .07 + (1 - u) * 2.4); c.scale(up, up * (Math.sign(flip) || 1) * Math.max(.08, Math.abs(flip)));
      const sheet = new Path2D('M-56 -50L-31 -46L-9 -53L14 -48L38 -54L58 -47L53 -22L59 2L52 25L57 49L33 44L12 52L-13 46L-36 53L-57 47L-51 22L-58 -2L-52 -27z');
      c.save(); c.translate(4, 6); flat(c, 'rgba(0,0,0,.3)', sheet); c.restore(); paint(c, o.skin, sheet, L); if (flip > 0) face(c, T, 0, 0); } },
  snow: { // Christmas: a snowsplosion, seen from above like everything else here. A flat burst of powder with one edge around all of it, snowballs, and the head of a snowman. His hat goes up and comes down on it
    pieces(add) { add(110, 'dust', 1.6, 5, 90, 540, ['#FFFFFF', '#FFFFFF', '#DCEBF6'], { last: [.4, 1], high: .4 }); add(15, 'snowball', 7, 18, 130, 400, ['#fff'], { last: [.5, 1], high: 1 }); add(6, 'coal', 6, 10, 90, 260, ['#2B2B2B'], { last: [.5, .8] }); add(2, 'twig', 46, 52, 125, 175, ['#7A4A28'], { last: [.6, .8] }); },
    make(q, R, lean = R() * TAU) { // powder: a lumpy middle, and sprays of all lengths and widths thrown out of it, more to one side
      const dabs = [], dab = (d, a, r) => dabs.push([Math.cos(a) * d, Math.sin(a) * d, r]);
      for (let i = 0; i < 15; i++) dab(R() * 66, R() * TAU, 30 + R() * 26);
      for (let i = 0; i < 16; i++) { // blunt lumps that stick out, and behind each one the crumbs that broke off, smaller and smaller
        const a = i < 9 ? lean + (R() - .5) * 2.6 : R() * TAU, far = 78 + R() ** 1.5 * (i < 9 ? 95 : 45), fat = 14 + R() * 15, bend = (R() - .5) * .3; let d = 40;
        for (; d < far; d += 3) { const k = (d - 40) / (far - 40); dab(d, a + bend * k, fat * (1 - k * .35)); }
        for (let r = fat * (.5 + R() * .25), n = 3 + R() * 5 | 0; n--; r *= .55 + R() * .3) { d += r * 1.5 + 5 + R() * 20; dab(d, a + bend + (R() - .5) * .26, Math.max(1.6, r)); }
      }
      for (let i = 0; i < 90; i++) dab(85 + R() ** 1.6 * 230, i < 55 ? lean + (R() - .5) * 2.8 : R() * TAU, 1 + R() ** 3 * 4); // powder
      q.dabs = dabs; q.dents = Array.from({ length: 12 }, () => { const a = R() * TAU, d = 62 + R() * 30; return [Math.cos(a) * d, Math.sin(a) * d, 3 + R() * 7]; });
    },
    ground(c, q, res) { // painted once, then it only grows: hundreds of dabs a frame are too much for Zen
      const H = 400; if (!q.sheet) { const m = Math.min(2.5, res), cv = q.sheet = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = cv.height = Math.ceil(H * 2 * m); g.setTransform(m, 0, 0, m, H * m, H * m);
        for (const [col, down] of [['#A9CBE4', 5], ['#FFFFFF', 0]]) { g.fillStyle = col; g.beginPath(); for (const [x, y, r] of q.dabs) { const v = Math.min(down, r * .4); g.moveTo(x + r, y + v); g.arc(x, y + v, r, 0, TAU); } g.fill(); }
        g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#DCEBF6'; for (const [x, y, r] of q.dents) { g.beginPath(); g.ellipse(x, y, r, r * .7, 0, 0, TAU); g.fill(); } }
      const h = H * (1 - .85 * Math.exp(-q.t * 13)); c.drawImage(q.sheet, q.x - h, q.y - h, h * 2, h * 2); },
    rest(c, t, T, o) {
      const k = pop(t, .05), land = Math.exp(-Math.max(0, t - .95) * 7) * (t > .95 ? 1 : 0), head = new Path2D('M-4 -50C20 -53 46 -37 51 -9C56 21 36 48 5 51C-25 54 -50 33 -53 4C-55 -25 -33 -48 -4 -50z'); c.translate(Math.sin(T * 1.9) * 3, 0); c.rotate(Math.sin(T * 1.9) * .07); c.scale(k * (1 + land * .13), k * (1 - land * .16));
      flat(c, '#A9CBE4', head); c.save(); c.clip(head); c.translate(-5, -7); flat(c, '#FFFFFF', head); c.restore(); paint(c, '', head, L);
      face(c, T, -2, 5); c.save(); c.translate(Math.sin(T * 1.9 - .6) * 5, Math.cos(T * 1.4 - .5) * 3); paint(c, '#FF8A26', 'M-1 2Q3 -2 6 2L30 10Q32 13 28 13.6L2 13Q-4 8 -1 2z', 4); c.restore();
      if (o.hat) { const u = Math.min(1, t / .95), y = -43 - 330 * 4 * u * (1 - u); c.save(); c.translate((1 - u) * -30, y); c.rotate((1 - u) * 9 + Math.sin(T * 1.9 - .4) * .06); c.scale(1.9, 1.9); o.hat(c); c.restore(); } } },
  beer: { // Oktoberfest: he was the mug all along, and it fell over
    liquid: [['#FFB31A'], ['#FFF6DC', true]],
    pieces(add) { add(22, 'suds', 8, 24, 60, 300, ['#fff'], { last: [.4, .9], high: .4 }); add(34, 'bubble', 3, 10, 40, 360, ['#fff'], { last: [.5, 1.1] }); add(5, 'pretzel', 24, 31, 130, 300, ['#B5652B'], { last: [.6, 1] }); },
    rest(c, t, T) { const k = pop(t), fall = 1 - Math.exp(-Math.max(0, t - .12) * 5) * Math.cos(Math.max(0, t - .12) * 9); if (!k) return; c.rotate(-.95 * fall + Math.sin(T * 1.9) * .07); c.scale(k, k);
      c.save(); c.scale(2.05, 2.05); root.Feast.mug(c, L / 2.05); c.restore(); face(c, T, -2, 17, .8); } },
  cork: { // New Year: he is the cork. Up he goes, and the champagne keeps fizzing
    liquid: [['#FFD95C'], ['#FFF6DC', true]],
    pieces(add) { add(54, 'bubble', 3, 15, 50, 430, ['#fff'], { last: [.5, 1.4], high: .5 }); add(12, 'suds', 8, 22, 60, 260, ['#fff'], { last: [.4, .9], high: .4 }); },
    make(q, R) { q.fizz = Array.from({ length: 22 }, () => ({ a: R() * TAU, d: 40 + R() * 125, r: 4 + R() ** 2 * 11, long: .7 + R() * 1.1, ph: R() * 9 })); },
    ground(c, q, res) { // bubbles that come up in the puddle, swell and pop, every time somewhere else
      for (const b of q.fizz) { const v = q.calm ? .6 : (q.t + b.ph) / b.long, n = Math.floor(v), f = v - n, a = b.a + n * 2.4, far = 40 + (b.d - 40 + n * 47) % 125, r = Math.round(b.r), z = f < .88 ? .25 + .75 * Math.sqrt(f / .88) : 1 + (f - .88) * 4, w = r * 1.35 + 5; if (q.t < .3) break;
        c.save(); c.globalAlpha *= f < .88 ? 1 : (1 - f) / .12; c.translate(q.x + Math.cos(a) * far, q.y + Math.sin(a) * far * .8); c.scale(z, z); stick(c, 'bitbubble' + r + '#fff', -w, -w, w * 2, w * 2, res, s => PIECES.bubble(s, r)); c.restore(); } },
    rest(c, t, T) {
      const u = Math.min(1, t / 1.05), v = Math.min(1, Math.max(0, t - 1.05) / .34), up = 4 * u * (1 - u) + .12 * 4 * v * (1 - v), hit = t > 1.05 ? Math.exp(-(t - 1.05) * 8) : 0, grow = Math.min(1, .35 + t * 6);
      c.save(); c.globalAlpha *= .22; c.translate(3 + 60 * up, 50 + 40 * up); c.scale(1 - up * .4, 1 - up * .4); flat(c, '#000', dot(0, 0, 46, 13)); c.restore();
      c.translate(Math.sin(u * Math.PI) * 40, -130 * up); c.rotate((1 - u) * -13 + .1 + Math.sin(T * 1.9) * .07 * u); const z = grow * (1 + up * 1.05); c.scale(z * (1 + hit * .16), z * (1 - hit * .2));
      const foot = new Path2D('M-34 -14C-31 4 -33 22 -42 44Q-43 53 -33 55Q0 60 34 55Q44 53 42 44C33 22 32 4 35 -14z'), top = new Path2D('M-45 -42L-44 -17Q-43 -9 -35 -9Q0 -4 36 -9Q44 -9 45 -17L46 -42z'), cap = new Path2D('M-47 -42C-47 -57 -26 -60 0 -60C27 -60 48 -56 48 -42C48 -36 -47 -36 -47 -42z');
      for (const [p, specks] of [[foot, [[-24, 4, 2.8], [30, 44, 3.4], [-29, 43, 2.6], [25, 1, 2.2], [4, 50, 2.8]]], [top, [[-32, -21, 3], [-8, -17, 2.4], [15, -25, 3.2], [35, -18, 2.4]]]]) { flat(c, '#DDA76B', p); c.save(); c.clip(p); for (const [x, y, r] of specks) flat(c, '#A66E35', dot(x, y, r, r * .75)); c.restore(); paint(c, '', p, L); }
      paint(c, '#FFC90E', cap, L); line(c, '#FFF0A8', 5, 'M-30 -49Q-22 -52 -10 -52.6');
      face(c, T, -1, 25, .8); } },
  ghost: { // Halloween: pumpkin everywhere, and he leaves it as a ghost
    liquid: [['#FF8A26'], ['#D65A0C', true]],
    pieces(add) { add(30, 'seed', 6, 10, 60, 380, ['#FFF0C8'], { last: [.5, 1.1] }); add(11, 'shard', 14, 34, 80, 300, ['#FF8A26'], { inner: '#FFC98A', last: [.5, .9] }); add(1, 'shard', 40, 40, 110, 130, ['#FF8A26'], { inner: '#FFC98A', last: [.7, .7] }); },
    rest(c, t, T, o) { // up and away, faster and faster, with a tail that ends in a point and is always a little late
      const v = o.calm ? .8 : Math.max(0, t - .25), k = Math.min(1, Math.max(0, t - .2) * 4), up = 90 * (1 - Math.exp(-v * 2.5)) + 75 * v ** 1.6; if (!k || up > 1700) return;
      c.translate(Math.sin(v * 2.1) * 30 * Math.min(1, v), 26 - up); c.rotate(Math.cos(v * 2.1) * .13 * Math.min(1, v)); c.scale(k, .4 + .6 * k); c.globalAlpha *= .94;
      paint(c, '#FFFFFF', shroud(T * 4.2), L); face(c, T, -1, -8); } },
  heart: { // Valentine's Day (p1z's idea): his heart falls out of the sky, lands, and only then the arrow goes through it
    liquid: [['#E8302A'], ['#FF7FB0', true]],
    pieces(add) { add(84, 'love', 9, 19, 90, 560, ['#FFC9DC', '#FF9DC0'], { last: [1.3, 2.8], fall: [50, 120], flip: true, sway: 26, up: 1.25 }); },
    rest(c, t, T) {
      const DOWN = .78, HIT = 1.12, u = Math.min(1, t / DOWN), v = Math.min(1, Math.max(0, t - DOWN) / .2), up = 4 * u * (1 - u) + .07 * 4 * v * (1 - v), thud = t > DOWN ? Math.exp(-(t - DOWN) * 11) : 0, fly = Math.min(1, Math.max(0, t - HIT + .11) / .11), w = Math.max(0, t - HIT), shiver = w ? Math.exp(-w * 7) * Math.sin(w * 46) : 0, push = w ? Math.exp(-w * 9) : 0;
      c.save(); c.globalAlpha *= .22; c.translate(4 + 50 * up, 58 + 30 * up); c.scale(1 - up * .45, 1 - up * .45); flat(c, '#000', dot(0, 0, 50, 13)); c.restore();
      c.translate(push * 16, -200 * up + push * 7); c.rotate((1 - u) * -6.6 - .13 + Math.sin(T * 1.9) * .05 * u + shiver * .07); const z = Math.min(1, .3 + t * 6) * (1 + up * .75); c.scale(z * (1 + thud * .2), z * (1 - thud * .24));
      const shaft = () => { c.translate((fly - 1) * 1100, 0); c.scale(2, 2); arrow(c, 59, 58, L / 2); }, aim = () => { c.translate(0, -18); c.rotate(.42 + shiver * .05); };
      if (fly) { c.save(); aim(); shaft(); c.restore(); }
      c.save(); c.scale(2, 2); flat(c, '#E8302A', HEART); line(c, '#FF8A84', 5, 'M-24 -10Q-24 -18 -19 -21.5'); paint(c, '', HEART, L / 2); c.restore(); face(c, T, 1, 2, .9, !w);
      if (fly) { c.save(); aim(); c.save(); c.beginPath(); c.rect(-1400, -60, 1371.5, 120); c.clip(); shaft(); c.restore(); if (w) line(c, INK, L, 'M-31 -12Q-26 0 -31 12'); c.restore(); }
    } },
  donut: { // Hanukkah: jam and powdered sugar
    liquid: [['#D8232F']],
    pieces(add) { add(110, 'dust', 1.6, 5, 40, 420, ['#FFFFFF'], { last: [.5, 1.3] }); add(13, 'shard', 12, 28, 90, 300, ['#DE9A4E'], { inner: '#F6D9A2', last: [.5, .9] }); },
    rest(c, t, T) { const k = pop(t), j = .03 * Math.sin(T * 3.8); c.rotate(Math.sin(T * 1.9) * .06); c.scale(k * (1 + j) * 1.02, k * (1 - j)); const bun = new Path2D('M-60 8C-60 -30 -33 -47 0 -47C33 -47 60 -30 60 8C60 38 33 50 0 50C-33 50 -60 38 -60 8z'); flat(c, '#DE9A4E', bun); c.save(); c.clip(bun); line(c, '#F6D9A2', 11, 'M-68 24Q0 54 68 24'); c.restore();
      for (const [x, y, r] of [[-38, -14, 3], [-28, -28, 2.6], [-46, 2, 2.4], [36, -18, 3], [28, -31, 2.4], [46, 0, 2.6], [-20, -20, 2.2], [22, -20, 2.4], [2, 0, 2.2]]) flat(c, '#fff', dot(x, y, r)); paint(c, '', bun, L);
      paint(c, '#D8232F', 'M-21 -40C-24 -57 -9 -62 0 -62C11 -62 24 -56 21 -40C23 -29 14 -22 11 -32C7 -39 2 -36 -1 -30C-6 -21 -14 -26 -13 -33C-15 -34 -20 -33 -21 -40z', L); flat(c, '#FF9AA2', dot(-7, -51, 5, 3)); face(c, T, -1, 6); } },
};
function burst(kind, x, y, { cols = [], skin = '#FFC90E', hat = null, few = false, calm = false } = {}) {
  const R = Math.random, parts = [], K = KINDS[kind], pick = ([a, b]) => a + R() * (b - a), lean = R() * TAU;
  K.pieces((n, shape, r0, r1, d0, d1, col, { last = [.5, 1], fall = [0, 0], sway = 0, flip = false, high = .7, inner, up = 0 } = {}) => { // up: thrown into the air, this far to both sides of straight up
    for (let i = few ? Math.ceil(n * .6) : n; i--;) { const a = up ? -Math.PI / 2 + (R() + R() - 1) * up : R() * TAU, one = 1 + .28 * Math.cos(a - lean); parts.push({ shape, inner, col: col[i % col.length], r: r0 + (r1 - r0) * R() ** 1.6, a, d: (d0 + (d1 - d0) * R() ** .8) * one, last: pick(last), fall: pick(fall), sway: sway * (.4 + R()), w: 2 + R() * 3, ph: R() * 7, turn: R() * TAU, spin: (R() - .5) * (shape === 'suds' ? 1 : 9), flip: flip ? 5 + R() * 9 : 0, high }); }
  }, cols, skin);
  const q = { kind, x, y, t: calm ? 9 : 0, parts, skin, hat, calm }; K.make?.(q, R); return q;
}
function piece(c, q, p, res, z = 1) { // where it is depends only on the time
  const u = Math.min(q.t, p.last), go = (1 - Math.exp(-5 * u)) / (1 - Math.exp(-5 * p.last)), up = 1 + p.high * Math.sin(Math.PI * u / p.last), f = p.flip ? Math.cos(p.flip * (p.last - u)) : 1, r = Math.max(2, Math.round(p.r)), col = f < 0 ? BACK[p.col] || p.col : p.col, h = r * 1.35 + 5;
  c.save(); c.translate(q.x + Math.cos(p.a) * p.d * go + Math.sin(u * p.w + p.ph) * p.sway * Math.min(1, u), q.y + Math.sin(p.a) * p.d * go + p.fall * u); c.rotate(p.shape === 'suds' ? 0 : p.turn + p.spin * u); c.scale(up * z, up * z * Math.max(.1, Math.abs(f)));
  stick(c, 'bit' + p.shape + r + col, -h, -h, h * 2, h * 2, res, s => { s.lineCap = s.lineJoin = 'round'; s.strokeStyle = INK; PIECES[p.shape](s, r, col, p.inner); }); c.restore();
}
function draw(c, q, T, res) {
  KINDS[q.kind].ground?.(c, q, res); for (const p of q.parts) piece(c, q, p, res);
  c.save(); c.translate(q.x, q.y); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; KINDS[q.kind].rest(c, q.t, T, q); c.restore();
}
/* ---------- the copies: a small version of your own, thrown the way you hit them ---------- */
// hue: what they bleed (looks.js, splat). Without it they are not wet at all. pieces: like above; gone: when a bubble pops or foam melts, everything else stays lying there. fizz: bubbles that come up in the puddle, fewer and fewer.
// 'paper' is only squares of paper, those are the ones of the rockets (toss in index.html)
const SMALL = {
  paper: {},
  donut: { hue: '#D8232F', pieces(add) { add(46, 'dust', 1.6, 4.6, 20, 260, ['#FFFFFF'], { last: [.4, 1] }); add(6, 'dust', 4, 8, 60, 230, ['#E2A55C'], { last: [.4, .8] }); } },
  snow: { pieces(add) { add(34, 'dust', 1.6, 4.4, 70, 300, ['#FFFFFF', '#E4F0F9'], { last: [.35, .8], high: .4 }); add(6, 'snowball', 6, 13, 90, 270, ['#fff'], { last: [.4, .8], high: 1 }); } },
  cork: { hue: '#F7CB4A', fizz: 20, pieces(add) { add(11, 'bubble', 3, 9, 30, 230, ['#fff'], { last: [.3, .7], high: .5, gone: [.8, 2.2] }); add(5, 'suds', 7, 14, 10, 100, ['#fff'], { last: [.3, .5], high: .4, gone: [.7, 1.7] }); } },
  beer: { hue: '#FFB31A', fizz: 7, pieces(add) { add(12, 'suds', 7, 18, 10, 190, ['#fff'], { last: [.3, .6], high: .4, gone: [1.1, 3] }); add(8, 'bubble', 3, 7, 40, 220, ['#fff'], { last: [.3, .7], gone: [.7, 1.8] }); } },
  ghost: { hue: '#86DB3E', soul: true },
  heart: { hue: '#E8302A' },
  egg: { hue: '#FFEFCF', yolk: true, pieces(add) { add(8, 'shell', 10, 20, 60, 230, ['#BFE3F2', '#F7B9D3', '#CDBBF0'], { last: [.4, .7], high: .6 }); } },
};
PIECES.shell = (c, r, col) => { flat(c, col, `M${-r} ${r * .3}C${-r * .9} ${-r * .8} ${r * .7} ${-r * .95} ${r} ${r * .1}L${r * .5} 0L${r * .15} ${r * .45}L${-r * .25} ${r * .05}L${-r * .6} ${r * .5}z`); };
const DRIFTS = []; // a few shapes of thrown snow, all pointing to the right
function drift(i) { if (DRIFTS[i]) return DRIFTS[i]; let n = 911 + i * 7717; const q = DRIFTS[i] = {}; KINDS.snow.make(q, () => (n = n * 16807 % 2147483647) / 2147483647, 0); return q; }
function puff(kind, x, y, dx, dy, { few = false, calm = false } = {}) {
  const R = Math.random, K = SMALL[kind], way = Math.atan2(dy, dx), parts = [], fizz = [], pick = ([a, b]) => a + R() * (b - a), aim = wide => way + (R() + R() - 1) * wide;
  K.pieces?.((n, shape, r0, r1, d0, d1, col, { last, high = .7, gone } = {}) => {
    for (let i = few ? Math.ceil(n * .6) : n; i--;) parts.push({ shape, col: col[i % col.length], r: r0 + (r1 - r0) * R() ** 1.6, a: R() < .2 ? R() * TAU : aim(1.05), d: d0 + (d1 - d0) * R() ** 1.2, last: pick(last), fall: 0, sway: 0, w: 1, ph: 0, turn: R() * TAU, spin: (R() - .5) * (shape === 'suds' ? 1 : 9), high, gone: gone ? pick(gone) : 0 }); });
  for (let i = few ? K.fizz * .6 : K.fizz; i-- > 0;) { const a = aim(.7), d = R() * 150; fizz.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, r: 3 + Math.round(R() ** 1.6 * 8), at: .2 + R() ** 1.8 * 2.6, long: .35 + R() * .45 }); }
  return { kind, x, y, way, parts, fizz, calm, t: calm ? 9 : 0, n: Math.floor(R() * 4), turn: R() < .5 ? -1 : 1, ph: R() * 9, done: calm ? 0 : K.soul ? 5 : Math.max(.9, ...parts.map(p => (p.gone || p.last) + .4), ...fizz.map(b => b.at + b.long)) };
}
// the snow is a little blue: the white walks on it have to stay readable
function lying(c, q, res, see, landed) { // what stays on the paper. As pale as everything else there as soon as it lies still
  const pale = last => landed ? 1 : 1 - (1 - see) * Math.min(1, Math.max(0, (q.t - last) / .4));
  if (q.kind === 'snow') { const w = drift(q.n), H = 215, k = 1 - .85 * Math.exp(-q.t * 13); c.globalAlpha = landed ? 1 : 1 - Math.sqrt(1 - pale(.3)); // two layers over each other: together as pale as one
   
    for (const [col, down] of [['#B4CCE0', 4.5], ['#E4EEF6', 0]]) { c.save(); c.translate(q.x, q.y + down); c.rotate(q.way); c.scale(k, k * q.turn); stick(c, 'drift' + q.n + col, -H, -H, H * 2, H * 2, res, s => { s.scale(.62, .62); s.fillStyle = col; s.beginPath(); for (const [x, y, r] of w.dabs) { s.moveTo(x + r, y); s.arc(x, y, r, 0, TAU); } s.fill(); if (!down) { s.fillStyle = '#D2E2EE'; for (const [x, y, r] of w.dents) { s.beginPath(); s.ellipse(x, y, r, r * .7, 0, 0, TAU); s.fill(); } } }); c.restore(); } }
  if (SMALL[q.kind].yolk) { const k = pop(q.t, .02); c.globalAlpha = pale(.5); c.save(); c.translate(q.x + Math.cos(q.way) * 26, q.y + Math.sin(q.way) * 26 + 8); c.scale(k, k); stick(c, 'yolklet', -36, -36, 72, 72, res, s => { flat(s, '#D98F00', dot(1, 2.4, 29, 28)); flat(s, '#FFAE00', dot(0, 0, 28, 27)); line(s, '#FFF3C4', 4.6, 'M-18 -6q2.4 -9 10.4 -12'); }); c.restore(); }
  for (const p of q.parts) if (!p.gone) { c.globalAlpha = pale(p.last); piece(c, q, p, res); }
  c.globalAlpha = 1;
}
function small(c, q, T, res, see) {
  lying(c, q, res, see);
  for (const p of q.parts) if (p.gone) { const v = (q.t - p.gone) / (p.shape === 'suds' ? .5 : .13); if (v < 1) { c.globalAlpha = v > 0 ? 1 - v : 1; piece(c, q, p, res, v > 0 ? 1 + v * (p.shape === 'suds' ? -.5 : .5) : 1); } }
  for (const b of q.fizz) { const f = (q.t - b.at) / b.long; if (f <= 0 || f >= 1) continue; const z = f < .85 ? .25 + .75 * Math.sqrt(f / .85) : 1 + (f - .85) * 3, w = b.r * 1.35 + 5; c.globalAlpha = f < .85 ? 1 : (1 - f) / .15; c.save(); c.translate(q.x + b.x, q.y + b.y); c.scale(z, z); stick(c, 'bitbubble' + b.r + '#fff', -w, -w, w * 2, w * 2, res, s => PIECES.bubble(s, b.r)); c.restore(); }
  if (SMALL[q.kind].soul && !q.calm) { // the ghost of a copy: you look right through it, and it leaves over the top of the screen
    const v = Math.max(0, q.t - .3), up = 60 * (1 - Math.exp(-v * 2.5)) + 130 * v ** 1.75, k = Math.min(1, v * 4), F = 14, f = Math.floor((T + q.ph) * 11) % F; if (k && up < 1800) {
      c.save(); c.translate(q.x + Math.sin(v * 2.3 + q.ph) * 34 * Math.min(1, v), q.y + 10 - up); c.rotate(Math.cos(v * 2.3 + q.ph) * .15 * Math.min(1, v)); c.scale(k * .74, (.4 + .6 * k) * .74); c.globalAlpha = .36;
      stick(c, 'soul' + f, -62, -70, 124, 210, res, s => { s.lineCap = s.lineJoin = 'round'; s.strokeStyle = INK; paint(s, '#FFFFFF', shroud(-f / F * TAU), L); s.lineWidth = 6; s.stroke(new Path2D('M-24 -22l12 12m0 -12l-12 12M10 -25l12 12m0 -12l-12 12M-10 9Q2 7.8 15 8.6')); }); c.restore(); } }
  c.globalAlpha = 1;
}
const land = (c, q, res) => { q.t = 9; lying(c, q, res, 1, true); };
root.Deaths = { KINDS, SMALL, burst, draw, puff, small, land };
})(window);
