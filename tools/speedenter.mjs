// how smooth Play is while the menu slides off and the paper opens: tools/zen.mjs tools/speedenter.mjs --real=1. 165 fps is 6.1 ms a frame
export default async p => { console.log(await p.eval(`(async()=>{const f=()=>new Promise(requestAnimationFrame),out=[];
  const time=async(ms)=>{const d=[];let l=performance.now();const t=l;while(l-t<ms){await f();const q=performance.now();d.push(q-l);l=q}return d},say=(n,d)=>{d.sort((a,b)=>a-b);out.push(n.padEnd(20)+d.length+' frames, median '+d[d.length>>1].toFixed(1)+', 95% '+d[Math.floor(d.length*.95)].toFixed(1)+', worst '+d.at(-1).toFixed(1)+' ms')};
  await time(1500);say('menu',await time(1500));let all=[];
  for(let i=0;i<12;i++){document.getElementById('play').click();const d=await time(550);if(!i)say('first Play',d);all.push(...d);if(game.phase==='play')dispatchEvent(new Event('blur'));document.getElementById('quit').click();await time(700)}
  say('12 times Play',all);document.getElementById('play').click();await time(900);say('the run after it',await time(1500));return out.join('\\n')})()`)) }
