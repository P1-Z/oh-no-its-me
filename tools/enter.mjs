// Play: the menu slides off and a blob of ink bursts open. Pictures of it standing still at a few moments, then: can you play right away, and is nothing left behind
const ok = (c, m) => { console.log((c ? 'ok    ' : 'WRONG ') + m); if (!c) process.exitCode = 1 }
export default async p => {
  const n = p.opt.name ?? 'enter', day = !!p.opt.day
  await p.eval(`(async()=>{window.fetch=async()=>({ok:true,json:async()=>({top:[{name:'bearo',score:77},{name:'yy',score:67},{name:'777.a',score:24}],day:null})});await game.askTop();await document.fonts.ready})()`)
  await p.eval(`for(let i=0;i<400;i++)game.advance(1/60);1`); await p.wait(80)
  const press = async () => { if (day) { await p.eval('today.click()'); await p.wait(150) } await p.eval(`document.getElementById('${day ? 'dayplay' : 'play'}').click()`) }
  await p.eval(`window.raf=requestAnimationFrame;window.requestAnimationFrame=f=>{window.held=f;return 1};1`); await p.wait(80)
  await p.shot(n + '-0'); await press()
  let at = 0
  for (const t of [.05, .1, .16, .22, .3, .38, .46, .54]) {
    await p.eval(`for(let i=0;i<${Math.round((t - at) * 100)};i++)game.advance(.01);game.draw();document.getAnimations().forEach(a=>{a.pause();a.currentTime=${t * 1000}});1`); at = t; await p.wait(40); await p.shot(`${n}-${Math.round(t * 100)}`)
  }
  await p.eval(`document.getAnimations().forEach(a=>a.play());window.requestAnimationFrame=window.raf;held(performance.now());1`); await p.wait(700)
  const gone = () => p.eval(`!game.door&&!document.querySelector('.leave,.enter')&&!document.getElementById('title').style.length&&document.getAnimations().length===0`)
  ok(await p.eval('game.phase') === 'play' && await gone(), 'in the run, nothing left behind')
  const home = async () => { await p.eval(`game.phase==='play'&&dispatchEvent(new Event('blur'));document.getElementById('quit').click()`); await p.wait(60) }
  const boxes = () => p.eval(`JSON.stringify([...document.querySelectorAll('#title>*,#guide,#about')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)}))`)
  await home(); const a = await boxes(); await press(); await p.wait(900); await home(); ok(a === await boxes() && await gone(), 'the menu is where it was after coming back')
  await press(); const len = await p.eval(`(async()=>{const t=performance.now();while(game.door&&performance.now()-t<3000)await new Promise(requestAnimationFrame);return performance.now()-t})()`); ok(len < 700, `takes ${Math.round(len)} ms`); await home()
  await press(); await p.key('KeyD', 'd', 'keyDown'); await p.wait(150); const x = await p.eval('[game.run.p.x,!!game.door]'); await p.key('KeyD', 'd', 'keyUp'); ok(x[0] > 510 && x[1], 'you can walk while it still opens: ' + x); await home()
  await press(); await p.key('Escape'); ok(await p.eval('game.phase') === 'pause' && await gone(), 'Esc in the middle of it: pause, and it is done'); await home()
  await press(); await p.eval(`dispatchEvent(new Event('resize'))`); ok(await gone(), 'turning the screen in the middle of it'); await home()
  await p.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await press(); ok(await p.eval(`game.phase==='play'&&!game.door`), 'asked for less motion: straight in')
}
