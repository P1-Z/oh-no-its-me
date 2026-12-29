// the daily twists: their card, a bot playing each one, both ways to die, and pictures of all of it
const ok = (c, m) => { console.log((c ? 'ok    ' : 'WRONG ') + m); if (!c) process.exitCode = 1 }
export default async p => {
  const n = p.opt.name ?? 'day'
  await p.eval('document.fonts.ready.then(()=>1)')
  for (const mode of ['bombs', 'dark', 'ice']) {
    await p.eval(`location.hash='try-${mode}';1`); await p.wait(250)
    ok(await p.eval(`document.getElementById('twist').textContent.length>2`), mode + ': the button says ' + await p.eval(`document.getElementById('today').textContent`))
    await p.shot(`${n}-${mode}-menu`)
    await p.eval(`document.getElementById('today').click();1`); await p.wait(300)
    const box = await p.eval(`(()=>{const c=document.querySelector('.card.today'),r=c.getBoundingClientRect(),s=document.getElementById('daycard');return {fits:s.scrollHeight<=s.clientHeight+1&&r.top>=0&&r.bottom<=innerHeight,off:Math.round((r.left+r.right-innerWidth)/2),top:Math.round(r.top),bottom:Math.round(r.bottom),h:innerHeight}})()`)
    ok(box.fits && Math.abs(box.off) <= 1, `${mode}: the card fits and is in the middle ${JSON.stringify(box)}`); await p.shot(`${n}-${mode}-card`)
    await p.eval(`document.getElementById('dayplay').click();1`); await p.wait(150)
    await p.wait(700); ok(await p.eval(`game.phase==='play'&&game.run.mode==='${mode}'&&getComputedStyle(document.getElementById('daycard')).display==='none'`), mode + ': plays, and the card is gone')
    await p.eval(`(()=>{game.playWithBot({react:.05});let i=0;while(game.phase==='play'&&i++<1500&&!(i>700&&(game.run.mode!=='bombs'||game.run.bombs.some(b=>b.at-game.run.t<.5))))game.advance(1/60);return 1})()`); await p.wait(60)
    await p.shot(`${n}-${mode}-play`)
    if (mode === 'bombs') { await p.eval(`(()=>{let i=0;while(game.phase==='play'&&!game.run.bombs.some(b=>b.went)&&i++<900)game.advance(1/60);game.advance(1/20);return 1})()`); await p.shot(`${n}-${mode}-wave`) }
    await p.eval(`(()=>{game.playWithBot({react:9});let i=0;while(game.phase!=='over'&&i++<9000)game.advance(1/60);return 1})()`); await p.wait(300)
    ok(await p.eval(`game.phase==='over'`), `${mode}: ends with ${await p.eval(`document.getElementById('points').textContent+' | '+document.getElementById('line').textContent+' | '+document.getElementById('stats').textContent`)}`)
    await p.shot(`${n}-${mode}-over`)
    await p.eval(`document.getElementById('home').click();1`); await p.wait(150)
  }
}
