// The Academy lessons. `mp4` plays from this site; fill `youtube` with a video's id to play it from YouTube instead.
// Every screen in these films is the app's sample version with a made-up firm. Say nothing here that isn't live.
export interface Lesson { n: number; slug: string; title: string; pain: string; learn: string[]; who: string; secs: number; youtube?: string }
export const LESSONS: Lesson[] = [
  { n: 1, slug: 'enquiry-to-booked-visit', title: 'One enquiry, from first message to booked visit', who: 'Owners', secs: 46,
    pain: 'A buyer asks at 11:40 at night and nobody answers.',
    learn: ['What the AI asks a new buyer on WhatsApp', 'How the buyer picks a visit time from your calendar', 'What your rep sees the next morning'] },
  { n: 2, slug: 'take-over-a-chat', title: 'Take over a chat from your AI', who: 'Owners and reps', secs: 51,
    pain: 'Your rep asks a buyer what he already told you.',
    learn: ['Where to read everything the buyer has said', 'How to take over, so the AI stops replying to him', 'How to hand the chat back'] },
  { n: 3, slug: 'leads-that-need-you', title: 'Which leads need you now', who: 'Owners and managers', secs: 57,
    pain: 'You paid for the leads, and nobody called them.',
    learn: ['How to see who is waiting, and for how long', 'How to log a call in two taps', 'How to open the full list with each lead’s owner'] },
  { n: 4, slug: 'ask-leadschilly', title: 'Ask Leadschilly a question', who: 'Owners', secs: 44,
    pain: 'You wait all day for one number from your team.',
    learn: ['How to ask in your own words', 'How to read the answer', 'What it can see, and what it never does'] },
  { n: 5, slug: 'connect-whatsapp', title: 'Connect your WhatsApp number', who: 'Owners', secs: 57,
    pain: 'You stop at the first step because you fear losing your chats.',
    learn: ['The three ways to connect, and which one fits you', 'What to keep ready before you start', 'What you will see on Facebook, and where to get help'] },
  { n: 6, slug: 'write-and-test-your-ai', title: 'Write what your AI says, then test it', who: 'Owners', secs: 50,
    pain: 'You worry the AI will promise something you never agreed to.',
    learn: ['How to answer six questions and get a draft', 'How to try it as a buyer', 'How to run practice chats before you publish'] },
]
