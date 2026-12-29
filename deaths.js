// How you burst on a holiday. What is wet goes through splat() in looks.js; this file has the dry pieces that fly, and what is left of you: it sways, and still keeps a straight face.
// See one: index.html#try-play-christmas, then die. Pictures of all of them: tools/deaths.mjs. The egg of Easter lives in looks.js (yolk, chip).
(function (root) {
const { INK, paint, dot, stick } = root.Looks, TAU = Math.PI * 2, L = 5;
const flat = (c, col, d) => paint(c, col, d, 0), line = (c, col, w, d) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(new Path2D(d)); c.strokeStyle = INK; };
const BACK = { '#E8302A': '#B01F1C', '#FFFFFF': '#CFDBEA', '#2F6FE0': '#1F4DAE', '#FFC90E': '#D79E00', '#F25C8A': '#C23A66', '#62C46A': '#3F9A4A', '#4AA3FF': '#2678CE', '#B49AE8': '#8A6CC9' };

/* ---------- pieces: drawn around 0,0, r is how big ---------- */
const PIECES = {
  square: (c, r, col) => { c.fillStyle = col; c.fillRect(-r, -r, r * 2, r * 2); },
  ribbon: (c, r, col) => { line(c, BACK[col], r * .34, `M${-r} ${r * .12}q${r * .25} ${-r * .8} ${r * .5} 0t${r * .5} 0t${r * .5} 0t${r * .5} 0`); line(c, col, r * .34, `M${-r} 0q${r * .25} ${-r * .8} ${r * .5} 0t${r * .5} 0t${r * .5} 0t${r * .5} 0`); },
  suds: (c, r) => { const at = [[0, 0, .7], [.1, .55, .44], [.9, .48, .3], [2, .6, .38], [2.9, .74, .2], [3.7, .5, .47], [4.7, .66, .27], [5.4, .56, .4], [.55, 1.08, .1], [4.3, 1.04, .13]].map(([a, d, z]) => [Math.cos(a + r * 1.7) * d, Math.sin(a + r * 1.7) * d, z]); for (const [col, y0] of [['#CBD8E3', .16], ['#FFFFFF', 0]]) for (const [x, y, z] of at) flat(c, col, dot(x * r, (y + y0) * r, z * r)); if (r > 13) for (const [x, y, z] of [[-.22, .12, .1], [.3, -.12, .07]]) flat(c, '#DCE5EC', dot(x * r, y * r, z * r)); }, // foam from above
  dust: (c, r, col) => flat(c, col, dot(0, 0, r)),
  snowball: (c, r) => { flat(c, 'rgba(0,0,0,.22)', dot(r * .16, r * .3, r)); flat(c, '#A9CBE4', dot(0, 0, r)); c.save(); c.clip(dot(0, 0, r)); flat(c, '#FFFFFF', dot(-r * .16, -r * .2, r)); c.restore(); },
  coal: (c, r, col) => { paint(c, col, `M${-r} ${r * .2}L${-r * .5} ${-r * .8}L${r * .5} ${-r * .9}L${r} 0L${r * .4} ${r * .8}L${-r * .5} ${r * .8}z`, 3); line(c, '#6A6A6A', 2, `M${-r * .3} ${-r * .4}L${r * .3} ${-r * .5}`); },
  twig: (c, r, col) => { const d = `M${-r} ${r * .12}Q${-r * .2} ${-r * .12} ${r * .95} 0M${r * .35} ${-r * .02}L${r * .72} ${-r * .38}M${r * .5} 0L${r * .85} ${r * .3}`; line(c, INK, 13, d); line(c, col, 5.4, d); },
  bubble: (c, r) => { flat(c, 'rgba(255,255,255,.35)', dot(0, 0, r)); c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.6, r * .22); c.stroke(dot(0, 0, r * .86)); flat(c, '#fff', dot(-r * .3, -r * .32, r * .2)); },
  star: (c, r, col) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, d = i % 2 ? r * .5 : r; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 3.4; c.stroke(); },
  coin: (c, r) => { paint(c, '#FFC90E', dot(0, 0, r), 3.6); line(c, '#D79E00', 3, dot(0, 0, r * .56)); }, // chocolate money
  soul: (c, r) => { paint(c, '#FFFFFF', `M${-r * .8} ${r * .1}C${-r * .8} ${-r * 1.3} ${r * .8} ${-r * 1.3} ${r * .8} ${r * .1}Q${r * .7} ${r * .8} ${-r * .15} ${r * 1.25}Q${-r * .75} ${r * .8} ${-r * .8} ${r * .1}z`, 4); for (const x of [-.28, .28]) line(c, INK, 3, `M${(x - .13) * r} ${-r * .4}l${r * .26} ${r * .26}m0 ${-r * .26}l${-r * .26} ${r * .26}`); line(c, INK, 3.2, `M${-r * .22} ${r * .22}L${r * .24} ${r * .2}`); }, // what leaves a copy at Halloween
  chick: (c, r) => { for (const s of [-1, 1]) line(c, '#E8862A', 4, `M${s * r * .3} ${r * .7}L${s * r * .34} ${r * 1.12}L${s * r * .62} ${r * 1.14}`); paint(c, '#FFE36B', dot(0, 0, r, r * .92), 4); paint(c, '#FFD23B', `M${-r * .95} ${-r * .1}Q${-r * 1.5} ${-r * .3} ${-r * 1.35} ${r * .3}Q${-r * 1.1} ${r * .5} ${-r * .8} ${r * .35}z`, 3.4); for (const x of [-.12, .5]) flat(c, INK, dot(x * r, -r * .22, r * .11)); paint(c, '#FF8A26', `M${r * .08} 0L${r * .42} ${-r * .02}L${r * .26} ${r * .26}z`, 3); line(c, INK, 3.4, `M0 ${-r * .9}Q${r * .02} ${-r * 1.25} ${r * .22} ${-r * 1.22}`); }, // out of a copy at Easter
  pretzel: (c, r) => { const d = `M${-r * .5} ${r * .7}Q${r * .3} ${r * .1} ${r * .62} ${-r * .3}Q${r * .8} ${-r * .85} ${r * .3} ${-r * .8}Q0 ${-r * .7} 0 ${-r * .1}Q0 ${-r * .75} ${-r * .34} ${-r * .8}Q${-r * .85} ${-r * .8} ${-r * .62} ${-r * .25}Q${-r * .3} ${r * .15} ${r * .52} ${r * .7}`; line(c, INK, r * .24 + 7, d); line(c, '#B5652B', r * .24, d); for (const [x, y] of [[-.55, -.5], [.55, -.45], [.1, .32], [-.3, .5]]) flat(c, '#FFF6E0', dot(x * r, y * r, r * .06)); },
  seed: (c, r) => paint(c, '#FFF0C8', `M0 ${-r}C${r * .75} ${-r * .1} ${r * .6} ${r * .8} 0 ${r * .8}C${-r * .6} ${r * .8} ${-r * .75} ${-r * .1} 0 ${-r}z`, 2.6),
  shard: (c, r, col, inner) => { const d = new Path2D(`M${-r} ${r * .25}C${-r * .9} ${-r * .8} ${r * .7} ${-r * .95} ${r} ${r * .1}L${r * .5} ${r * .02}L${r * .2} ${r * .5}L${-r * .25} ${r * .1}L${-r * .6} ${r * .5}z`); flat(c, col, d); c.save(); c.clip(d); line(c, inner, r * .4, `M${-r} ${r * .5}L${-r * .6} ${r * .4}L${-r * .25} ${r * .05}L${r * .2} ${r * .45}L${r * .5} 0L${r} ${r * .1}`); c.restore(); paint(c, '', d, 3.8); },
};
function face(c, t, x = 0, y = 0, wide = 1) { // x eyes and a flat mouth, a little late for everything he moves with
  c.save(); c.translate(x + Math.sin(t * 1.9 - .6) * 5, y + Math.cos(t * 1.4 - .5) * 3); c.rotate(Math.sin(t * 1.9 - .9) * .1); c.strokeStyle = INK; c.lineWidth = 6;
  c.stroke(new Path2D(`M${-23 * wide} -14l12 12m0 -12l-12 12M${11 * wide} -17l12 12m0 -12l-12 12M-9 17Q3 15.8 16 16.6`)); c.restore();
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
    make(q, R) { // powder: a lumpy middle, and sprays of all lengths and widths thrown out of it, more to one side
      const dabs = [], dab = (d, a, r) => dabs.push([Math.cos(a) * d, Math.sin(a) * d, r]), lean = R() * TAU;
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
      const n = 12, left = [], right = []; for (let j = 0; j <= n; j++) { const s = j / n, x = Math.sin(T * 4.2 - s * 3.6) * 24 * s ** 1.4 - 8 * s, y = -10 + 138 * s, w = 43 * (1 - s ** 1.55); left.push([x - w, y]); right.unshift([x + w, y]); }
      const p = new Path2D(), side = q => { for (let j = 1; j < q.length - 1; j++) p.quadraticCurveTo(...q[j], (q[j][0] + q[j + 1][0]) / 2, (q[j][1] + q[j + 1][1]) / 2); p.lineTo(...q.at(-1)); };
      p.moveTo(...right.at(-1)); p.bezierCurveTo(45, -41, 24, -59, -2, -58); p.bezierCurveTo(-29, -57, -46, -38, ...left[0]); side(left); side(right); p.closePath(); paint(c, '#FFFFFF', p, L); face(c, T, -1, -8); } },
  donut: { // Hanukkah: jam and powdered sugar
    liquid: [['#D8232F']],
    pieces(add) { add(110, 'dust', 1.6, 5, 40, 420, ['#FFFFFF'], { last: [.5, 1.3] }); add(13, 'shard', 12, 28, 90, 300, ['#DE9A4E'], { inner: '#F6D9A2', last: [.5, .9] }); },
    rest(c, t, T) { const k = pop(t), j = .03 * Math.sin(T * 3.8); c.rotate(Math.sin(T * 1.9) * .06); c.scale(k * (1 + j) * 1.02, k * (1 - j)); const bun = new Path2D('M-60 8C-60 -30 -33 -47 0 -47C33 -47 60 -30 60 8C60 38 33 50 0 50C-33 50 -60 38 -60 8z'); flat(c, '#DE9A4E', bun); c.save(); c.clip(bun); line(c, '#F6D9A2', 11, 'M-68 24Q0 54 68 24'); c.restore();
      for (const [x, y, r] of [[-38, -14, 3], [-28, -28, 2.6], [-46, 2, 2.4], [36, -18, 3], [28, -31, 2.4], [46, 0, 2.6], [-20, -20, 2.2], [22, -20, 2.4], [2, 0, 2.2]]) flat(c, '#fff', dot(x, y, r)); paint(c, '', bun, L);
      paint(c, '#D8232F', 'M-21 -40C-24 -57 -9 -62 0 -62C11 -62 24 -56 21 -40C23 -29 14 -22 11 -32C7 -39 2 -36 -1 -30C-6 -21 -14 -26 -13 -33C-15 -34 -20 -33 -21 -40z', L); flat(c, '#FF9AA2', dot(-7, -51, 5, 3)); face(c, T, -1, 6); } },
};
const STILL = ['suds', 'soul', 'chick']; // these do not turn over
const adder = (parts, few, angle) => (n, shape, r0, r1, d0, d1, col, { last = [.5, 1], fall = [0, 0], sway = 0, flip = false, high = .7, inner, up = 0 } = {}) => { const R = Math.random, pick = ([a, b]) => a + R() * (b - a);
  for (let i = few ? Math.ceil(n * .6) : n; i--;) { const [a, one] = angle(); parts.push({ shape, inner, up, col: col[i % col.length], r: r0 + (r1 - r0) * R() ** 1.6, a, d: (d0 + (d1 - d0) * R() ** .8) * one, last: pick(last), fall: pick(fall), sway: sway * (.4 + R()), w: 2 + R() * 3, ph: R() * 7, turn: R() * TAU, spin: (R() - .5) * (shape === 'suds' ? 1 : 9), flip: flip ? 5 + R() * 9 : 0, high }); } };
