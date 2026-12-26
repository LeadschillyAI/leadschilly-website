// One place for the links and contact details used across the site.
// Anything marked TODO must be filled in before the site goes live on leadschilly.com.

export const SITE = {
  name: 'Leadschilly',
  legalName: 'Leadschilly Technologies Pvt. Ltd.',
  url: 'https://leadschilly.com',
  tagline: 'The AI sales team for real estate firms',
  description:
    'Leadschilly answers every property lead on WhatsApp in seconds, qualifies buyers and books site visits for brokers, channel partners and developers.',
  address: 'WorkFlo, Ranka Junction, Vijinapura Village, KR Puram Hobli, Bengaluru 560016',
  addressParts: {
    streetAddress: 'WorkFlo, Ranka Junction, Vijinapura Village, KR Puram Hobli',
    addressLocality: 'Bengaluru',
    addressRegion: 'Karnataka',
    postalCode: '560016',
    addressCountry: 'IN',
  },
  cin: 'U62011KA2024PTC196250',
  gstin: '29AAGCL0812J1ZI',
  email: 'admin@leadschilly.com',
  whatsappDisplay: '080 6217 8859',
  phoneIntl: '+91-80-6217-8859',
  sameAs: [
    'https://www.linkedin.com/company/leadschilly-com',
    'https://www.facebook.com/leadschilly/',
    'https://www.instagram.com/leadschilly/',
    'https://x.com/leadschilly',
  ],
}

// Google Tag Manager container. It loads GA4 (G-DS81JJZWY7) and Clarity, and only after the visitor accepts cookies.
export const GTM_ID = 'GTM-5LNQKJN2'
// GA4 Measurement ID, kept for reference; GA4 is now loaded through Tag Manager, not directly.
// Stream "leadschilly.com - GA4" in property 340446040 (sent by Deepanshu, 27 Oct 2026).
export const GA_ID = 'G-DS81JJZWY7'

// Is our own WhatsApp number (080 6217 8859) answered by the Leadschilly AI?
// false (27 Oct 2026): the number is still on the WhatsApp Business phone app and a person replies, so the site
// must not promise an AI reply. Set to true the day the number is connected in my.leadschilly.com with the AI on.
export const AI_ON_OUR_NUMBER = false

export const LINKS = {
  whatsappHi: 'https://wa.me/918062178859?text=Hi',
  whatsapp: 'https://wa.me/918062178859',
  login: 'https://my.leadschilly.com',
  // Main button (6 Dec 2026): self-serve free 14-day trial at my.leadschilly.com/start.
  trial: 'https://my.leadschilly.com/start?utm_source=website&utm_campaign=free_trial',
  // 30-day pilot: offered only after a sales conversation, so it opens WhatsApp, not a sign-up.
  pilot: 'https://wa.me/918062178859?text=' + encodeURIComponent("Hi, I'd like to talk about a 30-day pilot"),
  // Leadschilly Sales → Calendar "Video call" (30 min). Each booking becomes a lead there (source: booking page).
  demo: 'https://my.leadschilly.com/b/leadschilly-sales-video-call-d753?utm_source=website&utm_campaign=book_demo',
}

export const NAV = [
  { href: '/how-it-works/', label: 'How it works' },
  { href: '/pricing/', label: 'Do it yourself' },
  { href: '/ai-automation/', label: 'Done for you' },
  { href: '/blog/', label: 'Blog' },
  { href: '/developers/', label: 'Developers' },
]

export const LEGAL = [
  { href: '/terms/', label: 'Terms (India)' },
  // { href: '/terms-international/', label: 'Terms (International)' }, // on hold until the LLC is confirmed
  { href: '/privacy-policy/', label: 'Privacy policy' },
  { href: '/refund-policy/', label: 'Refund policy' },
  { href: '/data-protection/', label: 'Data protection (DPDP Act, India)' },
  { href: '/gdpr/', label: 'GDPR (EU users)' },
]
