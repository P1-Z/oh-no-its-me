// the drawn keys under the paper on the menu: there with a mouse, gone in a run and on phones, never on top of anything
const ok = (c, m) => { console.log((c ? 'ok    ' : 'WRONG ') + m); if (!c) process.exitCode = 1 }
export default async p => {
  const size = async (w, h) => { await p.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false }); await p.wait(150) }
  await p.eval(`(async()=>{window.fetch=async()=>({ok:true,json:async()=>({top:[{name:'WWWWWWWWWWWW',score:188},{name:'bearo',score:77},{name:'yy',score:67}],day:null})});await game.askTop()})()`) // the scoreboard names push the title down
  const shown = () => p.eval(`!document.getElementById('guide').hidden`), how = () => p.eval(`document.getElementById('how').textContent`)
  for (const [w, h, want] of [[1463, 700, 1], [1463, 823, 1], [1920, 950, 1], [2560, 1300, 1], [1366, 640, 1], [1280, 620, 1], [1280, 600, 0], [1024, 768, 1], [920, 700, 1], [900, 700, 0], [1200, 520, 0], [731, 823, 0]]) {
    await size(w, h); const on = await shown()
    ok(on === !!want && !!(await how()) === !want, `${w}x${h}: ${want ? 'keys' : 'the line of text instead'}`)
    if (on) { const bad = await p.eval(`(()=>{const box=e=>e.getBoundingClientRect(),kids=[...guide.children].map(box),v=game.view,out=[];for(const r of kids){if(r.left<4||r.right>innerWidth-4||r.bottom>innerHeight-4)out.push('off screen');if(r.top<v.y+v.s+8)out.push('on the paper');for(const q of document.querySelectorAll('#title h1,#pitch,#title button,#about')){const z=document.createRange();z.selectNodeContents(q);for(const b of q.id==='pitch'?z.getClientRects():[box(q)])if(b.width&&r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top)out.push('on '+(q.id||q.tagName))}}return [...new Set(out)].join()})()`); ok(!bad, `${w}x${h}: nothing in the way ${bad}`) }
    await p.shot(`guide-${w}x${h}`)
  }
  await size(1463, 700); const down = k => p.eval(`document.querySelector('#guide [data-k=${k}]').classList.contains('down')`)
  await p.key('KeyW', 'w', 'keyDown'); ok(await down('KeyW'), 'W goes down with yours'); await p.key('KeyW', 'w', 'keyUp'); ok(!await down('KeyW'), 'and up again')
  await p.key('ArrowLeft', 'ArrowLeft', 'keyDown'); await p.key('Space', ' '); ok(await p.eval('game.phase') === 'play' && !await shown(), 'Space starts a run and the keys are gone')
  const s = await p.eval('game.view.s'); ok(s === 620, 'the paper is as big as before in a run: ' + s); await p.key('ArrowLeft', 'ArrowLeft', 'keyUp')
  // what the guide says is true: every way to walk and to dash
  const go = async (code, key) => { await p.eval(`game.begin(5,'free')`); const a = await p.eval('[game.run.p.x,game.run.p.y]'); await p.key(code, key, 'keyDown'); await p.wait(220); await p.key(code, key, 'keyUp'); const b = await p.eval('[game.run.p.x,game.run.p.y]'); return [b[0] - a[0], b[1] - a[1]] }
  for (const [code, key, i, sign] of [['KeyW', 'w', 1, -1], ['KeyA', 'a', 0, -1], ['KeyS', 's', 1, 1], ['KeyD', 'd', 0, 1], ['ArrowUp', 'ArrowUp', 1, -1], ['ArrowLeft', 'ArrowLeft', 0, -1], ['ArrowDown', 'ArrowDown', 1, 1], ['ArrowRight', 'ArrowRight', 0, 1]]) { const d = await go(code, key); ok(d[i] * sign > 15 && Math.abs(d[1 - i]) < 2, code + ' walks ' + d.map(Math.round)) }
  for (const button of ['left', 'right']) { await p.eval(`game.begin(5,'free')`); await p.mouse('mouseMoved', 900, 350); await p.wait(60); const q = { x: 900, y: 350, button, clickCount: 1 }; await p.send('Input.dispatchMouseEvent', { type: 'mousePressed', ...q }); await p.wait(120); const c = await p.eval('game.run.charge'); await p.send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...q }); ok(c < .9, `the ${button} mouse button dashes`) }
  await p.eval(`game.begin(5,'free')`); await p.key('KeyD', 'd', 'keyDown'); await p.key('Space', ' '); await p.wait(120); ok(await p.eval('game.run.charge') < .9, 'Space dashes'); await p.key('KeyD', 'd', 'keyUp')
  await p.key('Escape'); await p.eval(`document.getElementById('quit').click()`); ok(await shown(), 'back on the menu')
  await p.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await p.touch('touchStart', [[30, 300]]); await p.touch('touchEnd', []); await p.wait(80); ok(!await shown() && /thumb/.test(await how()), 'a finger on the screen: gone')
}
