// does the game ask for a name only when it can be saved, and does the server's replay get the same score? Nothing leaves the page. --mode=free|today --from=1 --to=8
const ok = (c, m) => { console.log((c ? 'ok    ' : 'WRONG ') + m); if (!c) process.exitCode = 1 }
export default async p => {
  const mode = p.opt.mode ?? 'free'
  await p.eval(`(()=>{window.T={top:[],sent:null,asks:0};window.fetch=async(u,o)=>{if(o?.method==='POST'){T.sent=JSON.parse(o.body);return new Response('{"ok":false,"why":"run"}')}T.asks++;return new Response(JSON.stringify({top:T.top,day:{day:Core.daily(Date.now()).day,top:T.top}}))};
    T.play=async(seed,least,react)=>{document.getElementById('claim').hidden=true;await game.askTop();if('${mode}'==='today'){document.getElementById('today').click();document.getElementById('dayplay').click()}else game.begin(seed,'free');game.playWithBot({react,look:.4,miss:.1});let i=0;while(game.phase==='play'&&i++<9000){game.advance(1/165+(i%7)*.0007);if(i%900===0){document.getElementById('hold').click();game.advance(.05);document.getElementById('resume').click()}if(game.run.score>=least)game.playWithBot({react:9})}i=0;while(game.phase!=='over'&&i++<4000)game.advance(1/60);await new Promise(r=>setTimeout(r,40));return game.run.score};
    T.open=()=>!document.getElementById('claim').hidden;return 1})()`)
  let same = 0, bad = []
  for (let s = +(p.opt.from ?? 1); s <= +(p.opt.to ?? 8); s++) {
    const r = await p.eval(`(async()=>{T.top=[{name:'zz',score:0}];const n=await T.play(${s * 7919},${6 + s * 3},${.05 + s * .01});if(!n)return 'skip';if(!T.open())return 'no card at '+n;T.sent=null;myname.value='tester';claimform.requestSubmit();await new Promise(r=>setTimeout(r,40));if(!T.sent)return 'nothing sent';const q=Core.replay(T.sent.seed,Uint8Array.from(atob(T.sent.log),c=>c.charCodeAt(0)),432000,'${mode}'==='today'?Core.daily(Date.now()).mode:'');return q&&q.dead&&q.score===n?'same':'game '+n+', replay '+(q&&q.score)})()`)
    if (r === 'same') same++; else if (r !== 'skip') bad.push(s + ': ' + r)
  }
  ok(same > 2 && !bad.length, `${mode}: ${same} runs replay to the same score ${bad.join('; ')}`)
  const ask = async (top, name) => p.eval(`(async()=>{T.top=${JSON.stringify(top)};localStorage.setItem([...Object.keys(localStorage)].find(k=>/name$/.test(k))??'NONE',${JSON.stringify(JSON.stringify(name))});const n=await T.play(5,4,.1);return n+' '+T.open()})()`)
  // the name has to be saved the way the game does it
  await p.eval(`(async()=>{const f=window.fetch;window.fetch=async(u,o)=>o?.method==='POST'?new Response('{"ok":true,"place":0,"top":[{"name":"P1z","score":36}]}'):f(u,o);T.top=[];await T.play(5,4,.1);myname.value='P1z';claimform.requestSubmit();await new Promise(r=>setTimeout(r,60));window.fetch=f;return 1})()`)
  let a = await ask([{ name: 'bearo', score: 999 }, { name: 'p1z', score: 998 }], 'P1z'); ok(a.endsWith('false'), 'lower than your own best on the list: no question (' + a + ')')
  a = await ask([{ name: 'bearo', score: 77 }, { name: 'p1z', score: 1 }], 'P1z'); ok(a.endsWith('true'), 'better than your own: asks (' + a + ')')
  // the normal list has three places, today's has five
  await p.eval("localStorage.clear();1"); const three = [{ name: 'a', score: 999 }, { name: 'b', score: 998 }, { name: 'c', score: 997 }], four = [...three, { name: 'd', score: 996 }]
  a = await ask(three, ''); ok(a.endsWith(mode === 'free' ? 'false' : 'true'), 'three better ones: ' + (mode === 'free' ? 'no question' : 'asks, number 4') + ' (' + a + ', ' + await p.eval("document.getElementById('claimhead').textContent") + ')')
  a = await ask([...four, { name: 'e', score: 995 }], ''); ok(a.endsWith('false'), 'five better ones: no question (' + a + ')')
  a = await ask([{ name: 'bearo', score: 77 }], 'P1z'); ok(a.endsWith('true'), 'not on the list yet: asks (' + a + ')')
}
