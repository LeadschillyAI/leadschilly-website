// RSS feed of published blog posts, so feed readers, search engines and AI tools pick up new articles quickly.
import { getCollection } from 'astro:content'
import { SITE } from '../../config'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export async function GET() {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf())
  const items = posts
    .map((p) => `<item><title>${esc(p.data.title)}</title><link>${SITE.url}/blog/${p.id}/</link><guid>${SITE.url}/blog/${p.id}/</guid><pubDate>${p.data.pubDate.toUTCString()}</pubDate><description>${esc(p.data.description)}</description></item>`)
    .join('')
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Leadschilly blog</title><link>${SITE.url}/blog/</link><description>${esc('Practical guides for real estate sales teams: lead response, site visits, WhatsApp and presales.')}</description><language>en-in</language>${items}</channel></rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
