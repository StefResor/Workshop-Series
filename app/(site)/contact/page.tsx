import type { Metadata } from 'next'
import { ContactForm } from '@/components/ContactForm'
import { partnerInquiryPrefill } from '@/lib/partner-inquiry'
import { buildPageMetadata } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  return await buildPageMetadata({
    title: 'Contact',
    description:
      'Request a confidential consultation with Stefanie Schumacher. Private-pay practice and the Connection Workshop for individuals and couples.',
    path: '/contact',
  })
}

type ContactPageProps = {
  searchParams: Promise<{ workshop?: string; topic?: string }>
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const params = await searchParams
  const workshopTitle = params.workshop?.trim().slice(0, 200) || undefined
  const inquiry = partnerInquiryPrefill(params.topic?.trim().slice(0, 80))

  return (
    <>
      <header className="page-hero">
        <span className="kicker">Consultation</span>
        <h1>Request a confidential consultation</h1>
        <p className="lede">
          Structured, direct relationship work for high-responsibility professionals
          and leaders. Deliberately small caseload. Private-pay, online, and discreet.
        </p>
      </header>
      <section className="section" aria-labelledby="contact-form-heading">
        <h2 id="contact-form-heading" className="visually-hidden">
          Consultation request form
        </h2>
        <ContactForm
          workshopTitle={workshopTitle}
          topic={inquiry?.topic}
          defaultMessage={inquiry?.message}
        />
      </section>
    </>
  )
}
