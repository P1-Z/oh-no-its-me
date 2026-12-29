// the days every holiday is on: node tools/dates.js [year...]
globalThis.Looks = { INK: '', paint() { }, dot() { } }; const Core = require('../core.js'); require('../holidays.js')
const days = []; for (const y of process.argv.slice(2).map(Number).concat(process.argv[2] ? [] : [2026, 2027, 2028])) for (let d = new Date(y, 0, 1, 12); d.getFullYear() === y; d.setDate(d.getDate() + 1)) days.push(+d)
const text = ms => { const d = new Date(ms); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() }, open = {}
for (const ms of [...days, days.at(-1) + 864e5]) { const on = ms > days.at(-1) ? [] : Feast.today(ms).names; for (const k of on) open[k] ??= ms; for (const k in open) if (!on.includes(k)) { console.log(text(open[k]).padEnd(11), 'to', text(ms - 864e5).padEnd(11), k); delete open[k] } }
let f = Feast.today(+new Date(2026, 11, 4, 12)), g = Feast.today(+new Date(2026, 11, 4, 19)), h = Feast.today(+new Date(2026, 11, 11, 20)); console.log('Hanukkah 2026, candles: 4 Dec noon', f.candles, ', 4 Dec evening', g.candles, ', 11 Dec evening', h.candles)
console.log('twist on 4 July:', [2026, 2027, 2028].map(y => Core.daily(new Date(y, 6, 4, 15)).mode).join(' '), ' today:', JSON.stringify(Core.daily(Date.UTC(2026, 11, 29, 12))))
