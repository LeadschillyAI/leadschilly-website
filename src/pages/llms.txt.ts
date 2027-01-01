// llms.txt: a plain-text map of the site for AI assistants (ChatGPT, Perplexity, Claude, Gemini). Rebuilt on every deploy.
import { getCollection } from 'astro:content'
import { SITE } from '../config'

export async function GET() {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf())
  const lines = [
    '# Leadschilly',
    '',
    '> Leadschilly is the AI sales team for real estate firms: it answers every lead on WhatsApp, qualifies the buyer and books the site visit. For builders, developers, channel partners and brokers in India.',
    '',
    '## Product',
    `- [How it works](${SITE.url}/how-it-works/): how a property lead becomes a booked site visit, and what reps, managers and owners see`,
    `- [Live demo](${SITE.url}/try/): play a buyer of a made-up firm and chat with the AI sales team`,
    `- [Academy](${SITE.url}/academy/): six short videos that show how to use Leadschilly`,
    `- [Do it yourself plans](${SITE.url}/pricing/): self-serve plans with a free 14-day trial`,
    `- [Done for you: AI Sales Automation for Real Estate](${SITE.url}/ai-automation/): set up and run for builders and developers`,
    `- [Developers](${SITE.url}/developers/): API and webhooks`,
    '',
    '## Guides for real estate sales teams',
    ...posts.map((p) => `- [${p.data.title}](${SITE.url}/blog/${p.id}/): ${p.data.description}`),
    '',
  ]
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
