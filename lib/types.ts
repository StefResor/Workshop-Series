export type Workshop = {
  _id: string
  title: string
  slug: string
  seriesSlug?: string
  seriesTitle?: string
  topicSlug?: string
  sessionNumber: number
  startsAt: string
  durationMinutes?: number
  timeZone: string
  price?: number
  hook?: string
  stripePaymentLink?: string
  zoomRegistrationUrl?: string
  capacity?: number
  registrationStatus?: 'draft' | 'open' | 'closed' | 'sold-out' | 'cancelled'
  shortDescription?: string
  body?: string
  locationLabel?: string
  isPast?: boolean
}

export type Series = {
  _id: string
  title: string
  slug: string
  label?: string
  startsOn?: string
  endsOn?: string
  active?: boolean
}

export type SiteSettings = {
  _id: string
  siteName: string
  practiceLine: string
  credentials?: string
  canonicalUrl: string
  contactEmail: string
  locationLabel?: string
  defaultTitle: string
  defaultDescription: string
  twitterTitle: string
  ogTitle: string
  shareImage?: {
    alt?: string
    asset?: { _ref?: string; _type?: string }
    crop?: unknown
    hotspot?: unknown
  }
  mailingAddress?: string
  notificationsEnabled?: boolean
  sessionPrice?: number
  seriesScheduleLine?: string
  workshopDisclaimer?: string
  marqueeKeywords?: string[]
}

export type EmailSignup = {
  _id: string
  enabled?: boolean
  eyebrow?: string
  heading: string
  body?: string
  nameLabel?: string
  emailLabel?: string
  checkboxLabel?: string
  buttonLabel?: string
  permissionLine: string
  successMessage: string
  errorMessage: string
  showInFooter?: boolean
  footerHeading?: string
}

export type Service = {
  _id: string
  title: string
  slug: string
  order: number
  lede?: string
  body?: string[]
  priceUSD?: number
  durationMinutes?: number
}

export type HeroJoin = 'break' | 'space' | 'none'

export type PagePortrait = {
  alt?: string
  hotspot?: { x: number; y: number; height: number; width: number }
  crop?: { top: number; bottom: number; left: number; right: number }
  asset?: {
    _id: string
    metadata?: {
      dimensions?: { width: number; height: number; aspectRatio?: number }
    }
  }
}

export type PageDoc = {
  _id: string
  title: string
  slug: string
  eyebrow?: string
  /** Non-home pages. Deprecated on home — use heroSolid / heroOutline. */
  headline?: string
  heroSolid?: string
  heroOutline?: string
  heroJoin?: HeroJoin
  /** Optional line under the display headline (* included in the string). */
  heroFootnote?: string
  /** Homepage workshops section — seasonal / series naming. */
  workshopsHeading?: string
  /** Full line under the workshops heading (schedule, prices, join rules). */
  workshopsSpec?: string
  /** @deprecated Use workshopsSpec. Kept for fallback until migrated. */
  workshopsSpecTail?: string
  workshopsNote?: string
  portrait?: PagePortrait
  summary?: string
  body?: string
  ctaLabel?: string
  ctaHref?: string
}

export type Policy = {
  _id: string
  title: string
  slug: string
  body: string
  showInFooter?: boolean
  footerOrder?: number
  footerLabel?: string
}

export type CatalogueSession = Pick<
  Workshop,
  | '_id'
  | 'title'
  | 'slug'
  | 'topicSlug'
  | 'seriesSlug'
  | 'seriesTitle'
  | 'sessionNumber'
  | 'startsAt'
  | 'durationMinutes'
  | 'timeZone'
  | 'price'
  | 'stripePaymentLink'
  | 'registrationStatus'
  | 'isPast'
>

export type PartnerWorkshop = {
  _key?: string
  label: string
  topics?: string[]
  durationMinutes?: number
  format?: string
  paymentLinkUrl?: string
}

export type PartnerStep = {
  _key?: string
  title: string
  body?: string
}

export type PartnerPage = {
  _id: string
  title: string
  slug: string
  isActive?: boolean
  eyebrow?: string
  headline: string
  audienceLine?: string
  subhead?: string
  lede?: string
  workshops: PartnerWorkshop[]
  workshopsNote?: string
  whoItsFor?: string
  steps?: PartnerStep[]
  partnerRate: number
  standardRate?: number
  minPeople: number
  pricingNotes?: string[]
  partnerHeading?: string
  partnerBody?: string
  facilitatorBio?: string
  disclaimer?: string
  ctaLabel?: string
  hasFlyer?: boolean
  flyerFilename?: string
  seoTitle?: string
  seoDescription?: string
}

export type CatalogueTopic = {
  _id: string
  title: string
  slug: string
  order: number
  hook?: string
  shortDescription?: string
  description?: string
  sessions: CatalogueSession[]
}
