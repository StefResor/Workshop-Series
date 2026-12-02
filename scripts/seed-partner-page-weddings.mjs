/**
 * Seed the Wedding Partners unlisted page (`partnerPage-weddings`).
 *
 * Usage:
 *   node --env-file=.env.local scripts/seed-partner-page-weddings.mjs
 *   node --env-file=.env.local scripts/seed-partner-page-weddings.mjs --commit
 *
 * Dry-run by default. --commit createOrReplace's the published document.
 * Re-running --commit overwrites Studio edits on this document.
 */
import { config as loadEnv } from 'dotenv'
import { createClient } from '@sanity/client'

loadEnv({ path: '.env.local', override: false })
loadEnv({ override: false })

const commit = process.argv.includes('--commit')

const token = process.env.SANITY_API_WRITE_TOKEN?.trim()
if (!token) {
  console.error('Missing SANITY_API_WRITE_TOKEN')
  process.exit(1)
}

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'dx57inng',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2026-07-27',
  token,
  useCdn: false,
})

const DOC_ID = 'partnerPage-weddings'

const doc = {
  _id: DOC_ID,
  _type: 'partnerPage',
  title: 'Wedding Partners',
  slug: { _type: 'slug', current: 'weddings' },
  isActive: true,
  eyebrow: 'The Connection Workshop · Wedding Partners',
  headline: 'For Better Relationships',
  audienceLine: 'For wedding planners',
  subhead: 'Practical skills for the best day of your life.',
  lede: 'A two-part relationship skills workshop for the people who make up your wedding community. Weddings bring together families, friends, and a whirlwind of emotions. These sessions offer practical tools for communicating effectively, navigating difficult emotions, and handling disagreements constructively.',
  workshops: [
    {
      _key: 'workshop-1',
      _type: 'partnerWorkshop',
      label: 'Workshop #1',
      topics: [
        `"I'm Right, You're Wrong," the fight that never ends…`,
        'Listening to Understand',
      ],
      durationMinutes: 90,
      format: 'Live on Zoom',
    },
    {
      _key: 'workshop-2',
      _type: 'partnerWorkshop',
      label: 'Workshop #2',
      topics: ['The Art & Skill of Acceptance', 'The Art of the Apology'],
      durationMinutes: 90,
      format: 'Live on Zoom',
    },
  ],
  workshopsNote:
    'The two workshops complement each other but can be booked independently, with flexible scheduling.',
  whoItsFor:
    'Open to everyone involved in the wedding experience: couples, parents, siblings, friends, wedding parties, and wedding planners themselves. The workshops are conversational and engaging, not classroom-like or overly academic.',
  steps: [
    {
      _key: 'step-1',
      _type: 'partnerStep',
      title: 'Request a date',
      body: "Tell Stef which workshop(s) you're interested in and roughly when.",
    },
    {
      _key: 'step-2',
      _type: 'partnerStep',
      title: 'Confirm & pay',
      body: 'Once your date is set, payment is made in advance by you, the couple, or another designated organizer.',
    },
    {
      _key: 'step-3',
      _type: 'partnerStep',
      title: 'Gather your group',
      body: 'Each 90-minute session is reserved exclusively for your group, separate from open-enrollment workshops. Stef sends the Zoom link to the organizer.',
    },
  ],
  partnerRate: 79, // CONFIRM WITH STEF
  minPeople: 6,
  pricingNotes: [
    'Wedding partner rate',
    'Private session for your group',
    'Payment required in advance',
  ],
  partnerHeading: 'An ongoing resource for your business',
  partnerBody:
    'Stef would love to become an ongoing resource for you and your clients, helping you offer a more holistic approach to wedding planning, one that supports not only a beautiful wedding day but also the relationships that make it meaningful.',
  facilitatorBio:
    'Stefanie Schumacher, MS, LPC. Private practice psychotherapist with over ten years of experience in trauma, mindfulness, and relationship skills building.',
  disclaimer: 'Educational workshops, not psychotherapy.',
  ctaLabel: 'Request a date',
  seoTitle: 'Wedding Partners — The Connection Workshop',
  seoDescription:
    'A two-part relationship skills workshop for the people who make up your wedding community.',
}

async function main() {
  console.log(
    commit
      ? 'MODE: --commit (will createOrReplace partnerPage-weddings)'
      : 'MODE: dry-run (pass --commit to write)',
  )
  console.log(JSON.stringify(doc, null, 2))

  const existing = await client.fetch(
    `*[_id == $id][0]{ _id, title, "slug": slug.current, isActive, partnerRate }`,
    { id: DOC_ID },
  )
  console.log('Existing:', existing || '(none)')

  if (!commit) {
    console.log('\nDry run. Re-run with --commit to write.')
    return
  }

  const result = await client.createOrReplace(doc)
  console.log('Wrote', result._id, result._rev)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
