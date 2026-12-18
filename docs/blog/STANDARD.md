# Leadschilly blog: article standard and publishing rules

Owner: Claude (writer and reviewer). Approved by Deepanshu, 18 Dec 2026: "You only check the blog quality and approve. Don't wait for me."
Calendar: `docs/blog/CALENDAR.md`. Posts: `src/content/blog/<slug>.md` (format in README.md).

## Who reads it, and the job of every article
Readers: sales and presales heads at builders and developers, owners of channel-partner firms, and brokers/realtors. India first.
Every article must (1) rank on Google and get quoted by ChatGPT, Perplexity, Gemini and Google AI answers for a problem real estate teams search, and (2) show the reader how to fix it by hand, then how Leadschilly helps them grow. Success = demos and trials, not visitors.

## Structure (in this order)
1. Frontmatter: `title` (the main keyword near the start; with " | Leadschilly" added by the site, keep it at or under 60 characters where possible), `description` (140-160 characters, main keyword, written to be clicked), `pubDate`, `author: "Team Leadschilly"`, `tags` (pillar name first), `faqs` (4-6), `draft`.
2. Opening: a direct 40-60 word answer to the title's question in the first paragraph. Main keyword in the first 100 words.
3. 4-7 `##` sections with headings phrased as the questions people type. Each section opens with a 1-2 sentence answer and makes sense on its own.
4. At least one thing the reader can use today: a template, checklist, schedule, table or worked example in rupees.
5. `## How Leadschilly helps builders, channel partners and realtors grow` (required, 150-250 words). Open with the brand line: "Leadschilly is the AI sales team for real estate firms: it answers every lead on WhatsApp, qualifies the buyer and books the site visit." Then three bullets tied to THIS article's problem:
   - **Builders and developers:** link to /ai-automation/ (done-for-you, "contact to know price").
   - **Channel partners:** link to the free trial (https://my.leadschilly.com/start?utm_source=blog&utm_campaign=<slug>).
   - **Brokers and realtors:** same trial link or /how-it-works/.
   "Grow" means mechanisms (more of the leads you already pay for reach a site visit, no lead lost when a rep leaves, ad money moved to sources that bring visits). Never a number, percentage or result.
6. A one-line close with the demo link: https://my.leadschilly.com/b/leadschilly-sales-video-call-d753?utm_source=blog&utm_campaign=<slug>
7. Sources line in italics for every outside fact.
FAQs live only in frontmatter (the site renders them and adds FAQ labels). 4-6 questions from Google "People also ask" / AI follow-ups, answers 40-80 words, complete on their own, not repeating a heading word for word.

Length 1,200-1,800 words. Indian context: rupees, lakh/crore, BHK, RERA, 99acres, MagicBricks, Housing.com, Meta lead ads.

## Keywords
One main keyword + 3-5 related. Main keyword in title, slug, description, first 100 words, one `##` heading. Variations used naturally. No stuffing: if a sentence reads awkwardly, the keyword goes. Until Google Keyword Planner is connected, check the keyword with a web search (autocomplete / People also ask / who ranks); if nobody searches it, swap to a better one from the same pillar and note it in the calendar.
Internal links: 2+ to other Leadschilly pages (published articles, /how-it-works/, /ai-automation/, /pricing/) with descriptive words. 1-2 links to trusted outside sources.

## What Leadschilly may claim (live on leadschilly.com, 13-16 Dec 2026). Nothing else.
- Replies to every new lead on WhatsApp in seconds, around the clock, on the firm's business number.
- Asks and saves budget, BHK/configuration, location and timeline; qualified leads only reach reps.
- Books the site visit (or video call) on the rep's calendar; reminders go out on their own; confirmed / no-show tracked.
- Hands over to a human rep with the full chat; when a rep types, the AI steps back for that lead.
- Collects leads from portal enquiry emails, Meta lead ads, website forms, WhatsApp and missed calls into one inbox; repeat enquiries from the same phone number join the existing lead.
- My Day for reps, Team Board for managers (reply speed, overdue follow-ups, visits per rep), Business Cockpit for owners.
- One-click calls through the firm's calling provider, with recordings on the lead.
- Buyer history stays with the firm when a rep leaves.
- Sends qualified / site visit / booked / lost / junk back to Meta so ads optimise for buyers who show up; cost per site visit by source.
- Free 14-day trial, no card needed, business ready in 2 minutes. Done-for-you "AI Sales Automation for Real Estate", contact to know price.
- AI replies in English, Hindi, Hinglish and Kannada only.

## Never
"CRM" for Leadschilly; GoHighLevel; BLR Realty; customer names, results, testimonials or numbers about Leadschilly; prices or plan names; the 30-day pilot; AI voice calls (coming soon); languages other than the four above; comparisons naming competitors; invented statistics, quotes or stories presented as real; copying any competitor's article structure or wording; WhatsApp to people who have not opted in (articles must advise consent).

## Review checklist (the reviewer must pass every line, or fix it, before draft becomes false)
1. Answers the title in the first paragraph; useful to a sales head even if they never buy Leadschilly.
2. Every outside fact has a working source; no number without one.
3. Only claims from the list above; nothing from Never.
4. Growth section present, tailored to this article, three audiences, correct links.
5. Keyword placement done; title/description lengths ok; 2+ internal links resolve (check the file or page exists).
6. 4-6 FAQs, 40-80 words each.
7. Plain, specific English; no filler openers ("In today's fast-paced world"), no AI clichés, no repeated points.
8. `npm run build` passes.
9. Not a near-copy of another page in this blog or of a competitor's article (Sell.Do, LeadSquared, Privyr, Leadrat, Cratio publish on the same topics: take a different angle and structure).
If an article cannot be fixed to pass by its publish time, keep `draft: true`, mark the calendar row "Held: <reason>", and publish nothing that day.

## Workflow
- Writer run (daily 6:43 PM IST): if tomorrow's row is "Planned", write the article with `draft: true`, push to main, set row to "Drafted".
- Reviewer run (daily 8:47 AM IST, a separate session that did not write it): for today's "Drafted" row, review against the checklist, fix, set `draft: false`, push, confirm the page loads on leadschilly.com/blog/<slug>/, set row to "Published <date>". Then append one log line to the project doc `claude/blog-log.md`.
- Every 90 days: refresh articles with impressions but few clicks (better title/description, updated facts, `updatedDate`).
- Slow down to 2 a week if two articles in a row are Held, or if under half of published articles are indexed by day 45.
