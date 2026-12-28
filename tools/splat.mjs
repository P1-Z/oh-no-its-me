// pictures of a dash through a copy (the splatter flying, then landed), the dress-up screen and a new prize
export default async p => {
  const n = p.opt.name ?? 'splat', only = p.opt.only, shot = async k => { if (!only || only.split(',').includes(k)) await p.shot(n + '-' + k) }
  const ff = (f, until = 'false') => p.eval(`(()=>{for(let i=0;i<${f}&&!(${until});i++)game.advance(1/60)})()`)
  await p.eval('document.fonts.ready.then(()=>1)'); await p.eval(`window.requestAnimationFrame=()=>0; Object.assign(game.wear,{you:'${p.opt.you ?? ''}',copy:'${p.opt.copy ?? ''}',color:'${p.opt.color ?? ''}'}); game.begin(12345,'free'); game.playWithBot({react:.05}); 1`)
  await ff(6000, 'game.run.pops>0||game.phase!=="play"')
  for (const [k, f] of [['hit', 1], ['fly', 6], ['land', 40]]) { await ff(f); await p.eval('game.draw()'); await shot(k) }
  await ff(6000, 'game.run.score>=19||game.phase!=="play"'); await p.eval('game.draw()'); await shot('mess')
  await p.eval('game.playWithBot({react:9}); 1'); await ff(9000, 'game.phase==="over"'); await ff(90); await p.eval('game.draw()'); await p.wait(1100); await shot('prize')
  console.log(await p.eval(`JSON.stringify([game.phase,game.run.pops,localStorage['onim.got'],prizename.textContent])`))
  await p.eval('prize.click()'); await shot('you'); await p.eval('ascopy.click()'); await shot('copy')
}
