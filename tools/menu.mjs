// phone only: menu, how to play, pause, restart, thumb ring
const ok = (c, m) => { console.log((c ? 'ok    ' : 'WRONG ') + m); if (!c) process.exitCode = 1 }
export default async p => {
  const n = p.opt.name ?? 'phone', tap = async id => { const [x, y] = await p.at(id); await p.touch('touchStart', [[x, y]]); await p.touch('touchEnd', []); await p.wait(60) }, ph = () => p.eval('game.phase'), shown = id => p.eval(`!document.getElementById('${id}').hidden`)
  await p.eval(`(()=>{for(let i=0;i<200;i++)game.advance(1/60)})()`); await p.wait(60); await p.shot(n + '-menu')
  await tap('howto'); ok(await shown('help'), 'How to play opens'); await p.shot(n + '-help')
  const fit = await p.eval(`(()=>{const h=document.getElementById('help'),b=document.getElementById('gotit').getBoundingClientRect();return [h.scrollHeight<=h.clientHeight+1,b.bottom<=innerHeight]})()`); ok(fit[0] && fit[1], 'the card fits the screen')
  await tap('gotit'); ok(!await shown('help') && await ph() === 'title', 'Got it closes it')
  await tap('play'); ok(await ph() === 'play' && await shown('hold') && await shown('dash'), 'Play shows the pause and Dash buttons')
  await p.touch('touchStart', [[p.W * .25, p.H * .85]]); await p.touch('touchMove', [[p.W * .25 + 30, p.H * .85 - 25]]); await p.wait(250); await p.shot(n + '-thumb'); await p.touch('touchEnd', [])
  await tap('hold'); ok(await ph() === 'pause', 'pause button'); await p.shot(n + '-pause'); const t = await p.eval('game.run.t')
  await tap('resume'); await p.wait(100); ok(await ph() === 'play' && await p.eval('game.run.t') >= t, 'Keep going')
  await tap('hold'); await tap('restart'); ok(await ph() === 'play' && await p.eval('game.run.t') < .3, 'Restart')
  await tap('hold'); await tap('quit'); ok(await ph() === 'title', 'Menu')
  const off = await p.eval(`[...document.querySelectorAll('button')].filter(b=>b.offsetParent!==null).filter(b=>{const r=b.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight||r.height<44}).map(b=>b.id)`); ok(!off.length, 'every menu button is on screen and big enough to tap ' + off)
}
