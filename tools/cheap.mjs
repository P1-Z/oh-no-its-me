// a cheap kill, in pictures: the ring around a new copy, smashing it too soon, and the two that come back
const ok = (c, m) => { console.log((c ? 'ok    ' : 'WRONG ') + m); if (!c) process.exitCode = 1 }
export default async p => {
  const n = p.opt.name ?? 'cheap', ff = s => p.eval(`(()=>{for(let i=0;i<${Math.round(s * 120)};i++)game.advance(1/120);game.draw()})()`), shot = async k => { await p.wait(60); await p.shot(n + '-' + k) }
  await p.eval(`(async()=>{await document.fonts.ready;window.requestAnimationFrame=()=>1})()`); await p.wait(120)
  const star = () => p.eval(`(()=>{const r=game.run;r.p.x=r.star.x;r.p.y=r.star.y;r.p.vx=r.p.vy=0;r.rec.push(r.p.x,r.p.y,0);game.advance(1/60)})()`)
  await p.eval(`game.begin(12345,'free');game.playWithBot({react:9});game.run.score=12;(()=>{const r=game.run,a=r.star,n=70;for(let i=1;i<n;i++)r.rec.push(500+(a.x-500)*i/n,560+(a.y-560)*i/n+Math.sin(i/n*3)*60,0)})();1`); await ff(.7)
  await star(); await p.eval(`Object.assign(game.run.p,{x:300,y:760});1`); await ff(1.6); await shot('ring')
  await p.eval(`(()=>{const r=game.run,o=Core.copyAt(r.copies[0],r.t,{});Object.assign(r.p,{x:o.x-40,y:o.y,safe:.1})})()`); const a = await p.eval('game.run.score'); await ff(.12); await shot('too-soon'); ok(await p.eval('game.run.copies.length') === 0 && await p.eval('game.run.score') === a, 'smashed too soon: no point')
  await ff(.5); await star(); await p.eval(`Object.assign(game.run.p,{x:500,y:880});1`); await ff(.3); ok(await p.eval('game.run.copies.length') === 2, 'the next star brings two'); await shot('two'); await ff(1); await shot('two-later')
}
