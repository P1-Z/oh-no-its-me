// node tools/balance.js            : every skill level at once, each in its own process, plus the rule checks
// node tools/balance.js decent 200 : one skill level, 200 runs
const { C, rng, newRun, step, copyAt, ringTime, makeBot, assist, tidy, note, replay, MODES, daily, nextDay } = require('../core.js');
const assert = require('assert');
for (const k in C) if (process.env[k]) C[k] = +process.env[k]; // try another number: RUSH_SCORE=1e9 node tools/balance.js
const kinds = {
  'first-timer': { react: 0.34, look: 0.3, miss: 0.3, runs: 200 },
  'casual':      { react: 0.24, look: 0.42, miss: 0.15, runs: 200 },
  'decent':      { react: 0.16, look: 0.54, miss: 0.06, runs: 120 },
  'superhuman':  { react: 0.05, look: 0.6, miss: 0, runs: 12 },
  'clears first':{ react: 0.16, look: 0.54, miss: 0.06, runs: 100, cheat: 1 }, // the cheap way: kill everybody, then take the star
  'only kills':  { react: 0.16, look: 0.54, miss: 0.06, runs: 100, cheat: 2 }, // never takes a star, waits for the copies that late stars make
};
kinds.camper = { ...kinds.decent, runs: 40, cheat: 3 }; // waits next to the star for the bar, then smashes the new copy the moment it can be touched
kinds['patient camper'] = { ...kinds.camper, ripe: 1 }; // the same, but waits until that is no longer a cheap kill
for (const m of MODES) for (const who of ['casual', 'decent']) kinds[m + ' ' + who] = { ...kinds[who], mode: m, runs: 100 };
for (const c of [1, 2]) kinds['bombs cheat ' + c] = { ...kinds.decent, mode: 'bombs', runs: 60, cheat: c };
delete kinds['dark casual']; delete kinds['dark decent']; // a bot sees in the dark, so that one says nothing
// The normal bot, but it thinks the star is where the cheat wants to go.
function cheater(k, r) {
  const bot = makeBot({ ...k, rand: r }), o = {}, go = { x: 0, y: 0, dash: false };
  return s => {
    let to = null, near = Infinity, nx = 0, ny = 0;
    for (const c of s.copies) { copyAt(c, s.t + .05, o); const d = Math.hypot(o.x - s.p.x, o.y - s.p.y); if (d < near) { near = d; nx = o.x; ny = o.y; } }
    if (s.copies.length && s.charge >= 1) { to = { x: nx, y: ny }; if (near < 150 && s.t - s.copies[s.copies.length - 1].born > C.GHOST) { go.x = (nx - s.p.x) / near; go.y = (ny - s.p.y) / near; go.dash = true; return go; } }
    else if (s.copies.length || k.cheat === 2 && s.stars) to = { x: s.p.x < 500 ? 250 : 750, y: s.p.y < 500 ? 250 : 750 };
    return bot(to ? Object.create(s, { star: { value: to } }) : s);
  };
}
// the camper: waits next to the star until the bar is full, takes it, and smashes the new copy the moment it can be touched
function camper(k, r) {
  const bot = makeBot({ ...k, rand: r }), o = {}, go = { x: 0, y: 0, dash: false }; let next = 0;
  return s => {
    const p = s.p, st = s.star, left = st.life - (s.t - st.born), d = Math.hypot(st.x - p.x, st.y - p.y), n = s.copies.length;
    const old = s.copies.filter(q => !k.ripe || q.ring < .02);
    if (old.length && s.charge >= 1) { // the nearest one: be there when it turns solid, then dash
      let c = null, near = Infinity; for (const q of old) { copyAt(q, s.t + .1, o); const l = Math.hypot(o.x - p.x, o.y - p.y); if (l < near) { near = l; c = q; } }
      copyAt(c, s.t + Math.min(.17, near / 1500), o); const x = o.x - p.x, y = o.y - p.y, l = Math.hypot(x, y) || 1;
      if (s.t < next) return go; next = s.t + k.react * (.7 + .6 * r()); go.dash = false;
      if (o.solid && l < 230) { go.x = x / l; go.y = y / l; go.dash = true; next = 0; return go; }
      if (!o.solid) { const w = l > 130 ? 1 : l < 90 ? -1 : 0; go.x = x / l * w; go.y = y / l * w; return go; }
      return bot(Object.create(s, { star: { value: { x: o.x, y: o.y } } }));
    }
    go.dash = false;
    if (s.stars && s.charge < 1 && left > d / C.SPEED + .15 + k.react) { // wait beside it
      if (n) { const a = Math.atan2(p.y - st.y, p.x - st.x); return bot(Object.create(s, { star: { value: { x: st.x + Math.cos(a) * 150, y: st.y + Math.sin(a) * 150 } }, charge: { value: 0 } })); }
      const w = d > 95 ? 1 : d < 80 ? -1 : 0; go.x = (st.x - p.x) / d * w; go.y = (st.y - p.y) / d * w; return go;
    }
    return bot(s);
  };
}
const MAX = +process.env.MAX || 180; // seconds of play before a run is called endless

