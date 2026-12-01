import { NextResponse } from 'next/server'
import { getReadClient } from '@/sanity/lib/client'
import { partnerFlyerBySlugQuery } from '@/sanity/queries'

export const dynamic = 'force-dynamic'

type FlyerAsset = {
  url?: string
  filename?: string
  mimeType?: string
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params
  const flyer = await getReadClient().fetch<FlyerAsset | null>(
    partnerFlyerBySlugQuery,
    { slug },
  )
  if (!flyer?.url) {
    return new NextResponse('Not found', { status: 404 })
  }

  const token =
    process.env.SANITY_API_READ_TOKEN || process.env.SANITY_API_WRITE_TOKEN
  const asset = await fetch(flyer.url, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    cache: 'no-store',
  })
  if (!asset.ok || !asset.body) {
    return new NextResponse('Not found', { status: 404 })
  }

  const filename = flyer.filename?.trim() || `${slug}-flyer.pdf`
  const headers = new Headers()
  headers.set('Content-Type', flyer.mimeType || 'application/pdf')
  headers.set('Content-Disposition', `attachment; filename="${filename}"`)
  headers.set('X-Robots-Tag', 'noindex, nofollow, nocache')
  headers.set('Cache-Control', 'private, max-age=60')

  return new NextResponse(asset.body, { status: 200, headers })
}
