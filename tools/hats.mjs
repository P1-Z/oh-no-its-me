// the hat of a holiday: on by itself, off when you say so, gone afterwards; and the board and the credits are only there when they should be
const ok = (c, m) => { console.log((c ? 'ok    ' : 'WRONG ') + m); if (!c) process.exitCode = 1 }
export default async p => {
  // what is really on somebody's head: hat() is called with it. The names come from the pressed tile on the dress-up card
  const go = h => p.eval(`(async()=>{location.hash='${h}';await new Promise(r=>setTimeout(r,120));home.click();return 1})()`)
  const on = who => p.eval(`(()=>{document.getElementById('outfit').click();document.getElementById('${who}').click();const t=document.querySelector('#hats [aria-pressed=true]')?.title;dressed.click();return t})()`), pick = (who, t) => p.eval(`(()=>{outfit.click();document.getElementById('${who}').click();document.querySelector('#hats [title="${t}"]').click();dressed.click();return 1})()`)
  const plain = '#try-play-none' // an ordinary day
  await p.eval(`localStorage.setItem('onim.got','3');localStorage.setItem('onim.wear','{"you":"cap","copy":"","color":"","copyColor":""}');1`); await go('try-play-none'); await p.send('Page.reload'); await p.wait(1000)
  ok(await on('asyou') === 'cap', 'ordinary day: your own cap'); ok(!await p.eval(`(()=>{outfit.click();const q=!!document.querySelector('#hats [title="Santa hat"]');dressed.click();return q})()`), 'no Santa hat to pick')
  await go('try-play-christmas'); ok(await on('asyou') === 'Santa hat', 'Christmas: Santa hat by itself'); ok(await on('ascopy') === 'No hat', 'the copies stay as they were')
  await pick('ascopy', 'Santa hat'); ok(await on('ascopy') === 'Santa hat' && await on('asyou') === 'Santa hat', 'copies can wear one too')
  await pick('asyou', 'party hat'); ok(await on('asyou') === 'party hat', 'another hat instead'); await p.send('Page.reload'); await p.wait(1000); ok(await on('asyou') === 'party hat', 'and that stays after a reload')
  await pick('asyou', 'Santa hat'); await go('try-play-none'); ok(await on('asyou') === 'party hat' && await on('ascopy') === 'No hat', 'over: your last own hat is back, the copies are bare')
  await go('try-play-christmas'); await pick('asyou', 'No hat'); ok(await on('asyou') === 'No hat', 'or no hat at all'); await go('try-play-oktoberfest'); ok(await on('asyou') === 'drinking helmet', 'the next holiday brings its own hat again')
  await go('try-play-oktoberfest'); ok(await on('asyou') === 'drinking helmet', 'Oktoberfest: drinking helmet by itself'); await p.shot('hats-oktoberfest');
  await go('try-play-halloween'); ok(await on('asyou') === 'alien costume', 'Halloween: the alien costume by itself');
  await go('try-play-valentine'); ok(await on('asyou') === 'arrow', "Valentine's Day: the arrow by itself");
  await go('try-play-hanukkah'); ok(await on('asyou') === 'candle costume', 'Hanukkah: the candle costume by itself');
  await go('try-play-newyear'); ok(await on('asyou') === 'bouncy year', 'New Year: the bouncy year by itself');
  await go('try-play-easter'); ok(await on('asyou') === 'flower crown', 'Easter: flower crown by itself'); await pick('asyou', 'eggshell'); await p.send('Page.reload'); await p.wait(1000); ok(await on('asyou') === 'eggshell', 'or its second hat, and that stays after a reload')
  await pick('ascopy', 'eggshell'); ok(await on('ascopy') === 'eggshell', 'copies can wear the second one'); await go('try-play-none'); ok(await on('ascopy') === 'No hat' && await on('asyou') === 'No hat', 'over: both eggshells are gone'); await go('try-play-easter'); await pick('asyou', 'flower crown'); ok(await on('asyou') === 'flower crown', 'and back to the first')
  const real = await p.eval('Feast.today().names.join()'); console.log('      really on today: ' + real)
  // board and credits
  const see = id => p.eval(`(()=>{const e=document.getElementById('${id}');return !e.hidden&&e.getClientRects().length>0})()`)
  await p.eval(`window.fetch=async()=>new Response(JSON.stringify({top:[{name:'a',score:9}],day:{day:Core.daily(Date.now()).day,top:[{name:'p1z',score:16},{name:'<b>x',score:3}]}}));location.hash='';1`); await p.wait(150); await p.eval('home.click();game.askTop()'); await p.wait(100)
  ok(await see('about') && !await see('side') && !await see('board'), 'menu: credits button, no daily board'); await p.eval('about.click();1'); ok(await see('credits'), 'credits open'); await p.eval(`document.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',bubbles:true}));1`); await p.eval('thanks.click();1'); ok(!await see('credits'), 'and close')
  await p.eval('play.click();1'); await p.wait(100); ok(!await see('about') && !await see('side'), 'normal game: neither of them')
  await p.eval('game.begin(1,"free");home.click();today.click();1'); await p.wait(100); await p.eval('dayplay.click();1'); await p.wait(100); ok(await see('side') && (await p.eval('side.textContent')).includes('1.p1z16') && !await p.eval('!!side.querySelector("span b")'), 'daily game: the board next to the paper: ' + await p.eval('side.textContent'))
  await p.eval(`(()=>{game.playWithBot({react:9});let i=0;while(game.phase!=='over'&&i++<9000)game.advance(1/60);return 1})()`); await p.wait(200); ok(await see('board') && !await see('side'), 'dead: the board under the score')
}