function measure(name, N) {
  const k = kinds[name], sc = [], tm = []; let bombed = 0, around = 0, steps = 0, late = 0, endless = 0, early = 0;
  for (let i = 0; i < N; i++) {
    const r = rng(i * 77 + 5), s = newRun(i + 1, k.mode), bot = k.cheat === 3 ? camper(k, r) : k.cheat ? cheater(k, r) : makeBot({ ...k, rand: r });
    while (!s.dead && s.t < MAX) {
      step(s, bot(s)); if (s.score >= 20) { around += s.copies.length; steps++; }
      assert(Number.isFinite(s.p.x + s.p.y) && s.p.x >= C.WALL && s.p.x <= C.SIZE - C.WALL);
      assert(s.copies.length === s.made - s.pops);
    }
    late += s.events.filter(e => e.type === 'late').length;
    if (!s.dead) endless++;
    if (s.score <= 2) early++;
    if (s.dead && s.dead.bomb) bombed++; sc.push(s.score); tm.push(s.t);
  }
  sc.sort((a, b) => a - b); tm.sort((a, b) => a - b);
  const q = (a, f) => a[Math.floor(f * (a.length - 1))];
  console.log(name.padEnd(12), `${N} runs | score 10/50/90/max`, q(sc, .1), q(sc, .5), q(sc, .9), q(sc, 1), '| seconds 50/90', q(tm, .5).toFixed(0), q(tm, .9).toFixed(0), '| dead by 2:', early, '| late/run', (late / N).toFixed(2), '| endless:', endless, '| copies around after 20:', (around / Math.max(1, steps)).toFixed(1), k.mode === 'bombs' ? '| died by bomb: ' + bombed : '');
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
  // the star only hurries you when your score is high and the paper is empty, and you can always still walk there in time
  { const wait = (score, copies, seed) => { const s = newRun(seed); s.score = score; for (let k = 0; k < copies; k++) s.copies.push({ n: 1, path: [60, 60, 0, 60, 60, 0], len: 1, born: 1e9, walked: 0, nearT: -9 }); s.stars = 1; s.p.x = s.star.x; s.p.y = s.star.y; step(s, { x: 0, y: 0 }); return [s.star.life, Math.hypot(s.star.x - s.p.x, s.star.y - s.p.y) / C.SPEED]; }; let least = 9, spare = 9;
    for (let q = 1; q < 200; q++) { const [calm] = wait(0, 0, q), [full] = wait(80, 8, q), [half] = wait(25, 0, q), [rush, walk] = wait(80, 0, q); assert(calm > 7.6 && Math.abs(full - 7.8) < 1e-9 && half < calm && rush < half); least = Math.min(least, rush); spare = Math.min(spare, rush - walk); }
    assert(spare > 1.1); console.log('a hurried star waits at least', least.toFixed(1), 's, always', spare.toFixed(1), 's more than the walk'); }
  // a run played back from its log is the same run
  for (let k = 0; k < 12; k++) { const s = newRun(k + 40), b = makeBot({ react: .2, look: .4, miss: .1, rand: rng(k) }), log = []; while (!s.dead && s.t < 90) { const i = tidy(b(s)); note(log, i); step(s, i); }
    const q = replay(k + 40, Uint8Array.from(log), 1e6); assert.deepStrictEqual([q.score, q.t, q.p.x, q.p.y, !!q.dead], [s.score, s.t, s.p.x, s.p.y, !!s.dead]); }
  // a cheap kill: no point, no bar, and the next star makes two copies, one from each end. Not for beginners, not in a crowd, not once it has walked a while
  { const go = (score, others, age) => { const s = newRun(9); s.score = score; const put = (x, born, ring) => s.copies.push({ n: 1, path: [x, 560, 0, x, 560, 0], len: 1, born, walked: 0, nearT: -9, ring }); put(610, -age - C.GHOST, 1 - age / ringTime(score, others)); for (let k = 0; k < others; k++) { put(60, 1e9, 1); }
      s.made = 1 + others; for (let i = 0; i < 25; i++) step(s, { x: 1, y: 0, dash: i === 0 }); assert(s.pops === 1); return s; };
    { const q = go(C.FRESH_FROM, C.FRESH_FEW, .5); assert(q.score === C.FRESH_FROM && q.owed === 1); }
    const s = go(10, 0, 1); assert(s.score === 10 && s.charge < .1 && s.owed === 1); for (let i = 0; i < 90; i++) step(s, { x: 0, y: i < 45 ? 1 : -1 }); s.p.x = s.star.x; s.p.y = s.star.y; step(s, { x: 0, y: 0 });
    assert(s.score === 11 && s.copies.length === 2 && !s.owed); const [a, b] = s.copies, last = a.len * 3; assert(a.path[0] === b.path[last] && a.path[1] === b.path[last + 1] && b.path[0] === a.path[last]);
    for (const [score, others, age] of [[C.FRESH_FROM - 1, 0, 1], [10, C.FRESH_FEW + 1, 1], [10, 0, ringTime(10, 0) + .1], [10, 3, ringTime(10, 3) + .1]]) { const q = go(score, others, age); assert(q.score === score + 1 && !q.owed && q.charge > .5); } }
  // the ring: longer the higher your score, shorter the more others there are, and it speeds up in the middle when one more comes
  { assert(ringTime(4, 0) > ringTime(3, 0) && ringTime(1e3, 0) === C.FRESH_MOST); for (let n = 1; n <= C.FRESH_FEW; n++) assert(ringTime(30, n) < ringTime(30, n - 1)); assert(ringTime(3, 9) >= .8);
    const last = more => { const s = newRun(9); s.score = 10; s.star.life = 1e9; const put = (born, ring) => s.copies.push({ n: 1, path: [60, 60, 0, 60, 60, 0], len: 1, born, walked: 0, nearT: -9, ring }); put(-C.GHOST, 1); const c = s.copies[0]; while (c.ring > 0) { step(s, { x: 0, y: 0 }); if (more && s.t > 2 && s.copies.length < 3) put(1e9, 1); } return s.t; };
    const a = last(false), b = last(true), want = 2 + (1 - 2 / ringTime(10, 0)) * ringTime(10, 2); assert(Math.abs(a - ringTime(10, 0)) < .03 && Math.abs(b - want) < .05, a + ' ' + b); console.log('ring at 10 points: alone', a.toFixed(1), 's, two more after 2 s:', b.toFixed(1), 's'); }
  // on a phone a dash that would just have missed bends and hits, any other dash stays exactly where the thumb points
  { const turn = (a, far, off = 0) => { const s = newRun(9); s.star.x = s.star.y = 60; s.copies.push({ n: 1, path: [500 + far, 560, 0, 500 + far, 560, 0], len: 1, born: -5, walked: off, nearT: -9 });
      const x = Math.cos(a * Math.PI / 180), y = Math.sin(a * Math.PI / 180), b = tidy({ ...assist(s, x, y), dash: true }), log = []; note(log, b); step(s, b); for (let i = 0; i < 40; i++) step(s, { x: 0, y: 0 });
      return [Math.acos(Math.min(1, (b.x * x + b.y * y) / Math.hypot(b.x, b.y))) * 180 / Math.PI, s.pops]; };
    for (const side of [1, -1]) { let [d, n] = turn(5 * side, 200); assert(d < .5 && n === 1); [d, n] = turn(35 * side, 200); assert(d > 5 && d < C.ASSIST + 1 && n === 1); [d, n] = turn(80 * side, 200); assert(d < .5 && n === 0); [d, n] = turn(25 * side, 600); assert(d < .5 && n === 0); } }
  assert(replay(1, [250, 100, 1], 1e6) === null && replay(1, [100, 100, 127], 50) === null && replay(1, [100, 100, 130], 1e6) === null);
  // the day changes at 5:00 in Israel, also when the clock there goes forward (27 March 2026) or back (25 October 2026)
  { const at = (...a) => daily(Date.UTC(...a)).day, U = (...a) => Date.UTC(...a);
    for (const [y, m, d, h] of [[2026, 11, 28, 3], [2026, 6, 1, 2], [2026, 2, 27, 2], [2026, 9, 25, 3]]) { // h: the UTC hour that is 5:00 there
      assert.strictEqual(at(y, m, d, h, 0, 1), at(y, m, d, h - 1, 59, 59) + 1); const n = nextDay(U(y, m, d, h - 1, 30)); assert(Math.abs(n - U(y, m, d, h)) < 2000, new Date(n).toISOString()); }
    const got = new Set(); for (let i = 0; i < 3; i++) got.add(daily(U(2026, 11, 28 + i, 12)).mode); assert(got.size === 3); }
  // a bomb: a point, then it takes you when you stay, not when you are far away, and it takes every copy it reaches
  { const go = (away, n) => { const s = newRun(9, 'bombs'); s.p.x = s.star.x; s.p.y = s.star.y; const x = s.star.x, y = s.star.y; step(s, { x: 0, y: 0 }); assert(s.score === 1 && s.bombs.length === 1); s.copies = [];
      for (let k = 0; k < n; k++) s.copies.push({ n: 1, path: [x + 60 * k, y, 0, x + 60 * k, y, 0], len: 1, born: s.t + .2, walked: 0, nearT: -9 }); if (away) { s.p.x = x > 500 ? 60 : 940; s.p.y = y > 500 ? 60 : 940; }
      for (let i = 0; i < 200 && !s.dead; i++) step(s, { x: 0, y: 0 }); return s; };
    assert(go(false, 0).dead.bomb); const s = go(true, 3); assert(!s.dead && s.score === 4 && s.pops === 3 && !s.bombs.length); }
  for (const m of MODES) for (let k = 0; k < 6; k++) { const s = newRun(k + 40, m), b = makeBot({ react: .2, look: .4, miss: .1, rand: rng(k) }), log = []; while (!s.dead && s.t < 60) { const i = tidy(b(s)); note(log, i); step(s, i); }
    const q = replay(k + 40, Uint8Array.from(log), 1e6, m); assert.deepStrictEqual([q.score, q.t, q.p.x, q.p.y], [s.score, s.t, s.p.x, s.p.y]); }
  console.log('rules ok');
}

const [, , which, n] = process.argv;
if (which === 'rules') rules();
else if (which) measure(which, +n || kinds[which].runs);
else for (const k of ['rules', ...Object.keys(kinds)]) require('child_process').spawn(process.execPath, [__filename, k], { stdio: 'inherit' });
