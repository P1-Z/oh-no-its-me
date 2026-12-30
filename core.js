// The rules of the game. No drawing in here, so tools/balance.js can play it without a browser.
// The record server replays runs with this same file, so step() must give the same result in every browser: only + - * / and
// Math.sqrt in there (exp, sin, cos and hypot differ in the last digit). Change a rule? Raise RULES and deploy the server again.
(function (root) {
  const C = {
    RULES: 5,
    SIZE: 1000,        // the sheet is SIZE x SIZE on every screen, so scores compare fairly
    WALL: 45,          // how close to the edge you can walk
    STEP: 1 / 120,     // fixed time step
    REC: 2,            // record every 2nd step (60 a second)
    SPEED: 430,        // your walking speed
    GRIP: 0.12482668095705252, // how much closer to that speed you get every step
    DASH_SPEED: 1500,
    DASH_TIME: 0.17,
    DASH_SAFE: 0.2,    // you still smash whatever you touch this long after a dash
    DASH_CHAIN: 0.25,  // and at least this long after every smash, so you never land in the next copy
    DASH_REACH: 26,    // a dash hits this much wider than a touch
    DASH_REFILL: 5,    // seconds until you can dash again
    DASH_KILL: 0.5,    // how much of that a kill gives back: two in one dash and you can go again at once
    // A copy smashed while its white ring is still there was a cheap kill: no point, nothing for the bar, and it comes back as two.
    FRESH: 5,          // seconds a ring lasts when that copy is the only one
    FRESH_GROW: 0.1, FRESH_MOST: 7, // that much longer for every 2 points, up to this
    FRESH_CROWD: 0.2,  // and every other copy around takes this share off again: it runs out faster the more there are
    FRESH_FEW: 4,      // not full: at most this many others around
    FRESH_FROM: 3,     // your first try at dashing is free: it starts at this score
    ASSIST: 30,        // on a phone a dash is aimed up to this many degrees over to hit what it would just have missed
    COPY_RATE: 0.82,   // copies replay you a little slower than you moved
    GHOST: 0.8,        // a new copy is harmless this long
    HOLD: 0.22,        // copies pause at each end of their walk
    HIT: 41,           // distance between centres that counts as a touch
    NEAR: 64,          // closer than this without touching is a close call
    GRAB: 58,          // distance that picks up the star
    LIFE_MAX: 8, LIFE_MIN: 4.5, // seconds a star waits: a little less with every star
    RUSH_SCORE: 50,    // the higher your score (full from here on) and the emptier the paper, the shorter it waits:
    RUSH_COPIES: 5,    // with this many copies around there is no rush at all
    RUSH_SPARE: 1.3,   // at the very worst you have the time to walk there and this much more
  };

  C.TOP = 3; C.DAYTOP = 5; // names on the normal scoreboard and on the one of today's twist, here and on the server
  Object.assign(C, { // the daily twists
    FUSE: 1.15,        // seconds between touching a bomb and the blast
    BLAST: 265,        // how far the shockwave reaches
    WAVE: 1000,        // how fast it gets there
    ICE_GRIP: 0.014,   // GRIP on ice
    ICE_GLIDE: 0.009,  // and when you let go: the lower, the farther you slide
  });

  const dist = (x, y) => Math.sqrt(x * x + y * y);

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Every day another twist, the same for everybody. A day starts at 5 in the morning in Israel, wherever you are.
  const MODES = ['bombs', 'dark', 'ice'];
  const israel = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jerusalem', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric' });
  function daily(ms) {
    const q = {}; for (const p of israel.formatToParts(ms)) q[p.type] = +p.value;
    const day = Math.round(Date.UTC(q.year, q.month - 1, q.day) / 864e5) - (q.hour < 5 ? 1 : 0);
    const date = new Date(day * 864e5), july4 = date.getUTCMonth() === 6 && date.getUTCDate() === 4; // fireworks (holidays.js) need bombs
    return { day, mode: july4 ? 'bombs' : MODES[(day + 1) % MODES.length], seed: Math.imul(day + 77, 2654435761) >>> 0 };
  }
  function nextDay(ms) { // when the next one starts
    const { day } = daily(ms); let a = ms, b = ms + 27 * 36e5;
    while (b - a > 1000) { const m = (a + b) / 2; if (daily(m).day === day) a = m; else b = m; }
    return b;
  }

  function newRun(seed, mode = '') {
    const s = {
      mode, bombs: [],
      seed: seed >>> 0, rand: rng(seed), t: 0, steps: 0, score: 0, stars: 0, pops: 0, close: 0,
      charge: 1, dead: null, made: 0, owed: 0,
      p: { x: 500, y: 560, vx: 0, vy: 0, fx: 0, fy: -1, hx: 0, hy: -1, dash: 0, safe: 0, dashPops: 0 },
      star: null, copies: [], history: [], rec: [], recStart: 0, events: [],
      from: { x: 500, y: 560 },
    };
    placeStar(s);
    s.rec.push(s.p.x, s.p.y, 0);
    return s;
  }

  const gripOf = (s, push) => s.mode === 'ice' ? C.ICE_GLIDE + (C.ICE_GRIP - C.ICE_GLIDE) * Math.min(1, push) : C.GRIP; // push: how hard you want to go somewhere, 0 to 1

  // Places come only from the seed and the star before, never from the player: same seed, same level.
  function placeStar(s) {
    let x, y, tries = 0;
    do {
      x = 100 + s.rand() * (C.SIZE - 200);
      y = 100 + s.rand() * (C.SIZE - 200);
    } while (dist(x - s.from.x, y - s.from.y) < 300 && ++tries < 60);
    s.from = { x, y };
    const life = s.stars === 0 ? Infinity : rush(s, x, y, Math.max(C.LIFE_MIN, C.LIFE_MAX - s.stars * 0.1));
    s.star = { x, y, born: s.t, life };
  }

  // Killing everybody first and only then taking the star was the safest way to play. Now the star hurries you when there is nobody left.
  function rush(s, x, y, life) {
    const least = Math.min(life, dist(x - s.p.x, y - s.p.y) / C.SPEED + C.RUSH_SPARE);
    return life - (life - least) * Math.min(1, s.score / C.RUSH_SCORE) * Math.max(0, 1 - s.copies.length / C.RUSH_COPIES);
  }

  // Waiting next to the star until the bar was full, then smashing the new copy the moment it could be touched: nobody ever chased you, and it beat really playing.
  // Every copy has a ring that goes from 1 to 0. How fast is looked at again every step, so it speeds up the moment there are more of them.
  const fresh = (s, c) => s.score >= C.FRESH_FROM && s.copies.length <= C.FRESH_FEW + 1 && c.ring > 0;
  const ringTime = (score, others) => Math.min(C.FRESH_MOST, C.FRESH + Math.floor(score / 2) * C.FRESH_GROW) * (1 - C.FRESH_CROWD * Math.min(C.FRESH_FEW, others));

  function makeCopy(s) {
    if (s.rec.length < 6) s.rec.push(s.p.x, s.p.y, 0);
    const c = { n: ++s.made, path: s.rec, len: s.rec.length / 3 - 1, born: s.t, walked: s.recStart, nearT: -9, near: false, popped: false, ring: 1 };
    s.copies.push(c);
    s.history.push(c);
    if (s.owed) { // the one you smashed too soon is back: it walks the same path from the other end
      s.owed--; const path = []; for (let i = c.len; i >= 0; i--) path.push(c.path[i * 3], c.path[i * 3 + 1], c.path[i * 3 + 2]);
      const twin = { n: ++s.made, path, len: c.len, born: s.t, walked: s.recStart, nearT: -9, near: false, popped: false, ring: 1 };
      s.copies.push(twin); s.history.push(twin); s.events.push({ type: 'twin', x: path[0], y: path[1] });
    }
    s.rec = [s.p.x, s.p.y, s.p.dash > 0 ? 1 : 0];
    s.recStart = s.t;
    return c;
  }

  // Where a copy is at time t. It walks its path there and back.
  const out = { x: 0, y: 0, dash: false, soon: false, solid: false, dx: 0, dy: 0, moving: false };
  function copyAt(c, t, o) {
    o = o || out;
    const age = t - c.born - C.GHOST;
    o.solid = age >= 0;
    const hz = 1 / (C.STEP * C.REC) * C.COPY_RATE;
    const walk = c.len / hz, lap = 2 * (walk + C.HOLD);
    let a = age <= 0 ? 0 : age % lap, dir = 1, u;
    o.moving = age > 0;
    if (a < walk) u = a * hz;
    else if (a < walk + C.HOLD) { u = c.len; o.moving = false; }
    else if (a < 2 * walk + C.HOLD) { u = c.len - (a - walk - C.HOLD) * hz; dir = -1; }
    else { u = 0; o.moving = false; }
    const i = Math.min(c.len - 1, Math.max(0, Math.floor(u))), f = u - i, P = c.path, k = i * 3;
    o.x = P[k] + (P[k + 3] - P[k]) * f;
    o.y = P[k + 1] + (P[k + 4] - P[k + 1]) * f;
    o.dx = (P[k + 3] - P[k]) * dir;
    o.dy = (P[k + 4] - P[k + 1]) * dir;
    if (Math.abs(o.dx) + Math.abs(o.dy) < 0.3) o.moving = false;
    o.dash = o.moving && P[k + 2] === 1;
    o.soon = false;
    if (!o.dash && age > 0) for (let j = 1; j <= 16; j += 3) {
      const q = i + dir * j;
      if (q >= 0 && q <= c.len && P[q * 3 + 2] === 1) { o.soon = true; break; }
    }
    return o;
  }

  const light = (s, at) => { if (s.mode === 'bombs') s.bombs.push({ n: s.made, x: at.x, y: at.y, r: C.BLAST, born: s.t, at: s.t + C.FUSE, went: false, hits: 0 }); };

  // The shockwaves. They take you, unless you are dashing, and every copy they reach. True when it got you.
  function blasts(s) {
    const p = s.p;
    for (let k = s.bombs.length - 1; k >= 0; k--) {
      const b = s.bombs[k]; if (s.t < b.at) continue;
      if (!b.went) { b.went = true; s.events.push({ type: 'blast', x: b.x, y: b.y, r: b.r }); }
      const r = Math.min(b.r, (s.t - b.at) * C.WAVE);
      for (let i = s.copies.length - 1; i >= 0; i--) {
        const c = s.copies[i], o = copyAt(c, s.t); if (!o.solid) continue;
        const dx = o.x - b.x, dy = o.y - b.y, d = dist(dx, dy); if (d > r) continue;
        s.copies.splice(i, 1); c.popped = true; s.pops++; s.score++; b.hits++;
        s.events.push({ type: 'pop', x: o.x, y: o.y, dx: d ? dx / d : 1, dy: d ? dy / d : 0, n: c.n, count: b.hits, blast: true });
      }
      if (p.safe <= 0 && dist(p.x - b.x, p.y - b.y) < r) {
        s.dead = { by: null, bomb: true, x: b.x, y: b.y, ago: 0 };
        s.events.push({ type: 'dead', x: p.x, y: p.y }); return true;
      }
      if (r >= b.r) s.bombs.splice(k, 1);
    }
    return false;
  }

  // input: { x, y } is a direction with length 0..1; dash is true on the step it was pressed
  function step(s, input) {
    if (s.dead) return;
    const p = s.p, dt = C.STEP;
    s.t += dt; s.steps++;
    if (s.copies.length) { const down = dt / ringTime(s.score, s.copies.length - 1); for (const c of s.copies) if (c.ring > 0 && s.t - c.born >= C.GHOST) c.ring -= down; }
    let ix = input.x || 0, iy = input.y || 0;
    const il = dist(ix, iy);
    if (il > 1) { ix /= il; iy /= il; }
    if (il > 0.15 && p.dash <= 0) { p.fx = ix / Math.min(1, il); p.fy = iy / Math.min(1, il); const n = dist(p.fx, p.fy); p.fx /= n; p.fy /= n; }

    if (s.charge < 1) s.charge = Math.min(1, s.charge + dt / C.DASH_REFILL);
    if (input.dash && p.dash <= 0 && s.charge >= 1) {
      s.charge = 0; p.hx = p.fx; p.hy = p.fy; p.dash = C.DASH_TIME; p.safe = C.DASH_TIME + C.DASH_SAFE; p.dashPops = 0;
      s.events.push({ type: 'dash', x: p.x, y: p.y });
    }
    if (p.dash > 0) {
      p.dash -= dt; p.vx = p.fx * C.DASH_SPEED; p.vy = p.fy * C.DASH_SPEED;
      if (p.dash <= 0) { p.vx = p.fx * C.SPEED; p.vy = p.fy * C.SPEED; }
    } else {
      const k = gripOf(s, il);
      p.vx += (ix * C.SPEED - p.vx) * k; p.vy += (iy * C.SPEED - p.vy) * k;
    }
    if (p.safe > 0) p.safe -= dt;
    const lo = C.WALL, hi = C.SIZE - C.WALL;
    p.x = Math.min(hi, Math.max(lo, p.x + p.vx * dt));
    p.y = Math.min(hi, Math.max(lo, p.y + p.vy * dt));
    if (s.mode === 'ice' && p.dash <= 0) { if (p.x === lo && p.vx < 0 || p.x === hi && p.vx > 0) p.vx = 0; if (p.y === lo && p.vy < 0 || p.y === hi && p.vy > 0) p.vy = 0; } // or you would stick to the edge
    if (s.steps % C.REC === 0) s.rec.push(p.x, p.y, p.dash > 0 ? 1 : 0);

    if (s.bombs.length && blasts(s)) return;
    for (let i = s.copies.length - 1; i >= 0; i--) {
      const c = s.copies[i], o = copyAt(c, s.t);
      if (!o.solid) continue;
      const d = dist(o.x - p.x, o.y - p.y);
      if (d < C.HIT + (p.safe > 0 ? C.DASH_REACH : 0)) {
        if (p.safe > 0) {
          const cheap = fresh(s, c); s.copies.splice(i, 1); c.popped = true; s.pops++; p.dashPops++;
          if (cheap) s.owed++; else { s.score++; s.charge = Math.min(1, s.charge + C.DASH_KILL); } p.safe = Math.max(p.safe, C.DASH_CHAIN);
          s.events.push({ type: 'pop', x: o.x, y: o.y, dx: p.hx, dy: p.hy, n: c.n, count: p.dashPops, cheap });
          continue;
        }
        s.dead = { by: c, x: o.x, y: o.y, ago: Math.max(1, Math.round(s.t - c.walked)) };
        s.events.push({ type: 'dead', x: p.x, y: p.y });
        return;
      }
      if (d < C.NEAR) c.near = true;
      else if (c.near && d > C.NEAR + 12) {
        c.near = false;
        if (s.t - c.nearT > 1) { c.nearT = s.t; s.close++; s.events.push({ type: 'close', x: p.x, y: p.y }); }
      }
    }

    if (dist(s.star.x - p.x, s.star.y - p.y) < C.GRAB) {
      const at = s.star;
      s.score++; s.stars++;
      light(s, at); makeCopy(s); placeStar(s);
      s.events.push({ type: 'star', x: at.x, y: at.y });
    } else if (s.t - s.star.born > s.star.life) {
      const at = s.star;
      light(s, at); makeCopy(s); placeStar(s); // it goes off by itself
      s.events.push({ type: 'late', x: at.x, y: at.y });
    }
  }

  // Plays the game. It runs behind the title, and tools/balance.js uses worse versions of it.
  function makeBot(o) {
    o = Object.assign({ react: 0.05, look: 0.6, miss: 0, rand: Math.random }, o);
    let next = 0; const cur = { x: 0, y: 0, dash: false }, q = {};
    return function (s) {
      cur.dash = false;
      if (s.t < next) return cur;
      next = s.t + o.react * (0.7 + 0.6 * o.rand());
      const p = s.p, seen = s.copies.filter(() => o.rand() >= o.miss);
      let best = Infinity, bx = 0, by = 0;
      for (let k = 0; k <= 16; k++) {
        const a = k / 16 * Math.PI * 2, dx = k === 16 ? 0 : Math.cos(a), dy = k === 16 ? 0 : Math.sin(a);
        let cost = 0;
        for (let h = 0.06; h <= o.look; h += 0.06) {
          const x = Math.min(955, Math.max(45, p.x + dx * C.SPEED * h)), y = Math.min(955, Math.max(45, p.y + dy * C.SPEED * h));
          for (const c of seen) {
            const g = copyAt(c, s.t + h, q);
            if (!g.solid) continue;
            const d = dist(g.x - x, g.y - y);
            if (d < 84) cost += (84 - d) * 60 * (1.1 - h);
          }
          for (const b of s.bombs) { const d = dist(b.x - x, b.y - y); if (d < b.r + 40) cost += (b.r + 40 - d) * (b.at - s.t < 0.75 ? 9 : 4); }
        }
        const r = 0.3, ex = p.x + dx * C.SPEED * r, ey = p.y + dy * C.SPEED * r;
        cost += dist(s.star.x - ex, s.star.y - ey);
        if (ex < 60 || ex > 940 || ey < 60 || ey > 940) cost += 60;
        if (cost < best) { best = cost; bx = dx; by = dy; }
      }
      cur.x = bx; cur.y = by;
      if (s.charge >= 1 && s.copies.length > 3) for (const c of seen) {
        const g = copyAt(c, s.t + 0.05, q);
        if (!g.solid) continue;
        const gx = g.x - p.x, gy = g.y - p.y, d = dist(gx, gy);
        if (d < 135) { cur.x = gx / d; cur.y = gy / d; cur.dash = true; break; }
      }
      return cur;
    };
  }

  // Thumbs are not mice: on a phone the game calls this when you tap Dash, and the whole straight dash is aimed at the nearest thing it would only
  // just have missed. x, y is where the thumb points. A dash that already hits something, or has nothing near it, stays as it is.
  // It only changes the input, never the rules, so the record server does not need to know about it.
  const probe = {};
  function assist(s, x, y) {
    const p = s.p, dt = C.STEP, l = dist(x, y), grip = gripOf(s, l);
    const fx = l > 0.15 ? x / l : p.fx, fy = l > 0.15 ? y / l : p.fy, lo = C.WALL, hi = C.SIZE - C.WALL;
    const hits = (ax, ay, closer) => { // plays the dash ahead, copies walking on, until you stop being safe
      let px = p.x, py = p.y, vx = ax * C.DASH_SPEED, vy = ay * C.DASH_SPEED, left = C.DASH_TIME;
      for (let n = 1; n * dt < C.DASH_TIME + C.DASH_SAFE; n++) {
        if (left > 0) { left -= dt; if (left <= 0) { vx = ax * C.SPEED; vy = ay * C.SPEED; } }
        else { vx += (x * C.SPEED - vx) * grip; vy += (y * C.SPEED - vy) * grip; }
        px = Math.min(hi, Math.max(lo, px + vx * dt)); py = Math.min(hi, Math.max(lo, py + vy * dt));
        if (n % 2) continue;
        if (dist(s.star.x - px, s.star.y - py) < C.GRAB - closer) return true;
        for (const c of s.copies) { copyAt(c, s.t + n * dt, probe); if (probe.solid && dist(probe.x - px, probe.y - py) < C.HIT + C.DASH_REACH - closer) return true; }
      }
      return false;
    };
    if (!hits(fx, fy, 0)) for (let d = 2; d <= C.ASSIST; d += 2) for (const a of [d, -d]) {
      const co = Math.cos(a * Math.PI / 180), si = Math.sin(a * Math.PI / 180), ax = fx * co - fy * si, ay = fx * si + fy * co;
      if (hits(ax, ay, 12)) return { x: ax, y: ay };
    }
    return { x: fx, y: fy };
  }

  // What the player did, small enough to send: one character per hundredth is plenty. tidy() is what the game steps with,
  // so playing it back gives exactly the same run.
  function tidy(i) { return { x: Math.round((i.x || 0) * 100) / 100, y: Math.round((i.y || 0) * 100) / 100, dash: !!i.dash }; }
  function note(log, i) { // log: triples of x+100, y+100, how many steps (1..127, +128 when it is a dash)
    const x = Math.round(i.x * 100) + 100, y = Math.round(i.y * 100) + 100, n = log.length;
    if (!i.dash && n && log[n - 3] === x && log[n - 2] === y && log[n - 1] < 127) log[n - 1]++;
    else log.push(x, y, i.dash ? 129 : 1);
  }
  function replay(seed, log, most, mode) { // the run that belongs to a log, or null when it is not a real one
    const s = newRun(seed, mode); let steps = 0;
    for (let i = 0; i + 2 < log.length; i += 3) {
      const dash = log[i + 2] > 127, n = log[i + 2] & 127, x = (log[i] - 100) / 100, y = (log[i + 1] - 100) / 100;
      if (!n || (dash && n > 1) || Math.abs(x) > 1 || Math.abs(y) > 1 || (steps += n) > most) return null;
      for (let k = 0; k < n; k++) { if (s.dead) return null; step(s, { x, y, dash }); }
    }
    return s;
  }

  root.Core = { C, rng, newRun, step, copyAt, fresh, ringTime, makeBot, assist, tidy, note, replay, MODES, daily, nextDay };
  if (typeof module !== 'undefined') module.exports = root.Core;
})(typeof window !== 'undefined' ? window : globalThis);
