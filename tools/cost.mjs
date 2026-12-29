// how much work one frame is, in ms, and which functions eat it: tools/drive.mjs tools/cost.mjs [--hash=try-play-easter] [--top=8] [--only=12-copies] [--slow=5 --touch=1 --w=390 --h=844 --dpr=2]. The screen is not in it: for real frame rates see speed.mjs
export default async p => {
  await p.eval(`(async()=>{await document.fonts.ready;window.raf=requestAnimationFrame;window.requestAnimationFrame=()=>1;window.Math.random=(a=>()=>{a=a*16807%2147483647;return a/2147483647})(77)})()`); await p.wait(120)
  await p.send('Profiler.enable'); await p.send('Profiler.setSamplingInterval', { interval: 200 })
  const setup = {
    'menu': `document.getElementById('quit').click();for(let i=0;i<900;i++)game.advance(1/60)`,
    'start of a run': `game.begin(12345,'free');game.playWithBot({react:.05})`,
    '12 copies': `let s=0;do{game.begin(++s,'free');game.playWithBot({react:.04});for(let i=0;i<6000&&game.phase==='play'&&game.run.copies.length<12;i++)game.advance(1/60)}while((game.phase!=='play'||game.run.copies.length<12)&&s<12)`,
    'a long walk': `game.begin(12345,'free');const r=game.run;for(let i=0;i<1500;i++){const a=i*.05,q=250+150*Math.sin(i*.013);r.rec.push(500+Math.cos(a)*q,500+Math.sin(a)*q,i%90<8?1:0)}`,
  }
  for (const [name, code] of Object.entries(setup)) {
    if (p.opt.only && !p.opt.only.split(",").includes(name.replaceAll(" ", "-"))) continue
    await p.eval(`(()=>{let a=77;Math.random=()=>{a=a*16807%2147483647;return a/2147483647};${code}})()`); const slow = rate => p.opt.slow && p.send('Emulation.setCPUThrottlingRate', { rate }) // --slow=5: about a middling phone
    await slow(+p.opt.slow); await p.send('Profiler.start')
    const r = await p.eval(`(()=>{const a=[],b=[];for(let i=0;i<150;i++){if(game.phase!=='play'&&game.phase!=='title')break;const t=performance.now();game.advance(1/165);const u=performance.now();game.draw();const v=performance.now();a.push(u-t);b.push(v-u)}const m=q=>{q.sort((x,y)=>x-y);return [q.reduce((x,y)=>x+y,0)/q.length,q[Math.floor(q.length*.95)]].map(x=>x.toFixed(2)).join(' / ')};return a.length+' frames, copies '+game.run.copies.length+', walk '+game.run.rec.length/3+' | rules avg / slow 5%: '+m(a)+' ms | drawing: '+m(b)+' ms'})()`)
    await slow(1); const { profile } = await p.send('Profiler.stop'), own = {}, by = Object.fromEntries(profile.nodes.map(n => [n.id, n])); profile.samples.forEach((id, i) => { const c = by[id].callFrame, k = (c.functionName || '(' + c.url.split('/').pop().split('?')[0] + ':' + (c.lineNumber + 1) + ')'); own[k] = (own[k] ?? 0) + profile.timeDeltas[i] })
    const all = Object.entries(own).filter(([k]) => !/^\((idle|program|root)/.test(k)), sum = all.reduce((a, [, v]) => a + v, 0)
    console.log(name.padEnd(16) + r + '\n    ' + all.sort((a, b) => b[1] - a[1]).slice(0, +(p.opt.top ?? 9)).map(([k, v]) => k + ' ' + Math.round(v / sum * 100) + '%').join(', '))
  }
}
