// Chops the recordings into single takes, takes the sharp edge off the voices, makes every take equally loud and packs
// them all into sounds.js (inside the script, because a double-clicked index.html may not load other files).
// node tools/sounds.mjs <folder with the recordings> [folder for before/after wavs]
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
const [from, listen] = process.argv.slice(2), SR = 48000
const FFMPEG = process.env.FFMPEG ?? (process.platform === 'win32' ? 'C:\\Program Files\\Virtual Desktop Streamer\\ffmpeg.exe' : '/mnt/c/Program Files/Virtual Desktop Streamer/ffmpeg.exe')

// quiet: below this (dB) is silence. gap: this much silence (s) splits two takes. eq: [kind, Hz, dB, width]. ring: how far (dB)
// a whistle may stick out of the sound around it. most: takes are cut off after this long (s). here: the file is in tools/.
// away: [from, to, length, dB]: the bells stop too soon to fade out by themselves. The piece between from and to goes on and on until length (s), and gets that many dB softer every second. It eases into the fade and glides out over the last 60%, so you never hear where it starts or stops.
// glide: the last seconds go down to nothing, softly.
// level: how loud every take gets, lower for thumps that would hit the ceiling before they are all equal.
// slices: takes these pieces out of every take (where they start, in seconds, each `most` long). crumbs: mixes in the ends of the takes of that kind, without their first hit. squash: evens out loud and soft parts. skip: takes to leave out (the first is 1). up: how many semitones higher every take that is left gets. A new recording of the same kind only needs a new file.
const KINDS = {
  // ten real steps by Kenney (kenney.nl), CC0 (free for everything): opengameart.org/content/50-rpg-sound-effects
  step: { file: 'footsteps.wav', here: true, quiet: -55, gap: .12, most: .24, level: -26.5, eq: [['high', 80]] }, // almost untouched: cut down to short taps they sounded fake
  star: { file: 'Games, Video, Retro, 8 Bit, Coin Pick Up, Collect SND53222 1.wav', quiet: -62, gap: .03, eq: [['low', 14000]] },
  dash: { file: 'dashes.wav', quiet: -62, gap: .12, eq: [['high', 45]] },
  blood: { file: 'blood splat sfx.wav', quiet: -60, gap: .1, eq: [['high', 40], ['shelf', 7000, -3]] },
  rise: { file: 'blood splat sfx.wav', quiet: -60, gap: .1, eq: [['high', 60], ['low', 7000]], swell: true }, // the splats backwards, for right before you burst
  me: { file: 'death sounds_MC.wav', quiet: -50, gap: .1, eq: [['high', 130], ['bell', 3100, -5, .9], ['shelf', 5000, -3], ['low', 12000]], ring: 4 },
  copy: { file: 'death sounds_cough.wav', quiet: -46, gap: .07, eq: [['high', 90], ['bell', 2700, -2.5, 1]], ring: 10, skip: [4, 5], up: [2, 2, 2, 2, 5, 7] }, // hardly touched: with more cut off he called it muffled. 4 and 5 are too deep
  // the daily twists
  fuse: { file: 'Bow_Flintlock_Fuse_Projectile_Timer_02.wav', quiet: -65, gap: .3, most: 3.1, squash: .6, eq: [['high', 150], ['shelf', 7000, -3]] }, // as long as FUSE in core.js
  bang: { file: 'bomb sounds.wav', quiet: -60, gap: .3, most: 1.8, eq: [['high', 55], ['bell', 2600, -4, .8], ['shelf', 4000, -8], ['low', 8000]] }, // softer on top: raw it was far too big for this game
  ice: { file: 'Ice, Impact, Chunk, Small, Drop SND31397 4.wav', quiet: -55, gap: .2, eq: [['high', 80]] },
  skid: { file: 'Glass, Friction, Drinking Glass, Rub, Squeak, Creak, Finger SND17044.wav', quiet: -55, gap: .15, eq: [['high', 110], ['low', 6500]], up: Array(9).fill(-4), crumbs: 'ice' }, // lower, and with ice crumbling under it: by itself it sounds like glass
  crunch: { file: 'Ice, Impact, Chunk, Small, Drop SND31397 4.wav', quiet: -55, gap: .2, slices: [.08, .2, .32], most: .2, level: -24, eq: [['high', 120], ['low', 3000]] }, // under every step on ice: only what crumbles after the hit, a little muffled
  // Christmas and New Year: real sleigh bells, CC0 (free for everything, no credit needed): github.com/sgossner/VCSL, Idiophones/Struck Idiophones/Sleigh Bells. One shake when a copy is smashed, a long one when you burst
  bells: { file: 'bells.wav', here: true, quiet: -62, gap: .3, most: 1.1, away: [.18, .72, 2.1, 22], eq: [['high', 300], ['shelf', 8000, -3]], skip: [5, 6] },
  jingle: { file: 'bells.wav', here: true, quiet: -62, gap: .3, most: 2.1, away: [.6, 1.75, 4.4, 12], eq: [['high', 300], ['shelf', 8000, -3]], skip: [1, 2, 3, 4] },
  // New Year and 4 July: one firework for a copy, the same ones louder for you. The recording itself never goes into the repo
  firework: { file: '../Soundly Audio/Fireworks, Commercial, Explosion, Fizz SND15625.wav', quiet: -62, gap: .3, most: 3.4, eq: [['high', 45], ['shelf', 5000, -3]], glide: 1.8 },
}

