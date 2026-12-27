// The licence packs (approved by Deepanshu, 27 Dec 2026), before GST. The app keeps the same numbers in its database (table
// price_packs, update 0365), where the AI sales rep and Billing read them: change both together.
export type Currency = 'INR' | 'USD'
export type Money = Record<Currency, number>
export type Pack = { key: string; name: string; users: number; leads: number; month: Money; yearly: Money; user: Money; leads100: Money; bar: string; blurb: string; featured?: boolean }

export const PACKS: Pack[] = [
  { key: 'starter', name: 'Starter', users: 5, leads: 200, month: { INR: 4999, USD: 99 }, yearly: { INR: 3999, USD: 79 }, user: { INR: 599, USD: 15 }, leads100: { INR: 999, USD: 12 },
    bar: 'bar-magenta', blurb: 'For a small team that wants every lead answered.' },
  { key: 'growth', name: 'Growth', users: 10, leads: 600, month: { INR: 9999, USD: 199 }, yearly: { INR: 7999, USD: 159 }, user: { INR: 599, USD: 15 }, leads100: { INR: 999, USD: 12 },
    bar: 'bar-blue', blurb: 'For a sales team running ads every month.', featured: true },
  { key: 'scale', name: 'Scale', users: 25, leads: 1500, month: { INR: 19999, USD: 399 }, yearly: { INR: 15999, USD: 319 }, user: { INR: 599, USD: 15 }, leads100: { INR: 799, USD: 12 },
    bar: 'bar-orange', blurb: 'For larger teams and developers with several projects.' },
]
export const SETUP: Money = { INR: 9999, USD: 149 }
/** Past this size a person quotes. */
export const MAX_USERS = 40
export const MAX_LEADS = 3000

export const money = (n: number, cur: Currency) => (cur === 'USD' ? `$${n.toLocaleString('en-US')}` : `₹${n.toLocaleString('en-IN')}`)

export type Bill = { pack: Pack; base: number; extraUsers: number; usersCost: number; leadBlocks: number; leadsCost: number; total: number }
/** A pack's monthly bill for a team: the pack, its extra users, and extra leads per started 100. */
export function bill(pack: Pack, users: number, leads: number, cur: Currency, yearly: boolean): Bill {
  const base = (yearly ? pack.yearly : pack.month)[cur]
  const extraUsers = Math.max(0, users - pack.users)
  const leadBlocks = Math.ceil(Math.max(0, leads - pack.leads) / 100)
  const usersCost = extraUsers * pack.user[cur]
  const leadsCost = leadBlocks * pack.leads100[cur]
  return { pack, base, extraUsers, usersCost, leadBlocks, leadsCost, total: base + usersCost + leadsCost }
}

/** The right pack: the biggest one within 25% of the cheapest bill, by the monthly ₹ prices, so it is the same pack in $ and
 *  when paid yearly (the AI sales rep's rule too: price_pick in the app). `cheaper`: a pack that costs less with extras, which
 *  the page says openly. */
export function pickPack(users: number, leads: number, cur: Currency, yearly: boolean): { best: Bill; cheaper: Bill | null } | null {
  if (users > MAX_USERS || leads > MAX_LEADS) return null
  const rank = PACKS.map((p) => bill(p, users, leads, 'INR', false).total)
  const min = Math.min(...rank)
  let i = PACKS.length - 1
  while (rank[i] > 1.25 * min) i--
  const best = bill(PACKS[i], users, leads, cur, yearly)
  const low = PACKS.map((p) => bill(p, users, leads, cur, yearly)).reduce((a, b) => (b.total < a.total ? b : a))
  return { best, cheaper: low.total < best.total ? low : null }
}
