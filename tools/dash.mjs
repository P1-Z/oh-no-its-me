// pictures of a dash, and of a copy repeating it
export default async p => {
  const ff = (n, until = 'false') => p.eval(`(()=>{for(let i=0;i<${n}&&!(${until});i++)game.advance(1/60);})()`)
  // freeze the page's own clock so the pictures are exact
  await p.eval(`window.requestAnimationFrame=()=>0; game.begin(12345,'free'); 1`)
  const v = await p.eval('({x:game.view.x,y:game.view.y,k:game.view.k})'), to = async () => { const [x, y] = await p.eval('[game.run.star.x,game.run.star.y]'); await p.mouse('mouseMoved', v.x + x * v.k + 1, v.y + y * v.k); await p.mouse('mouseMoved', v.x + x * v.k, v.y + y * v.k) }
  const snap = async n => { await p.eval('game.draw()'); await p.shot('dash-' + n) }
  await to(); await ff(12); await p.mouse('mousePressed', 700, 300).catch(() => 0); await to(); await ff(7); await snap('you')
  await ff(200, 'game.run.made>0'); await p.mouse('mouseReleased', 700, 300); await p.mouse('mouseMoved', v.x + 900 * v.k, v.y + 90 * v.k); await p.mouse('mouseMoved', v.x + 899 * v.k, v.y + 90 * v.k)
  await ff(400, 'game.run.copies[0].dashing'); await ff(5); await snap('copy')
  console.log(await p.eval(`JSON.stringify({made:game.run.made, dashes:game.run.events.filter(e=>e.type==='dash').length, saved:localStorage.getItem('onim.dashed')})`))
}
