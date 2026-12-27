// serves the game at http://localhost:<port> and stops by itself after <seconds>
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { resolve, join, extname, sep } from 'node:path'
const [port = 5311, secs = 600] = process.argv.slice(2).map(Number), root = resolve('.')
http.createServer(async (q, r) => {
  const f = join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'))
  try { if (!f.startsWith(root + sep)) throw 0; const b = await readFile(f); r.setHeader('content-type', { '.html': 'text/html', '.js': 'text/javascript' }[extname(f)] ?? 'application/octet-stream'); r.end(b) } catch { r.statusCode = 404; r.end() }
}).listen(port, '127.0.0.1', () => console.log('http://localhost:' + port))
setTimeout(() => process.exit(), secs * 1000)
