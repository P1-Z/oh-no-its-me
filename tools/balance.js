// node tools/balance.js            : every skill level at once, each in its own process, plus the rule checks
// node tools/balance.js decent 200 : one skill level, 200 runs
const { C, rng, newRun, step, copyAt, makeBot, tidy, note, replay } = require('../core.js');
const assert = require('assert');
if (process.env.REFILL) C.DASH_REFILL = +process.env.REFILL; // try another wait for the dash
const kinds = {
  'first-timer': { react: 0.34, look: 0.3, miss: 0.3, runs: 200 },
  'casual':      { react: 0.24, look: 0.42, miss: 0.15, runs: 200 },
  'decent':      { react: 0.16, look: 0.54, miss: 0.06, runs: 120 },
  'superhuman':  { react: 0.05, look: 0.6, miss: 0, runs: 12 },
};
const MAX = 180; // seconds of play before a run is called endless

function measure(name, N) {
  const k = kinds[name], sc = [], tm = []; let late = 0, endless = 0, early = 0;
  for (let i = 0; i < N; i++) {
    const r = rng(i * 77 + 5), s = newRun(i + 1), bot = makeBot({ ...k, rand: r });
    while (!s.dead && s.t < MAX) {
      step(s, bot(s));
      assert(Number.isFinite(s.p.x + s.p.y) && s.p.x >= C.WALL && s.p.x <= C.SIZE - C.WALL);
      assert(s.copies.length === s.made - s.pops);
    }
    late += s.events.filter(e => e.type === 'late').length;
    if (!s.dead) endless++;
    if (s.score <= 2) early++;
    sc.push(s.score); tm.push(s.t);
  }
  sc.sort((a, b) => a - b); tm.sort((a, b) => a - b);
  const q = (a, f) => a[Math.floor(f * (a.length - 1))];
  console.log(name.padEnd(12), `${N} runs | score 10/50/90/max`, q(sc, .1), q(sc, .5), q(sc, .9), q(sc, 1), '| seconds 50/90', q(tm, .5).toFixed(0), q(tm, .9).toFixed(0), '| dead by 2:', early, '| late/run', (late / N).toFixed(2), '| endless:', endless);
}

