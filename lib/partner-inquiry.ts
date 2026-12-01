const TOPIC_PREFIX = 'partner-'

export type PartnerInquiry = {
  topic: string
  message: string
  emailLabel: string
}

/** Map `/contact?topic=partner-{slug}` to form prefill + Stef's notification. */
export function partnerInquiryPrefill(
  topic: string | undefined,
): PartnerInquiry | null {
  const raw = topic?.trim()
  if (!raw || !raw.startsWith(TOPIC_PREFIX)) return null
  const slug = raw.slice(TOPIC_PREFIX.length).trim()
  if (!slug) return null

  if (slug === 'weddings') {
    return {
      topic: raw,
      message: 'Wedding partner workshop inquiry',
      emailLabel: 'Wedding partner workshop inquiry',
    }
  }

  const label = slug.replace(/-/g, ' ')
  return {
    topic: raw,
    message: `Partner workshop inquiry (${label})`,
    emailLabel: `Partner workshop inquiry (${label})`,
  }
}
