// Opens the game in a phone-sized window to play with: the mouse is your finger. Closes itself when you close the window. "/mnt/c/Program Files/nodejs/node.exe" tools/tryphone.mjs
// Own throwaway profile, sound on, and nothing goes to the real scoreboard
import { spawn } from 'node:child_process'; import { mkdtempSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, resolve } from 'node:path'; import { pathToFileURL } from 'node:url'
const W = 390, H = 720, port = 9400 + Math.floor(Math.random() * 500), sleep = ms => new Promise(r => setTimeout(r, ms)), url = pathToFileURL(resolve('index.html')).href
const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [`--app=about:blank`, `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'onim-try-'))}`, '--no-first-run', '--no-default-browser-check', `--window-size=${W + 16},${H + 40}`, '--window-position=500,20'], { stdio: 'ignore' })
chrome.on('exit', () => process.exit())
let page; for (let i = 0; i < 60 && !page; i++) { try { page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page') } catch { } if (!page) await sleep(200) }
const ws = new WebSocket(page.webSocketDebuggerUrl), wait = new Map(); let seq = 0; await new Promise(r => ws.addEventListener('open', r, { once: true })); ws.addEventListener('close', () => process.exit())
ws.addEventListener('message', m => { const d = JSON.parse(m.data); if (d.id) { wait.get(d.id)?.(d.result ?? d.error); wait.delete(d.id) } })
const send = (method, params = {}) => { const id = ++seq; ws.send(JSON.stringify({ id, method, params })); return new Promise(r => wait.set(id, r)) }
await send('Page.enable'); await send('Network.enable'); await send('Network.setBlockedURLs', { urls: ['*oh-no-its-me.pages.dev*'], urlPatterns: [{ urlPattern: 'https://oh-no-its-me.pages.dev/*', block: true }] }).then(r => r?.code && send('Network.setBlockedURLs', { urls: ['*oh-no-its-me.pages.dev*'] }))
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 0, mobile: true }); await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await send('Emulation.setEmitTouchEventsForMouse', { enabled: true, configuration: 'mobile' })
await send('Page.navigate', { url }); await sleep(2500)
const r = await send('Runtime.evaluate', { returnByValue: true, expression: `JSON.stringify({phase:window.game?.phase,size:[innerWidth,innerHeight],mute:!document.getElementById('mute').hidden,sounds:!!window.SOUNDS})` }); console.log('open', r.result?.value)
const s = await send('Page.captureScreenshot', { format: 'png' }); if (s.data) writeFileSync(resolve('tools/shots/try.png'), Buffer.from(s.data, 'base64')) // the page itself, never the desktop