function read(path) { // wav -> one channel
  const b = readFileSync(path); let o = 12, f, d
  while (o + 8 <= b.length) {
    const id = b.toString('latin1', o, o + 4), n = b.readUInt32LE(o + 4), at = o + 8
    if (id === 'fmt ') f = { float: b.readUInt16LE(at) === 3, ch: b.readUInt16LE(at + 2), sr: b.readUInt32LE(at + 4), by: b.readUInt16LE(at + 14) / 8 }
    if (id === 'data') d = b.subarray(at, Math.min(b.length, at + n))
    o = at + n + (n & 1)
  }
  if (f.sr !== SR) throw new Error(path + ' has to be 48000 Hz')
  const m = new Float64Array(Math.floor(d.length / f.by / f.ch))
  for (let i = 0; i < m.length; i++) for (let c = 0; c < f.ch; c++) { const q = (i * f.ch + c) * f.by; m[i] += (f.float ? d.readFloatLE(q) : d.readIntLE(q, f.by) / 2 ** (f.by * 8 - 1)) / f.ch }
  return m
}
function wav(m) {
  const b = Buffer.alloc(44 + m.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + m.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22)
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(m.length * 2, 40)
  m.forEach((v, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2)); return b
}

function chop(m, k) {
  const h = SR * .005, loud = [], T = []; let s = -1, q = 0
  for (let i = 0; i < m.length; i += h) { let e = 0; for (let j = i; j < i + h; j++) e += (m[j] || 0) ** 2; loud.push(10 * Math.log10(e / h + 1e-12) > k.quiet) }
  for (let i = 0; i <= loud.length; i++) {
    if (loud[i]) { if (s < 0) s = i; q = 0 } else if (s >= 0 && (++q > k.gap / .005 || i >= loud.length)) { const e = i - q + 1; if (e - s >= 10) T.push([s * h, e * h]); s = -1; q = 0 }
  }
  return T.map(([a, b], i) => { // a little room before and after, never into the next take; faded so nothing clicks
    const t = m.slice(Math.max(0, a - 144), Math.min(b + SR * .06, T[i + 1]?.[0] ?? m.length)), into = 96, out = SR * .05
    for (let j = 0; j < into; j++) t[j] *= j / into
    for (let j = 0; j < out; j++) t[t.length - 1 - j] *= (j / out) ** 2
    return t
  })
}

