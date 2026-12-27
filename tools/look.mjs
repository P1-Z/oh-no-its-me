// pictures of every screen; the bot's play is fast-forwarded
export default async p => {
  const n = p.opt.name ?? 'd', only = p.opt.only
  const ff = (sec, until = 'false') => p.eval(`(()=>{for(let i=0;i<${sec}*60&&!(${until});i++)game.advance(1/60)})()`)
  const shot = async k => { if (!only || only.split(',').includes(k)) await p.shot(n + '-' + k) }
  await p.eval(`document.fonts.ready.then(()=>1)`); await ff(3); await p.wait(60); await shot('title')
  await p.eval(`game.begin(12345,'free'); 1`); await ff(.4); await p.wait(60); await shot('start')
  await p.eval(`game.playWithBot({react:.05}); 1`)
  await ff(60, `game.run.score>=23||game.phase!=='play'`); await ff(.4); await p.wait(60); await shot('play')
  await p.eval(`game.playWithBot({react:9}); 1`)
  await ff(120, `game.phase!=='play'`); await ff(.35); await p.wait(60); await shot('dying'); await ff(2); await p.wait(60); await shot('over')
  console.log(n, await p.eval(`JSON.stringify([game.phase, game.run.score, document.body.className, document.getElementById('line').textContent])`))
}
