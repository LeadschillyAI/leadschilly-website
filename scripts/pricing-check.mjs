// The pricing page as a visitor sees it, on a phone and a laptop, from India and abroad (Cloudflare's country stood in):
// the packs in ₹ and $, the Annual switch, the remembered choice, the calculator's example bills, no old plan anywhere.
// Run after `npm run build`: node scripts/pricing-check.mjs [folder for screenshots]   (needs Playwright's Chromium)
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const { chromium } = createRequire(import.meta.url)('playwright')
const DIST = new URL('../dist', import.meta.url).pathname
const SHOTS = process.argv[2]
const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', woff2: 'font/woff2' }
const server = createServer((req, res) => {
  let file = DIST + req.url.split('?')[0]
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  if (!existsSync(file)) { res.writeHead(404); res.end(); return }
  res.writeHead(200, { 'content-type': TYPES[file.split('.').pop()] ?? 'application/octet-stream' })
  res.end(readFileSync(file))
}).listen(4555)

let failed = 0
const check = (name, ok) => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`) }
const browser = await chromium.launch()
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }
const LAPTOP = { viewport: { width: 1440, height: 900 } }

async function visit(country, options, timezoneId) {
  const context = await browser.newContext({ ...options, timezoneId })
  await context.route('**/cdn-cgi/trace', (r) => r.fulfill({ status: 200, body: `loc=${country}\n` }))
  await context.route(/googletagmanager|clarity/, (r) => r.abort())
  const page = await context.newPage()
  page.errors = []
  page.on('pageerror', (e) => page.errors.push(String(e)))
  await page.goto('http://localhost:4555/pricing/')
  await page.waitForTimeout(400)
  return page
}
const prices = async (p) => (await p.locator('[data-f=price]').allInnerTexts()).join(' ')
const pack = (p) => p.innerText('#calc-pack')

for (const [name, options] of [['phone', PHONE], ['laptop', LAPTOP]]) {
  const p = await visit('IN', options, 'Asia/Kolkata')
  check(`${name}, India: the packs in ₹ with GST`, await prices(p) === '₹4,999 ₹9,999 ₹19,999' && await p.innerText('#from-price') === '₹4,999' && (await p.innerText('[data-pack=growth]')).includes('Plus 18% GST'))
  check(`${name}: fits, no sideways scroll`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
  check(`${name}: 10 people, 300 leads is Growth ₹9,999`, await pack(p) === 'Growth: ₹9,999 a month')
  check(`${name}: and it says when a smaller pack with extras is cheaper`, (await p.innerText('#calc-other')).startsWith('Starter with extras comes to ₹8,993.'))
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/pricing-india-${name}.png`, fullPage: true })
  await p.fill('#calc-users', '13')
  check(`${name}: 13 people is ₹11,796`, await pack(p) === 'Growth: ₹11,796 a month')
  await p.fill('#calc-users', '60')
  check(`${name}: 60 people: Talk to us, no figure`, /Talk to us/.test(await pack(p)) && await p.locator('#calc-talk').isVisible())
  await p.fill('#calc-users', '10')
  await p.click('[data-val=year]')
  check(`${name}: Annual shows the yearly prices and setup free`, await prices(p) === '₹3,999 ₹7,999 ₹15,999' && (await p.locator('[data-f=setup]').allInnerTexts()).every((x) => x === 'Setup free') && await pack(p) === 'Growth: ₹7,999 a month')

  const q = await visit('SG', options, 'Asia/Singapore')
  check(`${name}, abroad: the packs in $, no Indian GST, no Bengaluru offer`, await prices(q) === '$99 $199 $399' && !(await q.innerText('#pricing')).includes('18% GST') && !await q.locator('#founding').isVisible())
  if (SHOTS) await q.screenshot({ path: `${SHOTS}/pricing-abroad-${name}.png`, fullPage: true })
  await q.click('[data-val=INR]')
  await q.reload()
  await q.waitForTimeout(400)
  check(`${name}: the visitor's own choice is remembered`, await prices(q) === '₹4,999 ₹9,999 ₹19,999')
  check(`${name}: no page errors`, !p.errors.length && !q.errors.length)
}
const dubai = await visit('AE', LAPTOP, 'Asia/Kolkata')
check('a visitor in Dubai with an Indian clock: $', await prices(dubai) === '$99 $199 $399')

const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : [join(dir, f.name)]))
const old = files(DIST).filter((f) => /\.(html|txt|js|xml)$/.test(f) && /14,999|39,999|not per user/.test(readFileSync(f, 'utf8')))
check(`no old plan on any page (${old.join(', ') || 'none'})`, !old.length)
const pilot = files(DIST).filter((f) => /\.html$/.test(f) && /30-day pilot/i.test(readFileSync(f, 'utf8'))).map((f) => f.slice(DIST.length))
console.log(`Pages that still mention the 30-day pilot: ${pilot.join(', ') || 'none'} (the legal pages wait for the Legal Counsel project)`)

await browser.close()
server.close()
process.exit(failed ? 1 : 0)