function puff(pop, x, y, dx, dy, few) { // what flies out of a smashed copy, mostly the way you dashed
  const parts = [], dir = Math.atan2(dy, dx); pop(adder(parts, few, () => { const a = (Math.random() + Math.random() - 1); return [dir + a * 1.9, 1.25 - Math.abs(a) * .6]; })); return { x, y, t: 0, parts };
}
function puffs(c, all, res) { for (const q of all) for (const p of q.parts) { const a = 1 - (q.t - p.last * .8) / (p.last * .35 + .1); if (a <= 0) continue; c.save(); c.globalAlpha *= Math.min(1, a); piece(c, q, p, res); c.restore(); } }
function burst(kind, x, y, { cols = [], skin = '#FFC90E', hat = null, few = false, calm = false } = {}) {
  const R = Math.random, parts = [], K = KINDS[kind], lean = R() * TAU;
  K.pieces(adder(parts, few, () => { const a = R() * TAU; return [a, 1 + .28 * Math.cos(a - lean)]; }), cols, skin);
  const q = { kind, x, y, t: calm ? 9 : 0, parts, skin, hat, calm }; K.make?.(q, R); return q;
}
function piece(c, q, p, res) { // where it is depends only on the time
  const u = Math.min(q.t, p.last), go = (1 - Math.exp(-5 * u)) / (1 - Math.exp(-5 * p.last)), up = 1 + p.high * Math.sin(Math.PI * u / p.last), f = p.flip ? Math.cos(p.flip * (p.last - u)) : 1, r = Math.max(2, Math.round(p.r)), col = f < 0 ? BACK[p.col] || p.col : p.col, h = r * 1.35 + 5;
  c.save(); c.translate(q.x + Math.cos(p.a) * p.d * go + Math.sin(u * p.w + p.ph) * p.sway * Math.min(1, u), q.y + Math.sin(p.a) * p.d * go + p.fall * u - p.up * go); c.rotate(p.shape === 'soul' ? Math.sin(u * 6) * .16 : STILL.includes(p.shape) ? 0 : p.turn + p.spin * u); c.scale(up, up * Math.max(.1, Math.abs(f)));
  stick(c, 'bit' + p.shape + r + col, -h, -h, h * 2, h * 2, res, s => { s.lineCap = s.lineJoin = 'round'; s.strokeStyle = INK; PIECES[p.shape](s, r, col, p.inner); }); c.restore();
}
function draw(c, q, T, res) {
  KINDS[q.kind].ground?.(c, q, res); for (const p of q.parts) piece(c, q, p, res);
  c.save(); c.translate(q.x, q.y); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; KINDS[q.kind].rest(c, q.t, T, q); c.restore();
}
root.Deaths = { KINDS, burst, draw, puff, puffs };
})(window);