function snap(m, most = 9) { // recordings swell before they get loud, and in a game that feels late: start right before the loud part
  const loud = Array.from({ length: Math.floor(m.length / 48) }, (_, i) => { let e = 0; for (let j = i * 48 - 120; j < i * 48 + 120; j++) e += (m[j] || 0) ** 2; return e }), top = Math.max(...loud)
  const t = m.slice(Math.max(0, loud.findIndex(e => e > top / 10) * 48 - 288)).slice(0, SR * most), out = Math.min(SR * .05, t.length / 2)
  for (let j = 0; j < 144; j++) t[j] *= j / 144
  if (m.length > SR * most) for (let j = 0; j < out; j++) t[t.length - 1 - j] *= (j / out) ** 2
  return t
}
function squash(m, by) { // evens out what is loud and what is soft: 0 leaves it alone, 1 makes it all the same
  let e = 0; const env = m.map(v => e = Math.max(Math.abs(v), e * .9994)); let f = env[0]; return m.map((v, i) => { f += (env[Math.min(m.length - 1, i + 240)] - f) * .004; return v * (Math.max(f, .004) / .1) ** -by })
}
function pieces(m, k) { // the ones with hardly anything in them are left out
  const all = k.slices.map(s => m.slice(SR * s, SR * (s + k.most))).filter(p => p.length > SR * .1), top = Math.max(...all.map(loudness))
  return all.filter(p => loudness(p) > top - 14).map(p => { const out = SR * .07; for (let j = 0; j < 144; j++) p[j] *= j / 144; for (let j = 0; j < out; j++) p[p.length - 1 - j] *= (j / out) ** 2; return p })
}
const ease = x => x * x * x * (x * (x * 6 - 15) + 10)
function away(m, [from, to, long, db]) {
  const even = squash(m, 1), a = Math.round(from * SR), b = Math.min(Math.round(to * SR), m.length), X = Math.round((b - a) * .3), hop = b - a - X, out = new Float64Array(Math.round(long * SR)), rms = (x, i) => Math.sqrt(x.slice(i, i + SR * .08).reduce((s, v) => s + v * v, 0) / (SR * .08))
  for (let at = a; at < out.length; at += hop) for (let j = 0; j < b - a && at + j < out.length; j++) out[at + j] += even[a + j] * Math.sin(Math.min(1, j / X, (b - a - j) / X) * Math.PI / 2) // every round grows out of the one before
  const g = rms(m, a + X) / rms(out, a + X), soft = t => t * t / (t + .5)
  return out.map((v, i) => { const k = Math.min(1, Math.max(0, (i - a) / X)); return (m[i] || 0) * Math.cos(k * Math.PI / 2) + v * g * 10 ** (-db * soft(Math.max(0, i - a) / SR) / 20) * ease(Math.min(1, (out.length - i) / (out.length * .6))) })
}
function swell(m) { // backwards, and growing evenly from nothing to full
  const b = m.slice().reverse(), n = b.length, env = new Float64Array(n); let e = 0
  for (let i = n - 1; i >= 0; i--) env[i] = e = Math.max(Math.abs(b[i]), e * .9995)
  let f = env[0]; return b.map((v, i) => { f += (env[i] - f) * .002; const x = i / n; return v / Math.max(f, .004) * 10 ** (-30 * (1 - x) / 20) * Math.min(1, i / 480, (n - 1 - i) / 96) })
}
function higher(m, semis) { // plays it faster, like the game does
  const r = 2 ** (semis / 12)
  return new Float64Array(Math.floor(m.length / r)).map((_, i) => { const x = i * r, n = Math.floor(x), f = x - n, a = m[n - 1] || 0, b = m[n] || 0, c = m[n + 1] || 0, d = m[n + 2] || 0; return b + f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))) / 2 })
}

