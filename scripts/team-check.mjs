// "Your AI sales team" on the homepage and the playing chat in the hero (#225), as a visitor on a phone and a laptop: light and
// dark, India and abroad, motion on and off; the loops stop off screen; the page is in under 2.5 s on a phone's 4G.
// Run after `npm run build`: node scripts/team-check.mjs [folder for screenshots]   (needs Playwright's Chromium)
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { gzipSync } from 'node:zlib'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const { chromium } = createRequire(import.meta.url)('playwright')
const DIST = new URL('../dist', import.meta.url).pathname
const SHOTS = process.argv[2]
const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', woff2: 'font/woff2', webp: 'image/webp', png: 'image/png' }
const server = createServer((req, res) => {
  let file = DIST + req.url.split('?')[0]
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  if (!existsSync(file)) { res.writeHead(404); res.end(); return }
  const ext = file.split('.').pop(), body = readFileSync(file), zip = ['html', 'css', 'js', 'svg'].includes(ext)
  res.writeHead(200, { 'content-type': TYPES[ext] ?? 'application/octet-stream', ...(zip ? { 'content-encoding': 'gzip' } : {}) })
  res.end(zip ? gzipSync(body) : body)
}).listen(4556)

let failed = 0
const check = (name, ok) => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`) }
const browser = await chromium.launch()
const PHONE = { viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true }
const LAPTOP = { viewport: { width: 1440, height: 900 } }
async function visit(options, country = 'IN', before) {
  const context = await browser.newContext(options)
  await context.route('**/cdn-cgi/trace', (r) => r.fulfill({ status: 200, body: `loc=${country}\n` }))
  await context.route(/googletagmanager|clarity/, (r) => r.abort())
  const page = await context.newPage()
  page.errors = []; page.on('pageerror', (e) => page.errors.push(String(e)))
  if (before) await before(context, page)
  await page.goto('http://localhost:4556/')
  return page
}
const shown = (p) => p.locator('#hero-chat > *:not(.wait):not(.typing)').count()
const fits = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)
const running = (p, key) => p.locator(`[data-mate=${key}] .ait-pic *`).evaluateAll((es) => es.some((e) => { const s = getComputedStyle(e); return s.animationName !== 'none' && s.animationPlayState === 'running' }))
// Text against what is behind it: under 4.5:1 is too faint (large bold text passes at 3).
const faint = (p) => p.evaluate(() => {
  const rgb = (c) => c.match(/[\d.]+/g).map(Number), lum = (m) => { const v = m.slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4 }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2] }
  const bg = (e) => { for (let x = e; x; x = x.parentElement) { const c = rgb(getComputedStyle(x).backgroundColor); if (c.length < 4 || c[3] > .99) return c } return [255, 255, 255] }
  return [...document.querySelectorAll('#ai-team *')].filter((e) => e.offsetParent && !e.closest('.btn') && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => {
    const s = getComputedStyle(e), a = lum(rgb(s.color)), b = lum(bg(e)); return [e.textContent.trim().slice(0, 30), Math.round((Math.max(a, b) + .05) / (Math.min(a, b) + .05) * 10) / 10, parseFloat(s.fontSize) >= 24] }).filter((x) => x[1] < (x[2] ? 3 : 4.5)) })

for (const [who, opt] of [['phone', PHONE], ['laptop', LAPTOP]]) {
  const p = await visit(opt)
  check(`${who}: the page fits, no sideways scroll`, await fits(p))
  const size = async () => (await p.locator('#hero-chat').boundingBox()).height
  const h0 = await size()
  await p.locator('#hero-chat').scrollIntoViewIfNeeded()
  await p.waitForFunction(() => document.querySelectorAll('#hero-chat > .wait').length >= 5, null, { timeout: 8000 })
  const a = await shown(p); await p.waitForTimeout(4500); const b = await shown(p)
  check(`${who}: the hero's chat plays by itself (${a} → ${b} messages) and the page doesn't move`, b > a && await size() === h0)
  check(`${who}: it is labelled "Example conversation", with "Try it yourself"`, (await p.innerText('.hero figcaption')) === 'Example conversation' && await p.locator('#hero-try').isVisible())
  await p.locator('[data-mate=responder]').scrollIntoViewIfNeeded(); await p.waitForTimeout(500)
  check(`${who}: an agent's picture moves while it is on screen`, await running(p, 'responder'))
  const c = await shown(p)
  await p.locator('.ait-table').scrollIntoViewIfNeeded(); await p.evaluate(() => document.querySelector('.ait-table').scrollIntoView({ block: 'start' })); await p.waitForTimeout(3000)
  check(`${who}: off screen, the pictures and the chat stop`, !await running(p, 'responder') && Math.abs(await shown(p) - c) <= 1)
  const past = p.locator('.ait-track'), at = () => past.evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).m41)
  await p.locator('.ait-stop').scrollIntoViewIfNeeded(); await p.mouse.move(0, 0)
  const x0 = await at(); await p.waitForTimeout(400); const x1 = await at()
  await p.locator('.ait-stop').click(); const x2 = await at(); await p.waitForTimeout(400)
  check(`${who}: the past firms slide, and Pause stops them`, x1 < x0 && await at() === x2 && await p.locator('.ait-stop').innerText() === 'Play')
  const names = await p.locator('.ait-card h3').allInnerTexts()
  check(`${who}: seven AI Team Agents; only Call Notes is coming soon, and it stands still (${names.join(', ')})`, names.length === 7 && await p.locator('.ait-live').count() === 6 && await p.locator('.is-soon').getAttribute('data-mate') === 'calls'
    && await p.locator('.is-soon .ait-pic *').evaluateAll((es) => es.every((e) => getComputedStyle(e).animationName === 'none')))
  const soon = (await p.locator('.ait-soon').allInnerTexts()).join(' | ')
  check(`${who}: what isn't live yet says so (${soon})`, ['Instagram', 'Calls', 'No-show rebooking', 'Reading your website', '15-minute guided setup'].every((x) => soon.includes(x)))
  check(`${who}: every word is readable (${JSON.stringify((await faint(p)).slice(0, 4))})`, !(await faint(p)).length)
  check(`${who}: Growth ₹9,999 a month plus GST in India`, /₹9,999 a month plus GST, AI included/.test(await p.locator('.ait-table').innerText()))
  // BLR Realty is allowed only as a name in the past firms slider (Deepanshu, 29 Dec 2026).
  const words = (await p.locator('main').innerText()).replaceAll(await p.locator('.ait-past').innerText(), '')
  check(`${who}: never "CRM", a rival's name or a per-visit price`, !/\bCRM\b|GoHighLevel|BLR Realty|working CP firm|Cratio|Dreamteam|per booked visit/i.test(words))
  check(`${who}: no page errors ${p.errors.join(' ')}`, !p.errors.length)
  if (SHOTS) { await p.locator('#ai-team').screenshot({ path: join(SHOTS, `team-${who}.png`) }); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(3000); await p.screenshot({ path: join(SHOTS, `hero-${who}.png`) }) }
  await p.context().close()
}
{
  const p = await visit(PHONE, 'SG')
  await p.waitForTimeout(500)
  check('abroad: Growth $199 a month, no GST', /\$199 a month, AI included/.test(await p.locator('.ait-table').innerText()))
  await p.context().close()
}
{
  const p = await visit({ ...PHONE, colorScheme: 'dark', reducedMotion: 'reduce' })
  await p.locator('[data-mate=responder]').scrollIntoViewIfNeeded(); await p.waitForTimeout(3500)
  check('motion turned off (and a dark phone): the chat is whole and still, the pictures finished and still, every word readable', await p.locator('#hero-chat > .wait, #hero-chat > .typing').count() === 0 && !await running(p, 'responder')
    && await p.locator('.r-reply').evaluate((e) => getComputedStyle(e).opacity) === '1' && !(await faint(p)).length)
  await p.context().close()
}
{
  // A phone on 4G (the same line as the app's own check): 1.6 Mbit/s down, 150 ms, a slower processor.
  const p = await visit(PHONE, 'IN', async (context, page) => {
    const cdp = await context.newCDPSession(page)
    await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 })
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    await page.addInitScript(() => { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime }).observe({ type: 'largest-contentful-paint', buffered: true }) })
  })
  await p.waitForLoadState('load'); await p.waitForTimeout(500)
  const t = await p.evaluate(() => ({ lcp: Math.round(window.__lcp), load: Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd) }))
  check(`a phone on 4G: the first screen is there in ${t.lcp} ms, everything in ${t.load} ms (under 2,500)`, t.lcp < 2500 && t.load < 2500)
}
await browser.close(); server.close()
console.log(failed ? `${failed} FAILED` : 'All passed')
process.exit(failed ? 1 : 0)
