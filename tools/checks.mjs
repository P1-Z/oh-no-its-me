// real mouse, keyboard and touch input, menus, links, storage, frame rate
const ok = (c, m) => { console.log((c ? 'ok    ' : 'WRONG ') + m); if (!c) process.exitCode = 1 }
const live = 'game.phase'
export default async p => {
  const st = k => p.eval(k), hit = async id => p.opt.touch ? tap(...await p.at(id)) : p.click(...await p.at(id))
  const tap = async (x, y) => { await p.touch('touchStart', [[x, y]]); await p.touch('touchEnd', []) }
  const pos = () => st('[game.run.p.x, game.run.p.y]')
  const die = async () => { // grab a star first: nothing can hit you before that
    await st(`game.playWithBot({react:.05}); (()=>{for(let i=0;i<1800&&game.run.made<1;i++)game.advance(1/60);game.playWithBot({react:9});for(let i=0;i<18000&&game.phase!=="over";i++)game.advance(1/60)})()`)
    if (await st(live) !== "over") ok(false, "the run should have ended")
  }
  const part = p.opt.part
  if (part === 'mouse') {
    await hit('play'); ok(await st(live) === 'play', 'Play starts a run')
    const v = await st('({x:game.view.x,y:game.view.y,k:game.view.k})')
    await p.mouse('mouseMoved', v.x + 200 * v.k, v.y + 300 * v.k); await p.mouse('mouseMoved', v.x + 210 * v.k, v.y + 300 * v.k); await p.wait(1300)
    let q = await pos(); ok(Math.hypot(q[0] - 210, q[1] - 300) < 15, 'walks to the mouse: ' + q.map(Math.round))
    await p.mouse('mouseMoved', v.x + 900 * v.k, v.y + 300 * v.k); await p.mouse('mousePressed', v.x + 900 * v.k, v.y + 300 * v.k); await p.mouse('mouseReleased', v.x + 900 * v.k, v.y + 300 * v.k); await p.wait(120)
    ok(await st('game.run.events.some(e=>e.type==="dash")'), 'click dashes')
    await p.key('Escape'); ok(await st(live) === 'pause', 'Esc pauses'); const t = await st('game.run.t'); await p.wait(250); ok(await st('game.run.t') === t, 'nothing moves while paused')
    await hit('resume'); await p.wait(100); ok(await st(live) === 'play' && await st('game.run.t') > t, 'Keep going resumes')
    await st('dispatchEvent(new Event("blur"))'); ok(await st(live) === 'pause', 'losing focus pauses'); await p.key('Escape')
    await die(); ok(await st(live) === 'over', 'touching a copy ends the run')
    const best = await st('localStorage.getItem("onim.best")'); ok(+best === await st('game.run.score'), 'best score saved: ' + best)
    await st('window.copied=null; navigator.clipboard.writeText=async t=>{copied=t}; 1'); await hit('dare'); await p.wait(100)
    console.log('      copied:', await st('copied'), '| note:', await st('note.textContent'))
    await st('window.saved=null; HTMLAnchorElement.prototype.click=function(){saved=[this.download,this.href]}; 1'); await hit('save'); for (let i = 0; i < 40 && !await st('!!saved'); i++) await p.wait(100)
    ok(await st('!!saved'), 'picture made: ' + await st('saved&&saved[0]'))
    const b64 = await st('fetch(saved[1]).then(r=>r.blob()).then(b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)}))').catch(() => null)
    if (b64) (await import('node:fs')).writeFileSync('tools/shots/poster.png', Buffer.from(b64.split(',')[1], 'base64'))
    await hit('again'); ok(await st(live) === 'play', 'Again restarts')
    await die(); await hit('home'); ok(await st(live) === 'title', 'Menu goes back')
    await hit('today'); await p.wait(150); await hit('dayplay'); const a = await st('[game.run.seed,game.run.star.x]'); await die(); await hit('again'); ok(JSON.stringify(a) === JSON.stringify(await st('[game.run.seed,game.run.star.x]')), "today's level is the same level every try")
  }
  if (part === 'keys') {
    await p.wait(1000) // the first third of a second the browser is still busy opening the page, and the walk below is timed
    await p.key('Enter'); ok(await st(live) === 'play', 'Enter starts')
    const a = await pos(); await p.key('KeyD', 'd', 'keyDown'); await p.key('KeyW', 'w', 'keyDown'); await p.wait(350); const b = await pos(); ok(b[0] > a[0] + 50 && b[1] < a[1] - 50, 'D + W walk up and right')
    await p.key('Space', ' '); await p.wait(80); ok(await st('game.run.events.some(e=>e.type==="dash")'), 'Space dashes')
    await p.key('KeyD', 'd', 'keyUp'); await p.key('KeyW', 'w', 'keyUp'); await p.wait(500); const c = await pos(); await p.wait(200); const d = await pos(); ok(Math.hypot(c[0] - d[0], c[1] - d[1]) < 2, 'stops when keys are released')
    await p.key('KeyR', 'r'); ok(await st('game.run.t') > .8, 'R does not restart mid-run')
    await die(); await p.wait(450); await p.key('Space', ' '); ok(await st(live) === 'play', 'Space plays again')
  }
  if (part === 'touch') {
    await hit('play'); ok(await st(live) === 'play', 'tap Play'); ok(await st('!dash.hidden'), 'Dash button shows')
    const a = await pos(); await p.touch('touchStart', [[120, 650]]); await p.touch('touchMove', [[80, 650]]); await p.wait(400); let b = await pos(); ok(b[0] < a[0] - 60 && Math.abs(b[1] - a[1]) < 5, 'thumb slides left')
    const [dx, dy] = await p.at('dash'); await p.touch('touchStart', [[80, 650, 0], [dx, dy, 1]]); await p.wait(100); ok(await st('game.run.events.some(e=>e.type==="dash")'), 'Dash with the other thumb')
    await p.touch('touchEnd', []); await p.wait(500); b = await pos(); await p.wait(150); const c = await pos(); ok(Math.abs(b[0] - c[0]) < 2, 'lifting stops')
    await die(); ok(await st(live) === 'over' && await st('dash.hidden'), 'run ends, Dash button hides'); await hit('again'); ok(await st(live) === 'play', 'tap Again')
  }
  if (part === 'aim') { // a dash that would just miss: bends with a thumb (--touch=1), stays as it is with a keyboard
    await hit('play')
    if (p.opt.touch) { await p.touch('touchStart', [[120, 650]]); await p.touch('touchMove', [[165, 650]]) } else await p.key('KeyD', 'd', 'keyDown')
    await p.wait(200)
    await st(`(()=>{const s=game.run,a=33*Math.PI/180,x=s.p.x+200*Math.cos(a),y=s.p.y-200*Math.sin(a);s.star.x=80;s.star.y=920;s.copies.push({n:1,path:[x,y,0,x,y,0],len:1,born:s.t-5,walked:0,nearT:-9})})()`)
    if (p.opt.touch) { const [dx, dy] = await p.at('dash'); await p.touch('touchStart', [[165, 650, 0], [dx, dy, 1]]) } else await p.key('Space', ' ')
    await p.wait(300); const [pops, hy] = await st('[game.run.pops, game.run.p.hy]')
    if (p.opt.touch) ok(pops === 1 && hy < -.05 && hy > -.55, 'the thumb was off, the dash bends and smashes (' + (Math.asin(-hy) * 57.3).toFixed(0) + ' degrees)')
    else ok(pops === 0 && Math.abs(hy) < .01, 'a keyboard dash goes exactly where you point')
  }
  if (part === 'dare') { // opened with #beat-3-<seed>
    ok(await st('play.textContent') === 'Beat 3', 'friend link shows the score to beat'); await hit('play'); ok(await st('game.run.seed') === parseInt('9ix', 36), 'same level as the friend')
    await st('location.hash="";1'); await p.wait(50); await st('game.playWithBot({react:.05}); (()=>{for(let i=0;i<1800&&game.run.score<6;i++)game.advance(1/60)})()'); await die()
    console.log('      ' + await st('stats.textContent')); ok(/^You beat 3!/.test(await st('stats.textContent')), 'beating it is noticed, even after the link is gone')
    await hit('again'); ok(await st('game.run.seed') === parseInt('9ix', 36), 'Again keeps the level')
  }
  if (part === 'dress') { // winning things, wearing them, and finding them again after a reload
    const mem = k => st(`localStorage.getItem('onim.${k}')`), locked = () => st('document.querySelectorAll("#hats button:disabled").length')
    const till = async n => { await st(`game.playWithBot({react:.05}); for(let i=0;i<40000&&game.run.score<${n}&&game.phase==='play';i++)game.advance(1/60); game.playWithBot({react:9}); for(let i=0;i<18000&&game.phase!=='over';i++)game.advance(1/60); 1`); await p.wait(1000) }
    await hit('outfit'); ok(await locked() === 14, 'every hat starts locked'); await p.key('Escape'); ok(await st('document.getElementById("dress").hidden'), 'Esc closes the card')
    await st('game.begin(12345,"free");1'); await till(3); const first = await st('game.run.score')
    ok(await mem('got') === '1' && await st('!document.getElementById("prize").hidden'), 'the first record wins a hat')
    await hit('prize'); ok(await locked() === 13, 'one hat unlocked'); await st(`document.querySelector('#hats [title="party hat"]').click();1`); await hit('ascopy'); await st(`document.querySelector('#hats [title="party hat"]').click();1`); await hit('dressed')
    ok(/"you":"party","copy":"party"/.test(await mem('wear')), 'you and your copies wear it')
    await st('game.begin(5,"free");game.playWithBot({react:9});for(let i=0;i<18000&&game.phase!=="over";i++)game.advance(1/60);1'); const low = await st('game.run.score')
    ok(low > first || await mem('got') === '1' && await st('document.getElementById("prize").hidden'), 'no record, no prize (' + low + ' after ' + first + ')')
    await st('game.begin(12345,"free");1'); await till(first + 4); ok(+await mem('got') >= 2 && await st('!document.getElementById("prize").hidden'), 'the next record wins the next thing: ' + await st('document.getElementById("prizename").textContent'))
    await p.send('Page.reload'); await p.wait(1200); ok(await st('game.wear.you') === 'party' && +await mem('got') >= 2, 'still there after a reload')
    await st('localStorage.setItem("onim.got","null");localStorage.setItem("onim.best","27");localStorage.setItem("onim.wear","null");1'); await p.send('Page.reload'); await p.wait(1200); await hit('outfit'); ok(await locked() === 12, 'a best from before the hats (27) already has 3 things: 2 hats and a color')
  }
  if (part === 'fps') {
    console.log('      drawn by:', await st(`(()=>{const g=document.createElement('canvas').getContext('webgl');const e=g&&g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'none'})()`))
    await st(`game.begin(4,'free'); game.playWithBot({react:.05}); for(let i=0;i<18000&&game.run.copies.length<22&&game.phase==='play';i++)game.advance(1/60); 1`)
    const r = await st(`new Promise(done=>{const d=[];let l=performance.now(),n=0;const f=t=>{const q=performance.now();d.push(q-l);l=q;++n<200?requestAnimationFrame(f):done([d.slice(5).sort((a,b)=>a-b),game.run.copies.length])};requestAnimationFrame(f)})`)
    const d = r[0]; console.log(`      ${r[1]} copies, ${p.W}x${p.H} x${p.opt.dpr ?? 1}: typical frame ${d[97].toFixed(1)} ms, slow 5% ${d[185].toFixed(1)} ms`); ok(d[97] < 18, 'smooth')
  }
}
