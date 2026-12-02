/** Central GROQ queries — no inline queries elsewhere. */

/** Dated offerings. */
export const BOOKABLE = `_type == "workshopSession"`

/** Published listings hide draft and cancelled. Closed/sold-out still list. */
export const PUBLIC_BOOKABLE = `${BOOKABLE} && !(registrationStatus in ["draft", "cancelled"])`

/** Registerable listings: open, has a Payment Link, and still before cutoff. */
export const OPEN_FOR_REGISTRATION = `${PUBLIC_BOOKABLE} && registrationStatus == "open" && defined(stripePaymentLink) && startsAt > $registrationOpenAfter`

/**
 * Current series: still has a session before cutoff, earliest first session.
 * Derived from workshopSession.startsAt — not series.startsOn / endsOn.
 * "Winter 2027" sorts above "Fall 2026" by title, so never use active + title desc.
 */
export const currentSeriesIdQuery = `(*[_type == "series"] {
  _id,
  "firstAt": *[_type == "workshopSession" && series._ref == ^._id] | order(startsAt asc)[0].startsAt,
  "remaining": count(*[_type == "workshopSession" && series._ref == ^._id && startsAt > $registrationOpenAfter])
}[remaining > 0] | order(firstAt asc)[0]._id)`

/** Remaining sessions in the current series window (homepage Zone 1). */
export const CURRENT_SERIES_BOOKABLE = `${OPEN_FOR_REGISTRATION} && series._ref == ${currentSeriesIdQuery}`

const sessionListProjection = `{
  _id,
  "title": coalesce(topic->title, title),
  "slug": slug.current,
  "topicSlug": coalesce(topic->slug.current, slug.current),
  "seriesSlug": series->slug.current,
  "seriesTitle": series->title,
  "sessionNumber": coalesce(sessionNumber, topic->order),
  startsAt,
  durationMinutes,
  timeZone,
  price,
  stripePaymentLink,
  registrationStatus,
  "isPast": startsAt <= $registrationOpenAfter
}`

const workshopProjection = `{
  _id,
  "title": coalesce(topic->title, title),
  "slug": slug.current,
  "topicSlug": coalesce(topic->slug.current, slug.current),
  "seriesSlug": series->slug.current,
  "seriesTitle": series->title,
  "sessionNumber": coalesce(sessionNumber, topic->order),
  startsAt,
  durationMinutes,
  timeZone,
  price,
  "hook": coalesce(topic->hook, hook),
  stripePaymentLink,
  zoomRegistrationUrl,
  capacity,
  registrationStatus,
  "shortDescription": coalesce(topic->shortDescription, shortDescription),
  "body": coalesce(topic->description, body),
  locationLabel,
  "isPast": startsAt <= $registrationOpenAfter
}`

/** Homepage: upcoming sessions in the current series window. */
export const homeUpcomingWorkshopsQuery = `*[
  ${CURRENT_SERIES_BOOKABLE}
] | order(startsAt asc) ${workshopProjection}`

/** Between series: next upcoming sessions across every public series. */
export const upcomingPublicWorkshopsQuery = `*[
  ${OPEN_FOR_REGISTRATION}
] | order(startsAt asc) ${workshopProjection}`

/** Archive Zone 1 — remaining current-series sessions, uncapped. */
export const workshopsQuery = `*[${CURRENT_SERIES_BOOKABLE}] | order(startsAt asc) ${workshopProjection}`

/** Ten topics with future sessions for the catalogue. */
export const catalogueTopicsQuery = `*[_type == "workshopTopic"] | order(order asc) {
  _id,
  title,
  "slug": slug.current,
  order,
  hook,
  shortDescription,
  description,
  "sessions": *[
    ${OPEN_FOR_REGISTRATION} &&
    (topic._ref == ^._id || slug.current == ^.slug.current)
  ] | order(startsAt asc) ${sessionListProjection}
}`

export const topicBySlugQuery = `*[_type == "workshopTopic" && slug.current == $slug][0] {
  _id,
  title,
  "slug": slug.current,
  order,
  hook,
  shortDescription,
  description,
  "sessions": *[
    ${OPEN_FOR_REGISTRATION} &&
    (topic._ref == ^._id || slug.current == ^.slug.current)
  ] | order(startsAt asc) ${workshopProjection}
}`

export const topicIndexSlugsQuery = `*[_type == "workshopTopic" && defined(slug.current)].slug.current`

/** Series documents that have at least one public session in the current window. */
export const workshopSeriesListQuery = `*[_type == "series" && _id == ${currentSeriesIdQuery}] {
  _id,
  title,
  "slug": slug.current,
  startsOn,
  endsOn
}`

export const workshopBySeriesAndSlugQuery = `*[
  ${PUBLIC_BOOKABLE} &&
  slug.current == $slug &&
  series->slug.current == $series
][0] ${workshopProjection}`

/** Flat slug lookup — topic page wins first; leftover session slugs 301. */
export const workshopBySlugQuery = `*[${PUBLIC_BOOKABLE} && slug.current == $slug][0] ${workshopProjection}`

