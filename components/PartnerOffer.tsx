import Image from 'next/image'
import Link from 'next/link'
import type { PagePortrait, PartnerPage } from '@/lib/types'
import { urlForImage } from '@/lib/image'

const FALLBACK_SRC = '/stefanie-schumacher.webp'
const FALLBACK_WIDTH = 1024
const FALLBACK_HEIGHT = 951
const DEFAULT_ALT = 'Portrait of Stefanie Schumacher, MS, LPC, EMDR'

function paragraphs(body?: string) {
  return (body || '')
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
}

/** Last word of a 3+ word headline sits on its own line. */
function wrapHeadline(headline: string) {
  const parts = headline.trim().split(/\s+/).filter(Boolean)
  if (parts.length < 3) return headline
  const last = parts.pop() as string
  return (
    <>
      {parts.join(' ')}
      <br />
      {last}
    </>
  )
}

function dollars(n: number) {
  if (!Number.isFinite(n)) return ''
  return `$${Number.isInteger(n) ? n : n.toFixed(2)}`
}

function portraitImage(portrait?: PagePortrait) {
  const assetId = portrait?.asset?._id
  if (!assetId) {
    return {
      src: FALLBACK_SRC,
      width: FALLBACK_WIDTH,
      height: FALLBACK_HEIGHT,
      alt: DEFAULT_ALT,
    }
  }

  const dims = portrait.asset?.metadata?.dimensions
  const width = 480
  const height = dims?.aspectRatio
    ? Math.round(width / dims.aspectRatio)
    : dims?.width && dims?.height
      ? Math.round((width * dims.height) / dims.width)
      : FALLBACK_HEIGHT

  const src = urlForImage(
    {
      _type: 'image',
      asset: { _ref: assetId, _type: 'reference' },
      hotspot: portrait.hotspot,
      crop: portrait.crop,
    },
    { width },
  ).url()

  return {
    src,
    width,
    height,
    alt: portrait.alt?.trim() || DEFAULT_ALT,
  }
}

