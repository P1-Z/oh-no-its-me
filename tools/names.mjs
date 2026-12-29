// both scoreboards full of the widest names there are, against a local record server: is everything on the screen, and nothing on top of something else?
export default async p => {
  const api = p.opt.api, n = p.opt.name, set = (l, q = '') => fetch(api + '/set' + q, { method: 'POST', headers: { authorization: 'Bearer ' + p.opt.key }, body: JSON.stringify(l) })
  if (!/127\.0\.0\.1/.test(api) || !(await p.eval('document.documentElement.innerHTML')).includes(api)) throw new Error('only against a local server')
  if (p.opt.fill) { const l = (p.opt.fill === 'wide' ? ['WWWWWWWWWWWW', 'MMMMMMMMMMMM', 'WMWMWMWMWMWM', 'MWMWMWMWMWMW', 'WWWWWWMMMMMM'] : ['bearo', 'yy', 'p1z', 'tester', 'somebody']).map((name, i) => ({ name, score: (p.opt.fill === 'wide' ? 188 : 77) - i * 9 })); await set(l.slice(0, 3)); await set(l, '?list=day') }
  const look = sel => p.eval(`(()=>{const v=game.view,b=[...document.querySelectorAll('${sel}')].filter(e=>e.getClientRects().length).map(e=>{const q=document.createRange();q.selectNodeContents(e);const r=e.tagName==='BUTTON'?e.getBoundingClientRect():q.getBoundingClientRect();return{n:e.id||e.textContent.slice(0,14),l:r.left,r:r.right,t:r.top,b:r.bottom}}),bad=[];
    for(const e of document.querySelectorAll('#rest span,#kingname'))if(e.getClientRects().length&&parseFloat(getComputedStyle(e).fontSize)<9)bad.push('tiny letters '+getComputedStyle(e).fontSize);
    for(const a of b){if(a.l<0||a.r>innerWidth||a.t<0||a.b>innerHeight)bad.push(a.n+' off screen');for(const c of b)if(a!==c&&a.n<c.n&&Math.min(a.r,c.r)-Math.max(a.l,c.l)>2&&Math.min(a.b,c.b)-Math.max(a.t,c.t)>14 /* the letters are lower than their line */)bad.push(a.n+' on '+c.n)}return b.length+' things, '+(bad.join(', ')||'all fine')})()`)
  await p.eval('document.fonts.ready.then(()=>1)'); await p.eval('game.askTop()'); await p.wait(600)
  const m = await look('#title h1,#kingname,#rest span,#title button,#title #pitch'); console.log((/fine/.test(m) ? 'ok    ' : 'WRONG ') + n + ' menu: ' + m); await p.shot(n + '-menu')
  await p.eval(`document.getElementById('today').click();1`); await p.wait(700); const c = await look('#daycard h2,#dayhow,#daytop span,#daynext,#daycard button'); console.log((/fine/.test(c) ? 'ok    ' : 'WRONG ') + n + ' today: ' + c); await p.shot(n + '-today')
}
