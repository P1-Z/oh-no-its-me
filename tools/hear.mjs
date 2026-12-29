// which sounds play, how much they differ, and whether every take starts where it should (nothing is audible: the browser is muted)
const ok = (c, m) => { console.log((c ? 'ok    ' : 'WRONG ') + m); if (!c) process.exitCode = 1 }
export default async p => {
  await p.eval(`window.heard=[];{const c=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...r){this.next=d;return c.call(this,d,...r)};const s=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(w,at,len){heard.push({at,len,rate:this.playbackRate.value,vol:this.next.gain.value,t:game.run.t,phase:game.phase});window.tape=this.buffer;return s.call(this,w,at,len)}};1`)
  await p.wait(1500); ok(await p.eval('heard.length') === 0, 'silent before you touch anything')
  await p.click(...await p.at('play'))
  const open = await p.eval('(async()=>{const t=performance.now();while(game.ears?.state!=="running"&&performance.now()-t<8000)await new Promise(r=>setTimeout(r,20));return Math.round(performance.now()-t)})()'); ok(open < 8000, `the speakers open ${open} ms after the click`) // slow when several browsers start at once
  await p.eval('game.begin(7,"free");1'); await p.wait(700) // a level where this walk meets no star: a copy would repeat the dash
  await p.key('KeyD', 'd', 'keyDown'); await p.key('Space', ' '); await p.wait(700); await p.key('KeyD', 'd', 'keyUp'); await p.key('KeyA', 'a', 'keyDown'); await p.wait(700); await p.key('KeyA', 'a', 'keyUp')
  const isStep = '(h=>SOUNDS.cues.step.some(([a,l])=>l===h.len))'
  const live = await p.eval(`[heard.filter(h=>!${isStep}(h)).length, heard.filter(${isStep}).length, game.run.stars]`); if (live[0] !== 1) console.log("      dashes, footsteps, stars: " + live); ok(live[0] === 1 && live[1] > 0, `a real dash with the keyboard is heard, and ${live[1]} footsteps`)
  await p.wait(500); await p.eval('heard.length=0;1'); await p.wait(700); ok(await p.eval('heard.length') === 0, 'no footsteps while you stand still')
  const first = await p.eval(`(async()=>{const is=h=>SOUNDS.cues.step.some(([a,l])=>l===h.len),late=[];for(let q=0;q<8;q++){game.begin(7,'free');for(let i=0;i<20+q;i++)game.advance(1/60);heard.length=0;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyD'}));let n=0;while(!heard.some(is)&&n<60){game.advance(1/60);n++}late.push(n);dispatchEvent(new KeyboardEvent('keyup',{code:'KeyD'}))}return Math.max(...late)})()`); ok(first <= 2, `the first footstep comes ${first} frame(s) after you start to walk`)
  // a thumb pushed all the way, half and a quarter: slower walking has to mean slower and softer footsteps
  const pace = await p.eval(`(async()=>{const is=h=>SOUNDS.cues.step.some(([a,l])=>l===h.len),ev=(t,x)=>dispatchEvent(new PointerEvent(t,{pointerId:9,pointerType:'touch',clientX:x,clientY:300,bubbles:true})),out=[];
    for(const push of[34,17,8.5]){game.begin(7,'free');heard.length=0;ev('pointerdown',300);let far=0,x=game.run.p.x;for(let i=0;i<180;i++){ev('pointermove',300+(i%60<30?push:-push));game.advance(1/60);far+=Math.abs(game.run.p.x-x);x=game.run.p.x}ev('pointercancel',300);const h=heard.filter(is);out.push([h.length/3,h.reduce((a,q)=>a+q.vol,0)/h.length,far/h.length])}return out})()`)
  console.log('      thumb full, half, quarter: ' + pace.map(([n, v, far]) => `${n.toFixed(1)} steps a second, volume ${v.toFixed(4)}, ${far.toFixed(0)} units per step`).join(' | '))
  ok(pace[0][0] > pace[1][0] * 1.4 && pace[1][0] > pace[2][0] * 1.4 && pace[0][1] > pace[2][1], 'the slower you walk, the slower and softer the footsteps')
  // bots play whole runs
  const r = await p.eval(`(async()=>{heard.length=0;const want={step:0,star:0,dash:0,blood:0,copy:0,me:0,rise:0};let theirs=0,walked=0;
    for(let q=0;q<+'${p.opt.runs ?? 14}';q++){const was=new WeakMap();game.begin(q*77+5,'free');game.playWithBot({react:.05,miss:.15});for(let i=0;i<9000&&game.phase!=='over';i++){game.advance(1/60);const R=game.run;if(!R.dead){for(const c of R.copies){const o=Core.copyAt(c,R.t,{});if(o.dash&&!was.get(c)){want.dash++;theirs++}was.set(c,o.dash)}}}
      for(const e of game.run.events){if(e.type==='star')want.star++;if(e.type==='dash')want.dash++;if(e.type==='pop'){want.blood++;want.copy++}if(e.type==='dead'){want.me++;want.rise++;want.blood++}}walked+=game.run.t}
    want.step=heard.filter(h=>SOUNDS.cues.step.some(([a,l])=>l===h.len)).length;
    const c=SOUNDS.cues,shift=tape.getChannelData(0).findIndex(v=>Math.abs(v)>.1)/tape.sampleRate-SOUNDS.first,got={};
    for(const h of heard)for(const k in c)c[k].forEach(([a,l],i)=>{if(Math.abs(a+shift-h.at)<1e-6)(got[k]||=[]).push([i,k==='rise'?h.rate*.75/.6/l:h.rate])});
    const d=tape.getChannelData(0),sr=tape.sampleRate,edges=[];let peak=0;for(const v of d)peak=Math.max(peak,Math.abs(v));
    for(const k in c)for(const[a,l]of c[k]){let e=0,b=0;const s=Math.round((a+shift)*sr),n=Math.round(l*sr);for(let i=0;i<n;i++)e=Math.max(e,Math.abs(d[s+i]));for(const q of[-1,1])for(let i=240;i<1000;i++)b=Math.max(b,Math.abs(d[q<0?s-i:s+n+i]));edges.push([e,b])}
    const vols=heard.filter(h=>SOUNDS.cues.dash.some(([a,l])=>l===h.len)).map(h=>h.vol);return{theirs,rate:want.step/walked,soft:Math.min(...vols),hard:Math.max(...vols),want,got,shift,sr,peak,edges,secs:tape.duration}})()`)
  console.log(`      decoded ${r.secs.toFixed(2)} s at ${r.sr} Hz, shifted ${(r.shift * 1000).toFixed(1)} ms, peak ${r.peak.toFixed(2)}`)
  console.log(`      ${r.theirs} of the dashes are from copies, dash volume ${r.soft.toFixed(2)} to ${r.hard.toFixed(2)}`); ok(r.theirs > 0 && r.rate > 3 && r.rate < 5.5, `${r.rate.toFixed(1)} footsteps a second`)
  for (const k in r.want) {
    const g = r.got[k] ?? [], takes = new Set(g.map(q => q[0])).size, semis = g.map(q => 12 * Math.log2(q[1])), same = g.filter((q, i) => i && g[i - 1][0] === q[0]).length
    ok(g.length === r.want[k] && !same, `${k}: ${g.length} heard of ${r.want[k]}, ${takes} different takes, pitch ${Math.min(...semis).toFixed(1)} to ${Math.max(...semis).toFixed(1)} semitones, ${same} repeats in a row`)
  }
  ok(r.edges.every(([e, b]) => e > .05 && b < .02), 'every take is there and the gaps between them are silent')
  await p.wait(1500); await p.eval('game.begin(3,"free");heard.length=0;1'); await p.key('Escape'); await p.wait(100); await p.shot('sound-' + (p.opt.name ?? 'pc'))
  if (p.opt.touch) await p.eval('sound.click();1'); else await p.click(...await p.at('sound'))
  ok(await p.eval('sound.textContent') === 'Sound off' && await p.eval('localStorage.getItem("onim.quiet")') === 'true', 'the button turns it off')
  await p.eval(`game.begin(5,'free');game.playWithBot({react:.05});for(let i=0;i<2000&&game.phase==='play';i++)game.advance(1/60);1`); ok(await p.eval('heard.length') === 0, 'and then it is silent')
  await p.send('Page.reload'); await p.wait(1200); ok(await p.eval('sound.textContent') === 'Sound off', 'still off after a reload')
}
