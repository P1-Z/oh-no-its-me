// Plays the game in a hidden Zen (Firefox) with a throwaway profile, for speed checks: "/mnt/c/Program Files/nodejs/node.exe" tools/zen.mjs <script.mjs> [--w --h --dpr --page=index.html --seen=1]
import { spawn, execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'; import { join, resolve } from 'node:path'; import { pathToFileURL } from 'node:url'
const args = process.argv.slice(2), script = args.find(a => !a.startsWith('--')), opt = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => a.slice(2).split('=')))
const port = 9900 + Math.floor(Math.random() * 90), dir = mkdtempSync(join(tmpdir(), 'onimz-')), sleep = ms => new Promise(r => setTimeout(r, ms))
writeFileSync(join(dir, 'user.js'), [['media.autoplay.default', 0], ['media.autoplay.blocking_policy', 0], ['layout.css.devPixelsPerPx', String(opt.dpr ?? 1.75)], ...(opt.real ? [['widget.windows.window_occlusion_tracking.enabled', false], ['zen.welcome-screen.seen', true], ['browser.aboutwelcome.enabled', false], ['security.sandbox.gpu.level', 0], ...(opt.pref ? opt.pref.split(',').map(x => { const [k, v] = x.split(':'); return [k, v === 'true' ? true : v === 'false' ? false : isNaN(v) ? v : +v] }) : []), ...(opt.parent ? [['layers.gpu-process.enabled', false], ['gfx.canvas.accelerated.allow-in-parent', true]] : [])] : [['layout.frame_rate', 165]]), ['remote.active-protocols', 1], ['browser.shell.checkDefaultBrowser', false], ['datareporting.policy.dataSubmissionEnabled', false], ['app.update.enabled', false], ['media.volume_scale', '0.0'], ['privacy.reduceTimerPrecision', false], ...(opt.gpu ? [['gfx.canvas.accelerated', opt.gpu === '1'], ['gfx.canvas.accelerated.force-enabled', opt.gpu === '1'], ['gfx.webrender.all', opt.gpu === '1'], ['layers.acceleration.force-enabled', opt.gpu === '1']] : [])].map(([k, v]) => `user_pref(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join('\n'))
const exe = opt.exe ?? 'C:\\Program Files\\Zen Browser\\zen.exe', size = [String(opt.w ?? 1463), String(opt.h ?? 910)], rest = ['--no-remote', '--profile', dir, `--remote-debugging-port=${port}`, '--remote-allow-system-access', '--width', size[0], '--height', size[1], 'about:blank']
// --real=1: a normal window with the real graphics chip, on an invisible desktop (tools/desk.ps1). Without it: --headless.
const zen = opt.real ? spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', resolve('tools/desk.ps1')], { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1', ONIM_CMD: `"${exe}" ${rest.map(a => '"' + a + '"').join(' ')}` } }) : spawn(exe, ['--headless', ...rest], { stdio: 'ignore', env: { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1', MOZ_HEADLESS_WIDTH: size[0], MOZ_HEADLESS_HEIGHT: size[1] } })
let realPid = 0; zen.stdout?.on('data', b => { realPid ||= parseInt(String(b)) || 0 })
let ws, seq = 0; const wait = new Map()
const send = (method, params = {}) => { const id = ++seq; ws.send(JSON.stringify({ id, method, params })); return new Promise((res, rej) => wait.set(id, { res, rej })) }
async function main() {
  for (let i = 0; i < 80; i++) { try { ws = new WebSocket(`ws://127.0.0.1:${port}/session`); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('no socket')) }); break } catch (e) { if (i === 79) throw e; await sleep(250) } }
  ws.onmessage = m => { const d = JSON.parse(m.data), p = wait.get(d.id); if (p) { wait.delete(d.id); d.type === 'error' ? p.rej(new Error(d.message)) : p.res(d.result) } }
  await send('session.new', { capabilities: {} })
  try { const c = (await send('browsingContext.getTree', { 'moz:scope': 'chrome' })).contexts[0].context; const q = await send('script.evaluate', { expression: `(()=>{window.moveTo(0,0);window.resizeTo(1463,860);const g=Cc['@mozilla.org/gfx/info;1'].getService(Ci.nsIGfxInfo);return window.windowUtils.layerManagerType+' | '+g.adapterDescription+' | '+(()=>{try{return JSON.stringify(g.getFeatureLog().features.filter(f=>/WEBRENDER|HW_COMP|D3D11_COMP|DIRECT_COMP|CANVAS/.test(f.name)).map(f=>f.name+':'+f.status+':'+f.log.map(l=>l.type+' '+l.status+' '+(l.message||'')).join('/')))}catch(e){return e.message}})()+' | '+window.outerWidth+'x'+window.outerHeight})()`, target: { context: c }, awaitPromise: false }); console.log('drawn by', q.result?.value ?? JSON.stringify(q).slice(0, 200)) } catch (e) { console.log('drawn by ?', e.message.slice(0, 120)) }
  // --tabs=8: that many other tabs of the game were played first and are still open. They all share one process, like in a real browser
  const others = []
  for (let i = 0; i < +(opt.tabs ?? 0); i++) {
    const c = (await send('browsingContext.create', { type: 'tab' })).context // never the first tab: under remote control that one counts as visible for ever, and keeps playing
    await send('browsingContext.navigate', { context: c, url: pathToFileURL(resolve(opt.page ?? 'index.html')).href + '#try-' + ['bombs', 'ice', 'dark'][i % 3], wait: 'complete' }); await sleep(250)
    await send('script.evaluate', { expression: "today.click();dayplay.click();game.playWithBot({react:.08});1", target: { context: c }, awaitPromise: true }); await sleep(1800); others.push(c)
  }
  const context = opt.tabs ? (await send('browsingContext.create', { type: 'tab' })).context : (await send('browsingContext.getTree')).contexts[0].context
  if (opt.close) { for (const c of others) await send('browsingContext.close', { context: c }); await sleep(1500) } // --close=1: and closed again before this one starts

  await send('browsingContext.navigate', { context, url: pathToFileURL(resolve(opt.page ?? 'index.html')).href, wait: 'complete' }); await sleep(800)
  await (await import(pathToFileURL(resolve(script)).href)).default({ opt, wait: sleep, async others(expression) { const out = []; for (const c of others) { const r = await send('script.evaluate', { expression, target: { context: c }, awaitPromise: true }); out.push(r.result?.value ?? r.exceptionDetails?.text) } return out }, async eval(expression) { const r = await send('script.evaluate', { expression, target: { context }, awaitPromise: true }); if (r.type === 'exception') throw new Error(r.exceptionDetails.text); return r.result.value } })
}
const quit = setTimeout(() => { console.log('FAILED too slow'); end() }, +(opt.limit ?? 45) * 1000)
const mine = `Get-CimInstance Win32_Process -Filter "Name='zen.exe' or Name='firefox.exe'" | ? { $_.CommandLine -like '*${dir.split('\\').pop()}*' } | % { taskkill /PID $_.ProcessId /T /F }` // everything on this throwaway profile, and nothing else
const end = () => { clearTimeout(quit); try { execFileSync('powershell.exe', ['-NoProfile', '-Command', mine], { stdio: 'ignore' }) } catch { } zen.kill(); process.exit() }
main().catch(e => console.log('FAILED', e.message)).finally(end)
