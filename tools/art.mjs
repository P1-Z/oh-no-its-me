// makes the home-screen icons and the picture people see when the link is shared
import { copyFileSync } from 'node:fs'
export default async p => {
  if (p.opt.icon) { await p.shot('icon'); copyFileSync('tools/shots/icon.png', 'icon-' + p.W + '.png'); return }
  await p.eval("window.requestAnimationFrame=()=>0; document.getElementById('how').textContent=''; (()=>{for(let i=0;i<9000&&!(game.run.score>=9&&!game.run.dead&&game.run.copies.length>=6&&game.run.t-game.run.star.born>.4);i++)game.advance(1/60);game.draw()})()")
  await p.shot('preview'); copyFileSync('tools/shots/preview.png', 'preview.png')
}
