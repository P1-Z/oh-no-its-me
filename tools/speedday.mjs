// how smooth one of the daily twists is: tools/zen.mjs tools/speedday.mjs --real=1 --level=bombs. 165 fps is 6.1 ms a frame. Bombs: a blast every 0.7 s on top
export default async p => { console.log(p.opt.level, await p.eval(`(async()=>{location.hash='try-${p.opt.level}';await new Promise(r=>setTimeout(r,250));document.getElementById('today').click();await new Promise(r=>setTimeout(r,500));document.getElementById('dayplay').click();
  let seed=0;const go=()=>{game.begin(++seed,'today');game.playWithBot({react:.05});for(let i=0;i<1500&&game.run.score<12&&game.phase==='play';i++)game.advance(1/60)};do go();while(game.phase!=='play'&&seed<40);
  const d=[];let l=performance.now(),blasts=0,next=l+300;const t0=l;while(l-t0<7000){if(game.phase!=='play'){do go();while(game.phase!=='play'&&seed<90);await new Promise(requestAnimationFrame);l=performance.now()}
    if('${p.opt.level}'.startsWith('bombs')&&l>next){next=l+700;blasts++;game.run.events.push({type:'blast',x:150+Math.random()*700,y:150+Math.random()*700,r:265})}
    await new Promise(requestAnimationFrame);const q=performance.now();d.push(q-l);l=q}
  d.sort((a,b)=>a-b);return d.length+' frames, '+blasts+' extra blasts, median '+d[d.length>>1].toFixed(1)+', 99% '+d[Math.floor(d.length*.99)].toFixed(1)+', worst '+d.at(-1).toFixed(1)+' ms'})()`)) }
