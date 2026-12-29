// lights out, standing still and at full speed, and the card
export default async p => { await p.eval(`(async()=>{await document.fonts.ready;location.hash='try-dark';await new Promise(r=>setTimeout(r,250));document.getElementById('today').click();return 1})()`); await p.shot('dark-card')
  await p.eval(`document.getElementById('dayplay').click();window.requestAnimationFrame=()=>0;1`); await p.wait(80); await p.eval(`for(let i=0;i<40;i++)game.advance(1/60);game.draw();1`); await p.shot('dark-still')
  await p.eval(`dispatchEvent(new KeyboardEvent('keydown',{code:'KeyA'}));for(let i=0;i<50;i++)game.advance(1/60);game.draw();1`); await p.shot('dark-fast') }
