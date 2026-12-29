// pictures of one bomb: the circle filling up, the blast, and what it leaves on the paper
export default async p => {
  await p.eval(`document.fonts.ready.then(()=>1)`)
  // a run where some copies stand inside a circle; found by letting the bot play
  await p.eval(`(()=>{for(let seed=1;seed<60;seed++){location.hash='try-bombs';document.getElementById('today').click();document.getElementById('dayplay').click();const r=game.run;game.playWithBot({react:.05});let i=0;while(game.phase==='play'&&i++<2400){game.advance(1/60);const b=game.run.bombs.find(b=>!b.went&&b.at-game.run.t<.5&&b.n>3);if(b&&game.run.copies.length>2)return 1}}return 0})()`).catch(e => console.log(e.message))
  const snap = async n => { await p.eval('game.draw();1'); await p.shot((p.opt.name ?? 'boom') + '-' + n) }
  await p.eval(`window.requestAnimationFrame=()=>0;1`); await p.wait(80)
  await snap('1-fills')
  await p.eval(`(()=>{const n=()=>game.run.events.filter(e=>e.type==='blast').length,had=n();let i=0;while(game.phase==='play'&&n()===had&&i++<600)game.advance(1/120);return 1})()`)
  let t = 0; for (const [n, to] of [['2', .04], ['3', .12], ['4', .24], ['5', .45], ['6', .7], ['7-mark', 1.5]]) { await p.eval(`for(let i=0;i<${Math.round((to - t) * 120)};i++)game.advance(1/120);1`); t = to; await snap(n) }
  await p.eval(`(()=>{let i=0;while(game.phase==='play'&&i++<900)game.advance(1/60);return 1})()`); await snap('8-later')
  console.log(await p.eval('JSON.stringify([game.phase,game.run.score,game.run.dropped])'))
}
