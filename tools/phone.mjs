// pictures of every screen on a phone, and how far everything is from the middle (in pixels, + is to the right / down)
export default async p => {
  const n = p.opt.name, shot = k => p.shot('ph-' + n + '-' + k)
  if (p.opt.safe) { const [top, right, bottom, left] = p.opt.safe.split(',').map(Number); await p.send('Emulation.setSafeAreaInsetsOverride', { insets: { top, right, bottom, left } }); await p.eval('dispatchEvent(new Event("resize"));1') }
  await p.eval('document.fonts.ready.then(()=>1)'); await p.wait(500)
  const measure = async k => { await p.wait(150); const r = await p.eval(`(()=>{const W=innerWidth,out=[],wide=document.body.classList.contains('wide'),v=game.view;
    const list=[...document.querySelectorAll('.panel:not([hidden]) :is(h1,h2,p,button,.score,.row),#help:not([hidden]) :is(.card,h2,button,.steps),#dress:not([hidden]) :is(.card,h2,.who,.tiles,p,button.main),#claim:not([hidden]) :is(.card,h2,p,input,button),#dash:not([hidden]),#hold:not([hidden])')];
    for(const e of list){if(e.tagName==='BUTTON'&&e.parentElement.className==='row'&&!wide)continue;const q=document.createRange();q.selectNodeContents(e);const b=e.getBoundingClientRect();if(!b.width||!b.height)continue;
      let l=b.left,r=b.right;if(/^(H1|H2|P)$/.test(e.tagName)||e.className==='row'||e.className==='score'){const t=[...q.getClientRects()].filter(x=>x.width);if(!t.length)continue;l=Math.min(...t.map(x=>x.left));r=Math.max(...t.map(x=>x.right))}
      const mid=(l+r)/2,zone=!wide||e.closest('#help,#dress,#claim')?W/2:0;
      out.push((e.id||e.className||e.tagName)+' '+(zone?(mid-zone).toFixed(1):(mid<v.x?'left side '+(mid-v.x/2).toFixed(1):'right side '+(mid-(v.x+v.s+W)/2).toFixed(1)))+(l<0||r>W||b.top<0||b.bottom>innerHeight?' OFF SCREEN':''))}
    return out.filter(x=>/OFF/.test(x)||Math.abs(parseFloat(x.match(/(-?[\\d.]+)( OFF|$)/)?.[1]??0))>1).join(' | ')||'all centered'})()`); console.log(n.padEnd(7), k.padEnd(6), r) ; await shot(k) }
  console.log(n, await p.eval('JSON.stringify([document.body.className,innerWidth,innerHeight,game.view])'))
  await measure('menu'); await p.eval('howto.click();1'); await measure('help'); await p.eval('gotit.click();outfit.click();1'); await measure('dress'); await p.eval('dressed.click();1')
  await p.eval(`game.begin(12345,'free');game.playWithBot({react:.05});for(let i=0;i<4000&&game.run.score<14&&game.phase==='play';i++)game.advance(1/60);1`); await measure('play')
  await p.eval('dispatchEvent(new Event("blur"));1'); await measure('pause'); await p.eval(`document.getElementById('resume').click();game.playWithBot({react:9});for(let i=0;i<9000&&game.phase!=='over';i++)game.advance(1/60);1`); await p.wait(1700)
  const card = await p.eval('!claim.hidden'); if (card) { await measure('claim'); await p.eval('claim.hidden=true;1') } await measure('over'); await longest(p)
}
// the same end screen with the longest texts there are: nothing may lie on the paper or off the screen
export async function longest(p, measure) {
  for (const [name, line, stats, points] of [['yours', 'Killed by yourself, from 3 seconds ago', 'Tied at 10. So close.  ·  1 close call  ·  2 copies smashed', '10'], ['worst', 'Killed by yourself, from 104 seconds ago', "Your best on today's level  ·  12 close calls  ·  134 copies smashed", '188']]) {
    await p.eval(`document.getElementById('line').textContent=${JSON.stringify(line)};document.getElementById('stats').textContent=${JSON.stringify(stats)};document.getElementById('points').textContent='${points}';1`); await p.wait(100)
    console.log(p.opt.name.padEnd(8), name, await p.eval(`(()=>{const v=game.view,wide=document.body.classList.contains('wide'),r=e=>{const q=document.createRange();q.selectNodeContents(e);return q.getBoundingClientRect()},top=r(document.querySelector('#over h1')),low=r(document.getElementById('stats')),but=document.getElementById('again').getBoundingClientRect(),end=document.getElementById('home').getBoundingClientRect();
      const left=wide?Math.max(top.right,r(document.getElementById('points')).right,low.right)<=v.x:low.bottom<=v.y;return (left&&top.top>=0&&end.bottom<=innerHeight&&(wide||but.top>=v.y+v.s)?'ok    ':'WRONG ')+'title from '+Math.round(top.top)+', text ends '+Math.round(low.bottom)+', paper '+Math.round(v.y)+' to '+Math.round(v.y+v.s)+', buttons '+Math.round(but.top)+' to '+Math.round(end.bottom)+' of '+innerHeight})()`)); await p.shot('ph-' + p.opt.name + '-' + name)
  }
}
