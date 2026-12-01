import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PartnerOffer } from '@/components/PartnerOffer'
import { buildPageMetadata } from '@/lib/seo'
import type { PageDoc, PartnerPage } from '@/lib/types'
import { sanityFetch } from '@/sanity/lib/fetch'
import { pageBySlugQuery, partnerPageBySlugQuery } from '@/sanity/queries'

type Params = { slug: string }

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>
}): Promise<Metadata> {
  const { slug } = await params
  const page = await sanityFetch<PartnerPage | null>(partnerPageBySlugQuery, {
    slug,
  })
  const robots = {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, nocache: true },
  } as const

  if (!page) {
    return { robots }
  }

  const meta = await buildPageMetadata({
    title: page.seoTitle?.trim() || page.headline || page.title,
    description:
      page.seoDescription?.trim() ||
      page.subhead?.trim() ||
      'A private partner workshop offering.',
    path: `/partners/${page.slug}`,
    noIndex: true,
  })

  return {
    ...meta,
    robots,
  }
}

export default async function PartnerPageRoute({
  params,
}: {
  params: Promise<Params>
}) {
  const { slug } = await params
  const [page, about] = await Promise.all([
    sanityFetch<PartnerPage | null>(partnerPageBySlugQuery, { slug }),
    sanityFetch<PageDoc | null>(pageBySlugQuery, { slug: 'about' }).catch(
      () => null,
    ),
  ])

  if (!page) notFound()

  return <PartnerOffer page={page} portrait={about?.portrait} />
}
