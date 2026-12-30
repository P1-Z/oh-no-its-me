// pictures of every holiday theme, on the menu, in a run and right after a smash: tools/drive.mjs tools/themes.mjs [--only=halloween,easter --at=menu,play,pop --name=]
export default async p => {
  await p.eval(`document.fonts.ready.then(()=>{window.requestAnimationFrame=()=>0;return 1})`); const ff = n => p.eval(`(()=>{for(let i=0;i<${n};i++)game.advance(1/60)})()`), at = (p.opt.at ?? 'menu,play').split(',')
  for (const n of (p.opt.only ?? 'newyear,hanukkah,christmas,july4,oktoberfest,halloween,valentine,easter').split(',')) {
    await p.eval(`(async()=>{location.hash='try-play-${n}';await new Promise(r=>setTimeout(r,150));home.click();return 1})()`)
    if (at.includes('menu')) { await ff(70); await p.eval('game.draw()'); await p.shot((p.opt.name ?? 'theme') + '-' + n + '-menu') }
    if (at.some(q => q !== 'menu')) await p.eval(`(()=>{let seed=3;do{game.begin(++seed,'free');game.playWithBot({react:.05});for(let i=0;i<4000&&game.phase==='play'&&game.run.score<4;i++)game.advance(1/60)}while(game.phase!=='play'&&seed<50)})()`)
    if (at.includes('play')) { await ff(40); await p.eval('game.draw()'); await p.shot((p.opt.name ?? 'theme') + '-' + n + '-play') }
    if (at.includes('pop')) { await p.eval(`(()=>{const c=game.run.copies[0];game.run.events.push({type:'pop',x:520,y:470,dx:.9,dy:-.3,count:1,copy:c});game.advance(1/60);game.run.events.push({type:'pop',x:300,y:300,dx:-.7,dy:-.5,count:1,copy:c});game.advance(1/60);game.run.events.push({type:'pop',x:690,y:760,dx:.6,dy:.6,count:1,copy:c})})()`); for (const [j, f] of [12, 45, 150].entries()) { await ff(f); await p.eval('game.draw()'); await p.shot((p.opt.name ?? 'theme') + '-' + n + '-pop' + (j || '')) } }
    console.log('ok    ' + n + ' ' + await p.eval('game.phase'))
  }
}
