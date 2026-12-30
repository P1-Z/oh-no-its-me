// how smooth a run is in every holiday theme: tools/zen.mjs tools/speedtheme.mjs --real=1 [--only=easter,none]. 165 fps is 6.1 ms a frame. A copy is smashed every second on top
export default async p => { for (const n of (p.opt.only ?? 'none,newyear,hanukkah,christmas,july4,oktoberfest,halloween,valentine,easter').split(',')) console.log(n.padEnd(12), await p.eval(`(async()=>{location.hash='try-play-${n}';await new Promise(r=>setTimeout(r,250));home.click();
  let seed=0;const go=()=>{game.begin(++seed,'free');game.playWithBot({react:.05});for(let i=0;i<1500&&game.run.score<9&&game.phase==='play';i++)game.advance(1/60)};do go();while(game.phase!=='play'&&seed<40);
  const d=[];await new Promise(r=>setTimeout(r,300));let l=performance.now(),next=l+300;const t0=l;while(l-t0<4200){if(game.phase!=='play'){do go();while(game.phase!=='play'&&seed<90);await new Promise(requestAnimationFrame);l=performance.now()}
    if(l>next){next=l+1000;game.run.events.push({type:'pop',x:200+Math.random()*600,y:200+Math.random()*600,dx:.9,dy:.3,count:1})}
    await new Promise(requestAnimationFrame);const q=performance.now();d.push(q-l);l=q}
  d.sort((a,b)=>a-b);return d.length+' frames, median '+d[d.length>>1].toFixed(1)+', 99% '+d[Math.floor(d.length*.99)].toFixed(1)+', worst '+d.at(-1).toFixed(1)+' ms'})()`)) }
