// the picture you save, for every holiday (none is an ordinary day): tools/drive.mjs tools/poster.mjs [--only=none,newyear --score=9 --seed= --mode=play|bombs|dark|ice]. They lie in tools/shots as poster-<holiday>.png
import { writeFileSync } from 'node:fs'
export default async p => {
  const mode = p.opt.mode ?? 'play'; await p.eval(`document.fonts.ready.then(()=>{window.requestAnimationFrame=()=>0;return 1})`)
  for (const n of (p.opt.only ?? 'none,newyear,valentine,easter,july4,oktoberfest,halloween,hanukkah,christmas').split(',')) {
    const b = await p.eval(`(async()=>{location.hash='try-${mode}-${n}';await new Promise(r=>setTimeout(r,120));home.click();if('${mode}'!=='play'){today.click();await new Promise(r=>setTimeout(r,120));dayplay.click()}let seed=${+(p.opt.seed ?? 7)};do{game.begin(++seed,'${mode === 'play' ? 'free' : 'today'}');game.playWithBot({react:.05});let i=0;while(game.phase==='play'&&game.run.score<${+(p.opt.score ?? 9)}&&i++<9000)game.advance(1/60)}while(game.phase!=='play'&&seed<90);
      game.playWithBot({react:9});for(let i=0;i<9000&&game.phase!=='over';i++)game.advance(1/60);for(let i=0;i<70;i++)game.advance(1/60);return game.picture().toDataURL()})()`)
    writeFileSync(`tools/shots/poster-${p.opt.name ?? ''}${n}.png`, Buffer.from(b.split(',')[1], 'base64')); console.log('ok    ' + n)
  }
}