function rules() {
  // same seed and same moves give the same run; the level does not depend on how you play
  const play = (seed, r) => { const s = newRun(seed), b = makeBot({ rand: rng(r) }), st = []; let n = -1; while (!s.dead && s.t < 15) { step(s, b(s)); if (s.made !== n) { n = s.made; st.push(s.star.x.toFixed(3) + ',' + s.star.y.toFixed(3)); } } return { s, st }; };
  const a = play(9, 1), b = play(9, 1), c = play(9, 2);
  assert.deepStrictEqual([a.s.score, a.s.t, a.st], [b.s.score, b.s.t, b.st]);
  const m = Math.min(a.st.length, c.st.length); assert(m > 5); assert.deepStrictEqual(a.st.slice(0, m), c.st.slice(0, m));
  // a copy starts where you started, is harmless at first, and ends where you picked up the star
  const s = newRun(3), bot = makeBot({ rand: rng(4) }); while (s.made < 1) step(s, bot(s));
  const k = s.copies[0], o = copyAt(k, k.born); assert(o.x === 500 && o.y === 560 && !o.solid);
  const walk = k.len / (60 * C.COPY_RATE), e = copyAt(k, k.born + C.GHOST + walk + C.HOLD / 2);
  assert(e.solid && Math.hypot(e.x - s.p.x, e.y - s.p.y) < 12);
  // standing still past the star's time gives a copy and no point
  const w = newRun(5), wb = makeBot({ rand: rng(6) }); while (w.made < 1) step(w, wb(w));
  const before = w.score; while (w.made < 2 && !w.dead) step(w, { x: 0, y: 0 });
  assert(w.dead || (w.score === before && w.events.some(e => e.type === 'late')));
  // a copy dashes exactly where you dashed, on the way there and on the way back
  { const s = newRun(11), at = [], seen = [[], []], o = {}; for (let i = 0; i < 40; i++) step(s, { x: 1, y: 0 });
    for (let i = 0; i < 4000 && s.made < 1; i++) { const dx = s.star.x - s.p.x, dy = s.star.y - s.p.y, l = Math.hypot(dx, dy); step(s, { x: dx / l, y: dy / l, dash: i === 5 }); if (s.p.dash > 0) at.push([s.p.x, s.p.y]); }
    const k = s.copies[0], walk = k.len / (60 * C.COPY_RATE);
    for (let t = 0; t < 2 * walk + C.HOLD; t += 1 / 240) { copyAt(k, k.born + C.GHOST + t, o); if (o.dash) seen[t < walk ? 0 : 1].push([o.x, o.y]); }
    const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), last = a => a[a.length - 1];
    assert(far(at[0], last(at)) > 200);
    const gap = [far(seen[0][0], at[0]), far(last(seen[0]), last(at)), far(seen[1][0], last(at)), far(last(seen[1]), at[0])];
    console.log('copy dash vs your dash, worst distance apart:', Math.max(...gap).toFixed(0), 'of', far(at[0], last(at)).toFixed(0), 'long'); assert(Math.max(...gap) < 40); }
  // the dash comes back after a while, not before, and stars have nothing to do with it
  { const s = newRun(7), wait = Math.round(C.DASH_REFILL / C.STEP); step(s, { x: 1, y: 0, dash: true }); assert(s.charge === 0 && s.p.dash > 0);
    for (let i = 0; i < wait - 5; i++) step(s, { x: 0, y: 0, dash: true }); assert(s.charge < 1 && s.events.filter(e => e.type === 'dash').length === 1);
    for (let i = 0; i < 10; i++) step(s, { x: 0, y: 0 }); assert(s.charge === 1); }
  // one kill gives half of it back, two give all of it
  for (const n of [1, 2]) { const s = newRun(9); for (let k = 0; k < n; k++) s.copies.push({ n: 1, path: [610 + k * 60, 560, 0, 610 + k * 60, 560, 0], len: 1, born: -5, walked: 0, nearT: -9 });
    for (let i = 0; i < 25; i++) step(s, { x: 1, y: 0, dash: i === 0 }); assert(s.pops === n && (n === 2 ? s.charge === 1 : s.charge > .5 && s.charge < .6)); }
  // one dash goes through a whole row, and the copy waiting where you land is smashed too
  { const s = newRun(9), row = [110, 200, 330, 400]; for (const d of row) s.copies.push({ n: 1, path: [500 + d, 560, 0, 500 + d, 560, 0], len: 1, born: -5, walked: 0, nearT: -9 });
    for (let i = 0; i < 90; i++) step(s, { x: 1, y: 0, dash: i === 0 }); assert(!s.dead && s.pops === row.length); }
  // a run played back from its log is the same run
  for (let k = 0; k < 12; k++) { const s = newRun(k + 40), b = makeBot({ react: .2, look: .4, miss: .1, rand: rng(k) }), log = []; while (!s.dead && s.t < 90) { const i = tidy(b(s)); note(log, i); step(s, i); }
    const q = replay(k + 40, Uint8Array.from(log), 1e6); assert.deepStrictEqual([q.score, q.t, q.p.x, q.p.y, !!q.dead], [s.score, s.t, s.p.x, s.p.y, !!s.dead]); }
  assert(replay(1, [250, 100, 1], 1e6) === null && replay(1, [100, 100, 127], 50) === null && replay(1, [100, 100, 130], 1e6) === null);
  console.log('rules ok');
}

const [, , which, n] = process.argv;
if (which === 'rules') rules();
else if (which) measure(which, +n || kinds[which].runs);
else for (const k of ['rules', ...Object.keys(kinds)]) require('child_process').spawn(process.execPath, [__filename, k], { stdio: 'inherit' });