export const seriesBySlugQuery = `*[_type == "series" && slug.current == $slug][0]{
  _id,
  title,
  "slug": slug.current,
  startsOn,
  endsOn
}`

/** Current series for package CTA / legacy /workshops/series redirect. */
export const activeSeriesSlugQuery = `*[_type == "series" && defined(slug.current)] {
  "slug": slug.current,
  title,
  "firstAt": *[_type == "workshopSession" && series._ref == ^._id] | order(startsAt asc)[0].startsAt,
  "remaining": count(*[_type == "workshopSession" && series._ref == ^._id && startsAt > $registrationOpenAfter])
}[remaining > 0] | order(firstAt asc)[0]{
  slug,
  title
}`

export const workshopsBySeriesSlugQuery = `*[
  ${CURRENT_SERIES_BOOKABLE} &&
  series->slug.current == $series
] | order(startsAt asc) ${workshopProjection}`

/** Single-segment /workshops/[slug] static params: series, topics, session slugs. */
export const workshopIndexSlugsQuery = `{
  "series": *[_type == "series" && defined(slug.current)].slug.current,
  "topics": *[_type == "workshopTopic" && defined(slug.current)].slug.current,
  "workshops": *[${PUBLIC_BOOKABLE} && defined(slug.current)].slug.current
}`

export const siteSettingsQuery = `*[_type == "siteSettings"][0] {
  _id,
  siteName,
  practiceLine,
  credentials,
  canonicalUrl,
  contactEmail,
  locationLabel,
  defaultTitle,
  defaultDescription,
  twitterTitle,
  ogTitle,
  shareImage{
    alt,
    asset,
    crop,
    hotspot
  },
  mailingAddress,
  notificationsEnabled,
  sessionPrice,
  seriesScheduleLine,
  workshopDisclaimer,
  marqueeKeywords
}`

export const emailSignupQuery = `*[_type == "emailSignup"][0] {
  _id,
  enabled,
  eyebrow,
  heading,
  body,
  nameLabel,
  emailLabel,
  checkboxLabel,
  buttonLabel,
  permissionLine,
  successMessage,
  errorMessage,
  showInFooter,
  footerHeading
}`

export const servicesQuery = `*[_type == "service"] | order(order asc) {
  _id,
  title,
  "slug": slug.current,
  order,
  lede,
  "body": body[].text,
  priceUSD,
  durationMinutes
}`

export const pageBySlugQuery = `*[_type == "page" && slug.current == $slug][0] {
  _id,
  title,
  "slug": slug.current,
  eyebrow,
  headline,
  heroSolid,
  heroOutline,
  heroJoin,
  heroFootnote,
  workshopsHeading,
  workshopsSpec,
  workshopsSpecTail,
  workshopsNote,
  portrait {
    alt,
    hotspot,
    crop,
    asset->{
      _id,
      metadata { dimensions { width, height, aspectRatio } }
    }
  },
  summary,
  body,
  ctaLabel,
  ctaHref
}`

/** Published policies only — drafts are excluded by the API unless previewed. */
export const policyBySlugQuery = `*[_type == "policy" && slug.current == $slug][0] {
  _id,
  title,
  "slug": slug.current,
  body,
  showInFooter,
  footerOrder,
  footerLabel
}`

/** All published policies — footer visibility is separate (`footerPoliciesQuery`). */
export const policiesForStaticParamsQuery = `*[_type == "policy" && defined(slug.current)]{
  "slug": slug.current
}`

export const footerPoliciesQuery = `*[_type == "policy" && showInFooter == true] | order(footerOrder asc) {
  _id,
  title,
  "slug": slug.current,
  footerLabel,
  footerOrder
}`

export const workshopsForStaticParamsQuery = `*[${PUBLIC_BOOKABLE} && defined(slug.current) && defined(series->slug.current)]{
  "slug": slug.current,
  "series": series->slug.current
}`

/** Unlisted audience pages. Inactive docs 404 — do not drop the isActive filter. */
export const partnerPageBySlugQuery = `*[
  _type == "partnerPage" &&
  slug.current == $slug &&
  isActive == true
][0] {
  _id,
  title,
  "slug": slug.current,
  isActive,
  eyebrow,
  headline,
  audienceLine,
  subhead,
  lede,
  workshops[] {
    _key,
    label,
    topics,
    durationMinutes,
    format,
    paymentLinkUrl
  },
  workshopsNote,
  whoItsFor,
  steps[] { _key, title, body },
  partnerRate,
  standardRate,
  minPeople,
  pricingNotes,
  partnerHeading,
  partnerBody,
  facilitatorBio,
  disclaimer,
  ctaLabel,
  "hasFlyer": defined(flyer.asset),
  "flyerFilename": flyer.asset->originalFilename,
  seoTitle,
  seoDescription
}`

export const partnerFlyerBySlugQuery = `*[
  _type == "partnerPage" &&
  slug.current == $slug &&
  isActive == true &&
  defined(flyer.asset)
][0] {
  "url": flyer.asset->url,
  "filename": flyer.asset->originalFilename,
  "mimeType": flyer.asset->mimeType
}`
