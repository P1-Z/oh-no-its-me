// the game in a locked-down frame (no storage, no downloads), over http from tools/serve.mjs:
// plays a known level by mouse, runs back into its own copies, then presses Challenge a friend.
import { createRequire } from 'node:module'; import { resolve } from 'node:path'
const { newRun, step, makeBot } = createRequire(import.meta.url)(resolve('core.js'))
export default async p => {
  const s = newRun(12345), b = makeBot({ react: .05 }), stars = [[s.star.x, s.star.y]]
  while (stars.length < 2) { step(s, b(s)); if (s.stars === stars.length) stars.push([s.star.x, s.star.y]) }
  const go = ([x, y]) => p.mouse('mouseMoved', 421.5 + x * .62, 40 + y * .62) // the paper at 1463x700
  await p.wait(1200); await p.click(1250, 290); await p.wait(200); await go([500, 500]); await p.wait(100)
  for (let i = 0; i < 7; i++) { await go(stars[i % 2]); await p.wait(1500) }
  await p.wait(500); await p.shot('frame-end'); await p.click(1252, 358); await p.wait(300); await p.shot('frame-dare')
}
