// pictures of a holiday firework and the paper that falls after it: tools/drive.mjs tools/party.mjs --try=bombs-july4 [--name= --show=1 for the second kind of burst]
export default async p => {
  await p.eval(`(async()=>{await document.fonts.ready;location.hash='try-${p.opt.try ?? 'bombs-july4'}';await new Promise(r=>setTimeout(r,250));home.click();today.click();await new Promise(r=>setTimeout(r,300));return 1})()`); await p.shot((p.opt.name ?? 'party') + '-0card')
  await p.eval(`(()=>{dayplay.click();window.requestAnimationFrame=()=>0;let seed=2;do{game.begin(++seed,'today');game.playWithBot({react:.05});for(let i=0;i<900&&game.run.score<5&&game.phase==='play';i++)game.advance(1/60)}while(game.phase!=='play'&&seed<40);return 1})()`); await p.wait(80)
  if (p.opt.show) await p.eval(`game.run.events.push({type:'blast',x:-900,y:-900,r:265});for(let i=0;i<200;i++)game.advance(1/60);1`)
  await p.eval(`game.run.events.push({type:'blast',x:470,y:430,r:265});1`)
  let t = 0, n = 0; for (const to of [.1, .3, .6, 1, 1.7, 3.6]) { await p.eval(`for(let i=0;i<${Math.round((to - t) * 120)};i++)game.advance(1/120);game.draw();1`); t = to; await p.shot((p.opt.name ?? 'party') + '-' + ++n) }
  console.log(await p.eval('JSON.stringify([game.phase,game.run.score])'))
}
