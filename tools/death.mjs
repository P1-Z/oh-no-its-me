// pictures of dying: the touch, the swelling, the burst in your own color, and the last screen
export default async p => {
  const n = p.opt.name ?? 'death', only = p.opt.only, ff = (f, until = 'false') => p.eval(`(()=>{for(let i=0;i<${f}&&!(${until});i++)game.advance(1/60)})()`)
  await p.eval('document.fonts.ready.then(()=>1)'); await p.eval(`window.requestAnimationFrame=()=>0; Object.assign(game.wear,{you:'${p.opt.you ?? ''}',color:'${p.opt.color ?? ''}'}); game.begin(12345,'free'); game.playWithBot({react:.05}); 1`)
  await ff(9000, `game.run.score>=${p.opt.score ?? 12}||game.phase!=="play"`); await p.eval('game.playWithBot({react:9}); 1'); await ff(9000, 'game.phase!=="play"')
  for (const [k, f] of [['1touch', 8], ['2swell', 31], ['3burst', 10], ['4fly', 8], ['5land', 35], ['6over', 100]]) { await ff(f); await p.eval('game.draw()'); if (!only || only.split(',').includes(k)) await p.shot(n + '-' + k) }
  console.log(n, await p.eval('game.phase'))
}
