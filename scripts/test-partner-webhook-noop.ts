/**
 * Partner / no-slug Stripe checkouts must 200 without Sanity or Resend writes.
 *
 * Usage:
 *   npx tsx scripts/test-partner-webhook-noop.ts
 *
 * Optional live probe (needs a running Next server + STRIPE_WEBHOOK_SECRET):
 *   VERIFY_BASE_URL=http://localhost:3000 npx tsx scripts/test-partner-webhook-noop.ts
 */
import assert from 'node:assert/strict'
import { config as loadEnv } from 'dotenv'
import Stripe from 'stripe'
import { targetsForDoc } from '../app/api/revalidate/route'
import { isNonWorkshopCheckout } from '../lib/stripe-checkout'
import { partnerInquiryPrefill } from '../lib/partner-inquiry'

loadEnv({ path: '.env.local' })
loadEnv()

assert.equal(isNonWorkshopCheckout({}), true)
assert.equal(isNonWorkshopCheckout(null), true)
assert.equal(isNonWorkshopCheckout({ offer: 'wedding-partner' }), true)
assert.equal(
  isNonWorkshopCheckout({
    offer: 'wedding-partner',
    workshop_slug: '',
  }),
  true,
)
assert.equal(
  isNonWorkshopCheckout({
    workshop_slug: 'im-right-youre-wrong-the-fight-that-never-ends',
    series_slug: 'fall-2026',
  }),
  false,
)
assert.equal(
  isNonWorkshopCheckout({
    session_slug: 'im-right-youre-wrong-the-fight-that-never-ends',
    series_slug: 'fall-2026',
  }),
  false,
)

console.log('isNonWorkshopCheckout assertions passed')

const weddingsInquiry = partnerInquiryPrefill('partner-weddings')
assert.equal(weddingsInquiry?.message, 'Wedding partner workshop inquiry')
assert.equal(partnerInquiryPrefill('workshop-1'), null)
console.log('partnerInquiryPrefill assertions passed')

const partnerTargets = targetsForDoc({
  _type: 'partnerPage',
  slug: { current: 'weddings' },
})
assert.deepEqual(partnerTargets, [
  { kind: 'path', path: '/partners/weddings' },
])
assert.deepEqual(targetsForDoc({ _type: 'partnerPage' }), [])
console.log('partnerPage revalidate targets passed')

const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim()
const base = process.env.VERIFY_BASE_URL

async function probeLiveWebhook() {
  if (!secret || !base) {
    console.log(
      'Skipping HTTP probe (set STRIPE_WEBHOOK_SECRET and VERIFY_BASE_URL to hit the route).',
    )
    return
  }

  const payload = JSON.stringify({
    id: 'evt_partner_noop_test',
    object: 'event',
    api_version: '2025-01-27.acacia',
    created: Math.floor(Date.now() / 1000),
    livemode: false,
    pending_webhooks: 1,
    request: { id: null, idempotency_key: null },
    type: 'checkout.session.completed',
    data: {
      object: {
        id: 'cs_test_partner_noop',
        object: 'checkout.session',
        payment_status: 'paid',
        customer_details: { email: 'noreply@example.com', name: 'No Op' },
        metadata: {},
        amount_total: 25200,
        currency: 'usd',
      },
    },
  })

  const header = Stripe.webhooks.generateTestHeaderString({
    payload,
    secret,
  })

  const res = await fetch(`${base.replace(/\/$/, '')}/api/stripe/webhook`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'stripe-signature': header,
    },
    body: payload,
  })
  const json = (await res.json().catch(() => null)) as {
    received?: boolean
    error?: string
  } | null

  console.log('HTTP probe:', res.status, json)
  assert.equal(res.status, 200)
  assert.equal(json?.received, true)
  console.log(
    'HTTP probe passed — 200 with no workshop_slug (route must not 500).',
  )
}

probeLiveWebhook().catch((err) => {
  console.error(err)
  process.exit(1)
})
