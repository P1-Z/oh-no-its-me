// today's list, against a local record server (see attack.mjs there): a run on today's twist, the name card, the list on the card
const ok = (c, m) => { console.log((c ? 'ok    ' : 'WRONG ') + m); if (!c) process.exitCode = 1 }
export default async p => {
  const n = p.opt.name ?? 'dayrec', api = p.opt.api ?? 'http://127.0.0.1:8798', txt = id => p.eval(`document.getElementById('${id}').textContent`)
  const until = async (f, m) => { for (let i = 0; i < 50; i++) { if (await p.eval(f)) return true; await p.wait(100) } console.log('waited for nothing:', m); return false }
  if (!(await p.eval('document.documentElement.innerHTML')).includes("'" + api + "'")) throw new Error('this page talks to another server')
  const set = l => fetch(api + '/set?list=day', { method: 'POST', headers: { authorization: 'Bearer ' + p.opt.key }, body: JSON.stringify(l) }).then(r => r.json())
  await p.eval('document.fonts.ready.then(()=>1)'); await set([]); const was = JSON.stringify((await (await fetch(api + '/top')).json()).top)
  await p.eval(`document.getElementById('today').click();1`); await p.wait(600); ok(/Nobody/.test(await txt('daytop')), 'empty: ' + await txt('daytop')); await p.shot(n + '-empty')
  await p.eval(`document.getElementById('dayplay').click();1`); await p.wait(100)
  await p.eval(`(()=>{game.playWithBot({react:.05});let i=0;while(game.phase==='play'&&game.run.score<7&&i++<20000)game.advance(1/60);game.playWithBot({react:9});i=0;while(game.phase!=='over'&&i++<20000)game.advance(1/60);return 1})()`)
  ok(await until(`!document.getElementById('claim').hidden`, 'name card'), 'asks for a name: ' + await txt('claimhead')); await p.shot(n + '-claim')
  await p.eval(`myname.value='tester';claimform.requestSubmit();1`); ok(await until(`document.getElementById('claim').hidden`, 'saved'), 'saved: ' + await txt('note'))
  const now = await (await fetch(api + '/top')).json(); ok(now.day.top[0]?.name === 'tester' && JSON.stringify(now.top) === was, "only today's list changed: " + JSON.stringify(now))
  await set([{ name: 'WWWWWWWWWWWW', score: 188 }, { name: 'MMMMMMMMMMMM', score: 187 }, { name: 'WMWMWMWMWMWM', score: 186 }, { name: 'MWMWMWMWMWMW', score: 185 }, { name: 'tester', score: 9 }])
  await p.eval(`document.getElementById('home').click();document.getElementById('today').click();1`); await p.wait(700)
  ok(await p.eval(`(()=>{const c=document.querySelector('.card.today'),r=c.getBoundingClientRect(),s=document.getElementById('daycard');return s.scrollHeight<=s.clientHeight+1&&r.top>=0&&r.bottom<=innerHeight&&c.scrollWidth<=c.clientWidth+1})()`), 'long names fit: ' + await txt('daytop')); await p.shot(n + '-list')
  await set([])
}