function filter(m, [kind, hz, db = 0, q = .707]) { // the usual cookbook filters
  const A = 10 ** (db / 40), w = 2 * Math.PI * hz / SR, c = Math.cos(w), al = Math.sin(w) / 2 / q, r = 2 * Math.sqrt(A) * al
  const [b0, b1, b2, a0, a1, a2] = {
    high: [(1 + c) / 2, -1 - c, (1 + c) / 2, 1 + al, -2 * c, 1 - al], low: [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al, -2 * c, 1 - al],
    bell: [1 + al * A, -2 * c, 1 - al * A, 1 + al / A, -2 * c, 1 - al / A],
    shelf: [A * (A + 1 + (A - 1) * c + r), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - r), A + 1 - (A - 1) * c + r, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - r],
  }[kind]
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0
  return m.map(x => { const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; return y })
}

function fft(re, im) {
  const n = re.length
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]];[im[i], im[j]] = [im[j], im[i]] } }
  for (let l = 2; l <= n; l <<= 1) for (let k = 0; k < l / 2; k++) {
    const c = Math.cos(-2 * Math.PI * k / l), s = Math.sin(-2 * Math.PI * k / l)
    for (let p = k; p < n; p += l) { const q = p + l / 2, x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y }
  }
}
function unring(m, over) { // whistles above 1800 Hz go down to `over` dB above what is around them, only while they sound
  const N = 1024, H = 256, out = new Float64Array(m.length + 2 * N), win = i => .5 - .5 * Math.cos(2 * Math.PI * i / N), hz = i => i * SR / N; let was = null
  for (let s = -N; s < m.length; s += H) {
    const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = (m[s + i] || 0) * win(i)
    fft(re, im)
    const p = Array.from({ length: N / 2 + 1 }, (_, i) => 10 * Math.log10(re[i] ** 2 + im[i] ** 2 + 1e-12))
    let cut = p.map((v, i) => { if (hz(i) < 1800) return 0; const near = p.slice(Math.floor(i / 1.5), Math.ceil(i * 1.5) + 1).sort((a, b) => a - b); return Math.max(0, Math.min(15, v - near[near.length >> 1] - over)) })
    cut = cut.map((_, i) => Math.max(cut[i - 1] || 0, cut[i], cut[i + 1] || 0)); if (was) cut = cut.map((v, i) => (v + was[i]) / 2); was = cut
    for (let i = 0; i < N; i++) { const f = 10 ** (-cut[i <= N / 2 ? i : N - i] / 20); re[i] *= f; im[i] *= -f }
    fft(re, im) // backwards: the sign of im is already flipped
    for (let i = 0; i < N; i++) if (s + i >= 0) out[s + i] += re[i] / N * win(i) / 1.5
  }
  return out.slice(0, m.length)
}

function spectrum(m) { const N = 2 ** Math.ceil(Math.log2(m.length)), re = new Float64Array(N), im = new Float64Array(N); re.set(m); fft(re, im); return { N, p: re.subarray(0, N / 2).map((v, i) => v * v + im[i] ** 2) } }
const ear = f => { const q = f * f; return (12194 ** 2 * q * q / ((q + 20.6 ** 2) * Math.sqrt((q + 107.7 ** 2) * (q + 737.9 ** 2)) * (q + 12194 ** 2))) ** 2 * 1.584 } // A-weighting: how loud a pitch feels
function loudness(m) { // the loudest tenth of a second, the way ears hear it
  let top = 0; const L = SR * .1
  for (let s = 0; s === 0 || s < m.length - L; s += L / 4) { const { N, p } = spectrum(m.slice(s, s + L)); let e = 0; p.forEach((v, i) => { e += v * ear(i * SR / N) }); top = Math.max(top, 2 * e / N / L) }
  return 10 * Math.log10(top + 1e-12)
}
const sharp = m => { const { N, p } = spectrum(m); let a = 0, all = 0; p.forEach((v, i) => { const f = i * SR / N; all += v; if (f > 2000 && f < 6000) a += v }); return 10 * Math.log10(a / all) }
const peak = m => m.reduce((a, v) => Math.max(a, Math.abs(v)), 0)

