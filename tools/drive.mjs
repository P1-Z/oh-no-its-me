// Opens the game in a hidden, muted Chrome (throwaway profile) and runs a test script against it.
// "/mnt/c/Program Files/nodejs/node.exe" tools/drive.mjs <script.mjs> [--w= --h= --dpr= --touch=1 --hash=]
import { spawn, execSync } from 'node:child_process'
import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const args = process.argv.slice(2), script = args.find(a => !a.startsWith('--'))
const opt = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => a.slice(2).split('=')))
const W = +(opt.w ?? 1280), H = +(opt.h ?? 800), out = resolve('tools/shots'); mkdirSync(out, { recursive: true })
const port = +(opt.port ?? 9400 + Math.floor(Math.random() * 500)), sleep = ms => new Promise(r => setTimeout(r, ms))
const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'onim-'))}`, '--mute-audio', '--no-first-run', '--no-default-browser-check', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' })
let ws, seq = 0; const pending = new Map(), logs = []
const send = (method, params = {}) => { const id = ++seq; ws.send(JSON.stringify({ id, method, params })); return new Promise((res, rej) => pending.set(id, { res, rej, method })) }
async function main() {
  let page; for (let i = 0; i < 60 && !page; i++) { try { page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page') } catch { } if (!page) await sleep(200) }
  if (!page) throw new Error('chrome did not start')
  ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.addEventListener('open', r, { once: true }))
  ws.addEventListener('message', m => {
    const d = JSON.parse(m.data)
    if (d.id) { const p = pending.get(d.id); pending.delete(d.id); d.error ? p.rej(new Error(p.method + ': ' + d.error.message)) : p.res(d.result) }
    else if (d.method === 'Runtime.exceptionThrown') logs.push('EXCEPTION ' + (d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text))
    else if (d.method === 'Runtime.consoleAPICalled') logs.push(d.params.type + ' ' + d.params.args.map(a => a.value ?? a.description).join(' '))
    else if (d.method === 'Log.entryAdded') logs.push('log ' + d.params.entry.text)
  })
  for (const x of ['Runtime', 'Page', 'Log']) await send(x + '.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: +(opt.dpr ?? 1), mobile: !!opt.touch })
  if (opt.touch) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
  await send('Network.enable'); await send('Network.setBlockedURLs', { urls: ['*oh-no-its-me.pages.dev*'], urlPatterns: [{ urlPattern: 'https://oh-no-its-me.pages.dev/*', block: true }] }).catch(() => send('Network.setBlockedURLs', { urls: ['*oh-no-its-me.pages.dev*'] })) // tests never talk to the real scoreboard
  await send('Page.navigate', { url: (opt.url ?? pathToFileURL(resolve('index.html')).href) + (opt.hash ? '#' + opt.hash : '') })
  for (let i = 0; i < 100; i++) { const r = await send('Runtime.evaluate', { expression: '!!window.game' }); if (r.result.value) break; if (i === 99) throw new Error('the game never started'); await sleep(100) }
  const p = {
    send, wait: sleep, logs, W, H, opt,
    async eval(e) { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value },
    async shot(n) { writeFileSync(join(out, n + '.png'), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64')) },
    async key(code, key, type) { for (const t of type ? [type] : ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type: t, code, key: key ?? code, windowsVirtualKeyCode: { Space: 32, Escape: 27, Enter: 13 }[code] ?? (key ?? code).toUpperCase().charCodeAt(0) }) },
    async mouse(type, x, y) { await send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : 1 }) },
    async click(x, y) { for (const t of ['mouseMoved', 'mousePressed', 'mouseReleased']) await p.mouse(t, x, y) },
    async touch(type, pts) { await send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id: id ?? 0 })) }) },
    async at(id) { return p.eval(`(()=>{const r=document.getElementById('${id}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`) },
  }
  await (await import(pathToFileURL(resolve(script)).href)).default(p)
}
main().catch(e => { console.log('FAILED', e.message); process.exitCode = 1 }).finally(() => {
  const seen = [...new Set(logs)]; if (seen.length) console.log('page log:\n' + seen.slice(0, 5).join('\n').slice(0, 1200))
  if (seen.some(l => l.startsWith('EXCEPTION'))) { console.log('WRONG the page had errors'); process.exitCode = 1 }
  try { execSync(`taskkill /PID ${chrome.pid} /T /F`, { stdio: 'ignore' }) } catch { chrome.kill() }
  process.exit()
})