export function PartnerOffer({
  page,
  portrait,
}: {
  page: PartnerPage
  portrait?: PagePortrait
}) {
  const ctaHref = `/contact?topic=partner-${page.slug}`
  const ctaLabel = page.ctaLabel?.trim() || 'Request a date'
  const workshops = page.workshops || []
  const steps = page.steps || []
  const notes = (page.pricingNotes || []).map((n) => n.trim()).filter(Boolean)
  const minPeople = page.minPeople
  const minTotal =
    Number.isFinite(page.partnerRate) && Number.isFinite(minPeople)
      ? page.partnerRate * minPeople
      : null
  const payButtons = workshops.filter((w) => w.paymentLinkUrl?.trim())
  const headshot = portraitImage(portrait)

  return (
    <article className="partner-offer">
      <header className="page-hero">
        {page.eyebrow ? <span className="kicker">{page.eyebrow}</span> : null}
        <h1>{wrapHeadline(page.headline)}</h1>
        {page.audienceLine ? (
          <p className="partner-audience">{page.audienceLine}</p>
        ) : null}
        {page.subhead ? <p className="partner-subhead">{page.subhead}</p> : null}
        {paragraphs(page.lede).map((p) => (
          <p className="lede" key={p.slice(0, 48)}>
            {p}
          </p>
        ))}
        <div className="partner-hero-ctas">
          <Link className="btn" href={ctaHref}>
            {ctaLabel}
          </Link>
          {page.hasFlyer ? (
            <a className="partner-flyer-link" href={`/partners/${page.slug}/flyer`}>
              Download the flyer (PDF)
            </a>
          ) : null}
        </div>
      </header>

      {workshops.length > 0 ? (
        <section
          className="section partner-section"
          aria-labelledby="partner-workshops-heading"
        >
          <h2 id="partner-workshops-heading" className="section-heading section-title">
            The workshops
          </h2>
          <div className="partner-workshop-grid">
            {workshops.map((workshop, i) => (
              <article className="partner-workshop" key={workshop._key || workshop.label}>
                <span className="num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3>{workshop.label}</h3>
                {workshop.topics && workshop.topics.length > 0 ? (
                  <ul>
                    {workshop.topics.map((topic) => (
                      <li key={topic}>{topic}</li>
                    ))}
                  </ul>
                ) : null}
                <p className="partner-workshop-meta">
                  {[
                    workshop.durationMinutes
                      ? `${workshop.durationMinutes} min`
                      : null,
                    workshop.format,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </article>
            ))}
          </div>
          {page.workshopsNote ? (
            <p className="section-sub partner-note">{page.workshopsNote}</p>
          ) : null}
        </section>
      ) : null}

      {page.whoItsFor ? (
        <section
          className="section partner-section"
          aria-labelledby="partner-who-heading"
        >
          <h2 id="partner-who-heading" className="section-heading section-title">
            Who it’s for
          </h2>
          {paragraphs(page.whoItsFor).map((p) => (
            <p key={p.slice(0, 48)}>{p}</p>
          ))}
        </section>
      ) : null}

      {steps.length > 0 ? (
        <section
          className="section partner-section"
          aria-labelledby="partner-steps-heading"
        >
          <h2 id="partner-steps-heading" className="section-heading section-title">
            How it works
          </h2>
          <ol className="partner-steps">
            {steps.map((step, i) => (
              <li key={step._key || step.title}>
                <span className="n" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3>{step.title}</h3>
                  {step.body ? <p>{step.body}</p> : null}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <section
        className="section partner-section partner-pricing"
        aria-labelledby="partner-pricing-heading"
      >
        <h2 id="partner-pricing-heading" className="section-heading section-title">
          Pricing
        </h2>
        <p className="partner-rate">
          {dollars(page.partnerRate)}{' '}
          <span>per person, per workshop</span>
        </p>
        {minPeople && minTotal != null ? (
          <p className="partner-minimum">
            {`${minPeople}-person minimum (${dollars(minTotal)} per workshop)`}
          </p>
        ) : null}
        {page.standardRate != null && Number.isFinite(page.standardRate) ? (
          <p className="partner-standard">
            Standard rate {dollars(page.standardRate)}
          </p>
        ) : null}
        {notes.length > 0 ? (
          <ul className="partner-pricing-notes">
            {notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        ) : null}

        {payButtons.length > 0 ? (
          <div className="partner-pay">
            <p className="kicker">Already confirmed a date? Pay here</p>
            <div className="partner-pay-buttons">
              {payButtons.map((workshop) => (
                <a
                  key={workshop._key || workshop.paymentLinkUrl}
                  className="btn"
                  href={workshop.paymentLinkUrl}
                >
                  Pay for {workshop.label}
                </a>
              ))}
            </div>
          </div>
        ) : null}

        <div className="partner-pricing-cta">
          <Link className="btn" href={ctaHref}>
            {ctaLabel}
          </Link>
        </div>
      </section>

      {page.partnerHeading || page.partnerBody ? (
        <section
          className="section partner-section"
          aria-labelledby="partner-resource-heading"
        >
          <h2
            id="partner-resource-heading"
            className="section-heading section-title"
          >
            {page.partnerHeading || 'An ongoing resource'}
          </h2>
          {paragraphs(page.partnerBody).map((p) => (
            <p key={p.slice(0, 48)}>{p}</p>
          ))}
        </section>
      ) : null}

      {page.facilitatorBio ? (
        <section
          className="section partner-section partner-facilitator"
          aria-labelledby="partner-facilitator-heading"
        >
          <h2
            id="partner-facilitator-heading"
            className="section-heading section-title"
          >
            Facilitator
          </h2>
          <div className="partner-facilitator-row">
            <div className="partner-facilitator-portrait">
              <Image
                src={headshot.src}
                alt={headshot.alt}
                width={headshot.width}
                height={headshot.height}
                sizes="(max-width: 860px) 160px, 200px"
                style={{ width: '100%', height: 'auto' }}
              />
            </div>
            <p>{page.facilitatorBio}</p>
          </div>
        </section>
      ) : null}

      {page.disclaimer ? (
        <p className="partner-disclaimer">{page.disclaimer}</p>
      ) : null}
    </article>
  )
}