const done = {}, LOUD = -21, GAP = SR * .06, all = [], cues = {}; let n = SR * .05
for (const [name, k] of Object.entries(KINDS)) {
  const pairs = chop(read(join(k.here ? 'tools' : from, k.file)), k).filter((_, i) => !k.skip?.includes(i + 1)).flatMap(t => k.slices ? pieces(t, k) : [t]).map((t, i) => {
    let u = k.eq.reduce(filter, t); if (k.squash) u = squash(u, k.squash); if (k.ring) u = unring(u, k.ring); u = k.swell ? swell(u) : k.slices ? u : snap(u, k.most); if (k.up) u = higher(u, k.up[i])
    if (k.crumbs) { // both equally loud
      const from = done[k.crumbs], c = from[i % from.length].slice(SR * .07), a = 10 ** ((LOUD - loudness(u)) / 20), b = 10 ** ((LOUD - loudness(c)) / 20), was = u
      u = new Float64Array(Math.max(u.length, c.length)).map((_, j) => (was[j] || 0) * a + (c[j] || 0) * b * Math.min(1, j / 480))
    }
    if (k.away) u = away(u, k.away)
    if (k.glide) u = u.map((v, j) => v * ease(Math.min(1, (u.length - j) / Math.min(u.length * .7, SR * k.glide))))
    const lift = x => { const g = Math.min(10 ** (((k.level ?? LOUD) - loudness(x)) / 20), .89 / peak(x)); return x.map(v => v * g) }
    return [lift(t), lift(u)]
  })
  done[name] = pairs.map(q => q[1]); cues[name] = pairs.map(([, u]) => { const c = [n / SR, u.length / SR]; all.push([n, u]); n += u.length + GAP; return c.map(v => +v.toFixed(4)) })
  console.log(`${name}: ${pairs.length} takes`); if (k.ring) console.log('  share of sharp sound (2-6 kHz) before -> after, dB: ' + pairs.map(([t, u]) => sharp(t).toFixed(0) + ' -> ' + sharp(u).toFixed(0)).join(', '))
  console.log('  loudness ' + pairs.map(([, u]) => loudness(u).toFixed(1)).join(' ') + ' | peak ' + pairs.map(([, u]) => peak(u).toFixed(2)).join(' '))
  if (listen) for (const [i, what] of [[0, 'before'], [1, 'after']]) { const g = pairs.flatMap(q => [...q[i], ...new Float64Array(SR * .35)]); writeFileSync(join(listen, `${name} ${what}.wav`), wav(g)) }
}
const strip = new Float64Array(n); for (const [at, u] of all) strip.set(u, at)
// mp3 adds some silence in front, and not every browser takes it off again: the game looks for the first loud sample and knows it should be here
const first = strip.findIndex(v => Math.abs(v) > .1) / SR
const run = (args, input) => execFileSync(FFMPEG, ['-hide_banner', '-loglevel', 'error', ...args], { input, maxBuffer: 1 << 26 })
const mp3 = run(['-i', 'pipe:0', '-c:a', 'libmp3lame', '-b:a', '128k', '-write_xing', '0', '-map_metadata', '-1', '-id3v2_version', '0', '-f', 'mp3', 'pipe:1'], wav(strip))
writeFileSync('sounds.js', `// The sounds of the game, made by tools/sounds.mjs. cues: [start, length] of every take, in seconds.\nwindow.SOUNDS = ${JSON.stringify({ first: +first.toFixed(5), cues, mp3: mp3.toString('base64') })};\n`)
console.log(`sounds.js: ${(n / SR).toFixed(1)} s, ${Math.round(mp3.length / 1024)} KB of mp3`)
