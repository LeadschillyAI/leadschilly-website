// The live demo page (/try/, #226) as a visitor on a phone and a laptop, with a stand-in for my.leadschilly.com/api/demo: the chat,
// the owner's side, the written conversation when the live one can't answer, the details form, no sideways scroll, fast on a phone.
// Run after `npm run build`: node scripts/try-check.mjs [folder for screenshots]   (needs Playwright's Chromium)
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const { chromium } = createRequire(import.meta.url)('playwright')
const DIST = new URL('../dist', import.meta.url).pathname, SHOTS = process.argv[2]
const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', woff2: 'font/woff2', webp: 'image/webp', png: 'image/png' }
const server = createServer((req, res) => {
  let file = DIST + req.url.split('?')[0]
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  if (!existsSync(file)) { res.writeHead(404); res.end(); return }
  res.writeHead(200, { 'content-type': TYPES[file.split('.').pop()] ?? 'application/octet-stream' }); res.end(readFileSync(file))
}).listen(4557)
let failed = 0
const check = (name, ok) => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`) }
const browser = await chromium.launch()
const PHONE = { viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true }, LAPTOP = { viewport: { width: 1440, height: 900 } }
const card = { name: 'Asha', configuration: '3 BHK', location: 'Whitefield', budget: '₹1.2 Cr' }
const ANSWERS = [
  { live: true, reply: 'Lakeview Demo Residences fits. When would you like to visit?', buttons: ['Sat 11 AM', 'Sun 3 PM'], left: 19, ended: false, owner: { card, score: 60, heat: 'Warm', booked: null, brief: null } },
  { live: true, reply: 'Done! Your site visit is booked for Sat 11 AM. (A demo: nothing was really booked.)', buttons: [], left: 18, ended: false,
    owner: { card, score: 80, heat: 'Hot', booked: { label: 'Sat 11 AM', text: 'Site visit booked: Sat 11 AM', item: null }, brief: '1 new site visit booked by your AI team: Asha, 3 BHK, Whitefield, ₹1.2 Cr, Sat 11 AM.' } },
]
async function visit(options, api = {}) {
  const context = await browser.newContext(options), page = await context.newPage()
  page.sent = []; page.errors = []
  page.on('pageerror', (e) => page.errors.push(String(e)))
  await context.route('**/cdn-cgi/trace', (r) => r.fulfill({ status: 200, body: 'loc=IN\n' }))
  await context.route(/googletagmanager|clarity/, (r) => r.abort())
  await context.route('https://my.leadschilly.com/**', async (r) => {
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type' }
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors })
    const action = r.request().url().split('/').pop(), b = r.request().postDataJSON()
    page.sent.push([action, b])
    const n = page.sent.filter((x) => x[0] === 'send').length
    const out = api[action]?.(b, n) ?? (action === 'start' ? { live: true, token: 'a'.repeat(64) } : action === 'send' ? ANSWERS[Math.min(n, 2) - 1] : { ok: true })
    if (out === 'down') return r.abort()
    await r.fulfill({ status: out.status ?? 200, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(out) })
  })
  await page.goto('http://localhost:4557/try/')
  return page
}
const fits = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)
const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/try-${name}.png`, fullPage: true }) }
const text = (p, s) => p.locator(s).innerText()

