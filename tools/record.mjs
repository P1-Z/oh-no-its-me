// the five best, against the record server (see README): too low, third place, first place, bad names, taken names, cheating
const ok = (c, m) => { console.log((c ? 'ok    ' : 'WRONG ') + m); if (!c) process.exitCode = 1 }
export default async p => {
  const n = p.opt.name ?? 'rec', api = p.opt.api ?? 'http://127.0.0.1:8799', txt = id => p.eval(`document.getElementById('${id}').textContent`), open = () => p.eval(`!document.getElementById('claim').hidden`)
  const until = async (f, m) => { for (let i = 0; i < 40; i++) { if (await p.eval(f)) return true; await p.wait(100) } console.log('waited for nothing:', m); return false }
  const ask = (path, o) => fetch(api + path, o).then(r => r.json()), post = b => ask('/claim', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) })
  const run = (seed, least) => p.eval(`(()=>{game.begin(${seed},'free');game.playWithBot({react:.05});let i=0;while(game.phase==='play'&&game.run.score<${least}&&i++<30000)game.advance(1/60);game.playWithBot({react:9});i=0;while(game.phase!=='over'&&i++<30000)game.advance(1/60);return game.run.score})()`)
  await p.eval('document.fonts.ready.then(()=>1)')
  const list = async () => (await ask('/top')).top, line = l => l.map(q => q.name + ' ' + q.score).join(', '), set = l => ask('/set', { method: 'POST', headers: { authorization: 'Bearer ' + p.opt.key }, body: JSON.stringify(l) })
  const was = await list(); console.log('start:', line(was))
  try {
  await set([{ name: 'aaa', score: 30 }, { name: 'bbb', score: 20 }, { name: 'ccc', score: 10 }, { name: 'ddd', score: 9 }, { name: 'eee', score: 8 }]); await p.eval('game.askTop()'); await p.wait(500)
  const seen = async () => await txt('kingname') + ' | ' + await txt('rest')
  ok(/aaa\s+30 \| 2\. bbb\s+203\. ccc\s+104\. ddd\s+95\. eee\s+8/.test(await seen()), 'the menu shows ' + await seen()); await p.shot(n + '-menu')
  const low = await run(5, 3); await p.wait(700); ok(low <= 8 && !await open(), `a score of ${low} does not ask for a name`)
  const type = async v => { await p.eval(`myname.value=${JSON.stringify(v)};claimform.requestSubmit();1`); await until(`!crownme.disabled&&(document.getElementById('claim').hidden||claimnote.textContent!=='Checking...')`, 'answer') }, card = () => until(`!document.getElementById('claim').hidden`, 'card')
  const s3 = await run(12345, 12); ok(await card(), `a score of ${s3}: ${await txt('claimhead')} ${await txt('claimsay')}`); await p.wait(150); await p.shot(n + '-third')
  await p.eval(`myname.focus();for(const code of ['Space','KeyR','KeyW','Enter'])document.getElementById('myname').dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}));1`); ok(await open() && await p.eval('game.phase') === 'over', 'typing does not start a new game')
  await type(''); ok((await txt('claimnote')).includes('Type a name'), 'empty: ' + await txt('claimnote'))
  await type('H1tl3r'); ok(await open() && (await txt('claimnote')).includes('Not that'), 'bad name: ' + await txt('claimnote'))
  await type('AAA'); ok(await open() && (await txt('claimnote')).includes('higher score'), 'the name of somebody better: ' + await txt('claimnote')); await p.shot(n + '-taken')
  ok(line(await list()) === 'aaa 30, bbb 20, ccc 10, ddd 9, eee 8', 'nothing saved so far')
  await type('tester'); ok(!await open() && line(await list()) === `aaa 30, bbb 20, tester ${s3}, ccc 10, ddd 9`, `third place: ${line(await list())} (${await txt('note')})`)
  const s1 = await run(777, 33); ok(await card() && await p.eval('myname.value') === 'tester', `a score of ${s1}: ${await txt('claimhead')} The old name is already filled in.`); await p.shot(n + '-first')
  await type('tester'); ok(line(await list()) === `tester ${s1}, aaa 30, bbb 20, ccc 10, ddd 9`, `same name moves up: ${line(await list())} (${await txt('note')})`)
  const s2 = await run(778, s1 + 3); await card(); await type('other name'); ok(line(await list()) === `other name ${s2}, tester ${s1}, aaa 30, bbb 20, ccc 10`, 'a new name: ' + line(await list()))
  // cheating
  const v = await p.eval('Core.C.RULES'), b = a => btoa(String.fromCharCode(...a))
  ok((await post({ rules: v, name: 'cheat', seed: 1, log: b([100, 100, 1]), score: 9999 })).why === 'run', 'a made-up run is refused')
  ok((await post({ rules: v, name: 'cheat', seed: 1, log: b(Array(3000).fill([100, 100, 127]).flat()) })).ok === false, 'a run that goes on after death is refused')
  ok((await post({ rules: v + 1, name: 'cheat', seed: 1, log: b([100, 100, 1]) })).why === 'old', 'an old version is refused')
  ok((await post({ rules: v, name: '<b>x</b>', seed: 1, log: b([100, 100, 1]) })).why === 'letters', 'code in a name is refused')
  ok((await fetch(api + '/set', { method: 'POST', body: '[]' })).status === 403, 'nobody can write the list without the key')
  } finally { await set(was); ok(line(await list()) === line(was), 'put back: ' + line(await list())) }
}
