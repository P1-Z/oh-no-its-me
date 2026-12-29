// pictures of a holiday: tools/drive.mjs tools/feast.mjs --try=dark-hanukkah [--score=6 --over=1 --board=5 --wear=1]
export default async p => {
  const o = p.opt, n = o.name ?? o.try
  await p.eval(`(async()=>{await document.fonts.ready;const day=Core.daily(Date.now()).day,l=['p1z','bearo','yy','WWWWWWWWWWWW','lil bro'].slice(0,${+(o.board ?? 0)}).map((name,i)=>({name,score:77-i*13}));localStorage.setItem('onim.name','"p1z"');window.fetch=async()=>new Response(JSON.stringify({top:[{name:'bearo',score:77},{name:'yy',score:67},{name:'p1z',score:36}],day:{day,top:l}}));await game.askTop();location.hash='try-${o.try ?? 'none'}';await new Promise(r=>setTimeout(r,200));document.getElementById('home').click();return 1})()`); await p.wait(500)
  if (o.menu) { await p.shot(n + '-menu'); await p.eval(`about.click();1`); await p.wait(150); await p.shot(n + '-credits'); await p.eval(`thanks.click();outfit.click();1`); await p.wait(200); await p.shot(n + '-dress'); return }
  const day = /^(bombs|dark|ice|today)/.test(o.try); if (o.try === 'today') await p.eval(`location.hash='';1`)
  await p.wait(100); await p.eval(day ? `today.click();dayplay.click();1` : `play.click();1`); await p.wait(100)
  await p.eval(`(()=>{window.__raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;let seed=${+(o.seed ?? 3)};do{game.playWithBot({react:.05});let i=0;while(game.phase==='play'&&game.run.score<${+(o.score ?? 6)}&&i++<20000)game.advance(1/60);if(game.phase!=='play'){i=0;while(game.phase!=='over'&&i++<900)game.advance(1/60);again.click()}else break}while(seed++<30);for(let i=0;i<24;i++)game.advance(1/60);game.draw();return 1})()`)
  if (o.boom) await p.eval(`(()=>{game.run.events.push({type:'blast',x:350,y:380,r:265});game.advance(1/60);for(let i=0;i<${+o.boom};i++)game.advance(1/60);game.draw();return 1})()`)
  await p.shot(n + '-play')
  if (o.over) { await p.eval(`(()=>{game.playWithBot({react:9});let i=0;while(game.phase!=='over'&&i++<9000)game.advance(1/60);for(i=0;i<90;i++)game.advance(1/60);claim.hidden=true;game.draw();return 1})()`); await p.wait(400); await p.eval(`claim.hidden=true;game.draw();1`); await p.shot(n + '-over') }
  console.log('ok    ' + n)
}
