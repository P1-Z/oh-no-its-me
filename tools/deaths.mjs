// how you burst on every holiday, in the dark (purim has no death of its own: that is an ordinary day): tools/drive.mjs tools/deaths.mjs [--only=christmas,july4 --mode=play --at=.12,.5,1.6 --over=1 --name= --seed=]
export default async p => {
  const names = (p.opt.only ?? 'purim,july4,christmas,oktoberfest,halloween,hanukkah,newyear,easter').split(','), at = (p.opt.at ?? '.12,.5,1.6').split(',').map(Number), ff = (f, u = 'false') => p.eval(`(()=>{for(let i=0;i<${f}&&!(${u});i++)game.advance(1/60)})()`)
  await p.eval(`document.fonts.ready.then(()=>{window.requestAnimationFrame=()=>0;return 1})`)
  for (const n of names) {
    await p.eval(`(async()=>{location.hash='try-${p.opt.mode ?? 'play'}-${n}';await new Promise(r=>setTimeout(r,120));home.click();if('${p.opt.mode ?? 'play'}'!=='play'){today.click();await new Promise(r=>setTimeout(r,120));dayplay.click()}let seed=${+(p.opt.seed ?? 7)};do{game.begin(++seed,'${p.opt.mode && p.opt.mode !== 'play' ? 'today' : 'free'}');game.playWithBot({react:.05});let i=0;while(game.phase==='play'&&game.run.score<6&&i++<4000)game.advance(1/60)}while(game.phase!=='play'&&seed<60);game.playWithBot({react:9});return 1})()`)
    await ff(9000, 'game.phase!=="play"'); if (p.opt.swell) { await ff(36); await p.eval('game.draw()'); await p.shot((p.opt.name ?? 'dead') + '-' + n + '-0'); await ff(9) } else await ff(45)
    let t = 0; for (const [i, to] of at.entries()) { await ff(Math.round((to - t) * 60)); t = to; await p.eval('game.draw()'); await p.shot(`${p.opt.name ?? 'dead'}-${n}-${i + 1}`) }
    if (p.opt.over) { await ff(400, 'game.phase==="over"'); await ff(70); await p.eval('claim.hidden=true;game.draw()'); await p.shot((p.opt.name ?? 'dead') + '-' + n + '-over') }
    console.log('ok    ' + n + ' ' + await p.eval('game.phase'))
  }
}