async function person(who, opt) {
  const p = await visit(opt)
  check(`${who}: the page fits, says it is a demo of a made-up firm and that nothing is sent to a phone`, await fits(p) && /made-up firm.*nothing is sent to your phone/s.test(await text(p, '#try-note')))
  check(`${who}: the first message says it is an AI assistant; nothing is asked of the server yet`, /AI assistant/.test(await text(p, '#try-log')) && p.sent.length === 0)
  await p.fill('#try-text', '3 BHK in Whitefield, 1.2 Cr, I am Asha'); await p.locator('.try-form button').click()
  await p.waitForSelector('#try-picks button:has-text("Sat 11 AM")')
  check(`${who}: the AI answers and the owner's side fills in (${(await text(p, '#to-score'))})`, /60 · Warm/.test(await text(p, '#to-score')) && (await text(p, '#to-name')) === 'Asha' && /Whitefield/.test(await text(p, '#to-fields')) && /No visit yet/.test(await text(p, '#to-book')))
  await p.click('#try-picks button:has-text("Sat 11 AM")')
  await p.waitForSelector('#to-book.done')
  check(`${who}: a tapped time books the visit; the calendar and the morning brief show it`, /Site visit booked: Sat 11 AM/.test(await text(p, '#to-book')) && /Asha, 3 BHK/.test(await text(p, '#to-brief')) && await fits(p))
  check(`${who}: buttons are big enough to tap`, (await p.locator('.try-form button, #lead-form button, .try-get .btn').evaluateAll((es) => es.every((e) => e.getBoundingClientRect().height >= 44))))
  check(`${who}: ${who === 'phone' ? 'a line in the chat points to the owner\'s side below it' : 'both sides are in view together'}`, (await p.isVisible('#try-peek')) === (who === 'phone') && /Sat 11 AM/.test(await p.textContent('#try-peek')))
  await shot(p, who)
  await p.reload(); await p.waitForSelector('#to-book.done')
  check(`${who}: a reload carries on with the same chat`, (await p.locator('.tm.me').count()) === 2 && p.sent.filter((x) => x[0] === 'start').length === 1)
  await p.click('#lead-form button')
  const e1 = await text(p, '#lead-err')
  await p.fill('#lead-form [name=name]', 'Asha'); await p.fill('#lead-form [name=phone]', '98450'); await p.click('#lead-form button'); const e2 = await text(p, '#lead-err')
  await p.fill('#lead-form [name=phone]', '98450 12345'); await p.click('#lead-form button'); const e3 = await text(p, '#lead-err')
  check(`${who}: details need a name, a whole number and the tick, unticked at first ("${e1}" "${e2}" "${e3}")`, /name/.test(e1) && /10 digits/.test(e2) && /Tick/.test(e3) && !p.sent.some((x) => x[0] === 'lead'))
  await p.check('#lead-form [name=consent]'); await p.click('#lead-form button'); await p.waitForSelector('#lead-done:not([hidden])')
  const l = p.sent.find((x) => x[0] === 'lead')[1]
  check(`${who}: with the tick they are sent once, with the chat they had`, l.consent === true && l.phone === '98450 12345' && l.token === 'a'.repeat(64) && p.sent.filter((x) => x[0] === 'lead').length === 1)
  check(`${who}: the trial button goes to the 14-day trial`, /my\.leadschilly\.com\/start\?.*live_demo/.test(await p.getAttribute('#try-trial', 'href')))
  check(`${who}: no script errors`, p.errors.length === 0)
  await p.context().close()
}
async function written(name, api, words) {
  const p = await visit({ ...PHONE, reducedMotion: 'reduce' }, api)
  await p.fill('#try-text', 'Hi'); await p.locator('.try-form button').click()
  await p.waitForSelector('#to-book.done', { timeout: 20000 })
  check(`${name}: the written conversation plays to "Visit booked", labelled "Example conversation"`, (await text(p, '#try-tag')) === 'Example conversation' && words.test(await text(p, '#try-log')) && /Sat 11 AM/.test(await text(p, '#to-brief')) && await p.isDisabled('#try-text') && p.errors.length === 0)
  await shot(p, 'written')
  await p.context().close()
}
async function edges() {
  let p = await visit(PHONE, { send: (b, n) => (n === 1 ? { status: 429, error: 'Too fast. Wait a moment.' } : ANSWERS[0]) })
  await p.fill('#try-text', 'Hi'); await p.locator('.try-form button').click(); await p.waitForSelector('.tm.sys')
  check('too fast: it says so and the chat goes on', /Too fast/.test(await text(p, '.tm.sys')) && !(await p.isDisabled('#try-text')))
  await p.context().close()
  p = await visit(PHONE, { send: () => ({ ...ANSWERS[0], reply: '<img src=x onerror=alert(1)>', ended: true, buttons: [] }) })
  await p.fill('#try-text', '<b>hi</b>'); await p.locator('.try-form button').click(); await p.waitForFunction(() => document.querySelector('#try-text').disabled)
  check('an ended chat closes; what is typed or answered is shown as text, never as a page', (await p.locator('#try-log img, #try-log b').count()) === 0 && /onerror/.test(await text(p, '#try-log')))
  await p.context().close()
}
async function speed() {
  const context = await browser.newContext(PHONE), page = await context.newPage(), cdp = await context.newCDPSession(page)
  await context.route(/googletagmanager|clarity|cdn-cgi/, (r) => r.abort())
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 100, downloadThroughput: 9e6 / 8, uploadThroughput: 3e6 / 8 })
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await page.goto('http://localhost:4557/try/', { waitUntil: 'load' })
  const ms = await page.evaluate(() => Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd))
  check(`on a phone's 4G the page loads in ${ms} ms (under 2,500)`, ms > 0 && ms < 2500)
  await page.goto('http://localhost:4557/')
  check('the homepage\'s "Try it yourself" opens the demo', (await page.getAttribute('#hero-try', 'href')) === '/try/')
}
await speed()
await Promise.all([person('phone', PHONE), person('laptop', LAPTOP), edges(),
  written("the day's money used up", { start: () => ({ live: false, why: 'day_money' }) }, /resting right now/), written('this visitor has used their demos', { start: () => ({ live: false, why: 'visitor' }) }, /used today's live demos/),
  written('the server not answering', { start: () => 'down' }, /resting right now/), written('the AI down mid-chat', { send: () => ({ live: false, why: 'ai' }) }, /resting right now/)])
await browser.close(); server.close()
console.log(failed ? `${failed} failed` : 'All passed'); process.exit(failed ? 1 : 0)
