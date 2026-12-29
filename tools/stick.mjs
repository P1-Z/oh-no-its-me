// the joystick on a phone, big: pushed four ways, a little, on a dash, letting go; then what one frame of it costs
export default async p => {
  const n = p.opt.name ?? 'stick', shot = async k => { const r = await p.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 500, width: 260, height: 260, scale: 2 } }); (await import('node:fs')).writeFileSync(`tools/shots/${n}-${k}.png`, Buffer.from(r.data, 'base64')) }
  await p.eval(`document.fonts.ready.then(()=>1)`); await p.eval(`document.getElementById('play').click()`); await p.wait(900)
  const X = 130, Y = 630; await p.touch('touchStart', [[X, Y]]); await p.wait(400); await shot('still')
  for (const [k, dx, dy] of [['right', 34, 0], ['up', 0, -34], ['left-down', -26, 26], ['little', 14, -6]]) { await p.touch('touchMove', [[X + dx, Y + dy]]); await p.wait(450); await shot(k) }
  await p.touch('touchMove', [[X + 30, Y - 20]]); await p.wait(300); await p.eval(`dispatchEvent(new KeyboardEvent('keydown',{code:'Space',bubbles:true}))`); await p.wait(50); await shot('dash')
  const a = await p.eval('game.run.p.x'); await p.touch('touchEnd', []); await p.wait(70); await shot('let-go'); await p.wait(400); await shot('gone'); console.log(await p.eval('game.phase'), 'walked', Math.round(a))
}
