type CheckoutMetadata = Record<string, string> | null | undefined

function workshopSlugFromMetadata(metadata: CheckoutMetadata): string {
  return (
    metadata?.session_slug?.trim() || metadata?.workshop_slug?.trim() || ''
  )
}

/**
 * Partner Payment Links carry `offer: wedding-partner` and no workshop slug.
 * Those checkouts must not create a registration or send workshop email.
 *
 * Any checkout missing workshop_slug / session_slug is treated the same so
 * Stripe is not left retrying a 500 for days.
 */
export function isNonWorkshopCheckout(metadata: CheckoutMetadata): boolean {
  if (metadata?.offer === 'wedding-partner') return true
  if (!workshopSlugFromMetadata(metadata)) return true
  return false
}
