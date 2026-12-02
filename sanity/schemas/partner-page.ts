import { defineArrayMember, defineField, defineType } from 'sanity'

const STRIPE_PAYMENT_LINK_PREFIX = 'https://buy.stripe.com/'

export const partnerPage = defineType({
  name: 'partnerPage',
  title: 'Partner page',
  type: 'document',
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'workshops', title: 'Workshops' },
    { name: 'pricing', title: 'Pricing' },
    { name: 'settings', title: 'Settings' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Internal name',
      type: 'string',
      group: 'settings',
      description:
        'Studio only — not shown on the page. Example: Wedding Partners.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'URL slug',
      type: 'slug',
      group: 'settings',
      description:
        'Public address is /partners/{slug}. The wedding page uses “weddings” so the flyer can link to /weddings.',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'isActive',
      title: 'Page is live',
      type: 'boolean',
      group: 'settings',
      initialValue: true,
      description:
        'Turn off to take the page down (visitors see a 404). The URL is not listed in the site menu either way.',
    }),
    defineField({
      name: 'eyebrow',
      title: 'Eyebrow',
      type: 'string',
      group: 'content',
      description:
        'Small orange line above the headline. Example: The Connection Workshop · Wedding Partners.',
    }),
    defineField({
      name: 'headline',
      title: 'Headline',
      type: 'string',
      group: 'content',
      description:
        'Main title on the page. The last word wraps onto its own line (e.g. For Better / Relationships).',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'audienceLine',
      title: 'Audience line',
      type: 'string',
      group: 'content',
      description:
        'Short orange line under the headline. Example: For wedding planners.',
    }),
    defineField({
      name: 'subhead',
      title: 'Subhead',
      type: 'string',
      group: 'content',
      description:
        'Bold line under the audience line. Example: Practical skills for the best day of your life.',
    }),
    defineField({
      name: 'lede',
      title: 'Introduction',
      type: 'text',
      rows: 6,
      group: 'content',
      description:
        'Opening paragraphs. Separate paragraphs with a blank line.',
    }),
    defineField({
      name: 'workshops',
      title: 'Workshops',
      type: 'array',
      group: 'workshops',
      description:
        'One card per workshop. Paste the Stripe Payment Link once Mike has created it.',
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'partnerWorkshop',
          title: 'Workshop',
          fields: [
            defineField({
              name: 'label',
              title: 'Label',
              type: 'string',
              description: 'Shown as the card title. Example: Workshop #1.',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'topics',
              title: 'Topics covered',
              type: 'array',
              of: [{ type: 'string' }],
              description: 'One topic per line. These appear as a list on the card.',
            }),
            defineField({
              name: 'durationMinutes',
              title: 'Length (minutes)',
              type: 'number',
              initialValue: 90,
              validation: (rule) => rule.integer().positive(),
            }),
            defineField({
              name: 'format',
              title: 'Format',
              type: 'string',
              initialValue: 'Live on Zoom',
              description: 'Example: Live on Zoom.',
            }),
            defineField({
              name: 'paymentLinkUrl',
              title: 'Stripe Payment Link',
              type: 'url',
              description:
                'Paste the buy.stripe.com link for this workshop. Leave blank until the link exists — the Pay button will stay hidden.',
              validation: (rule) =>
                rule.custom((value) => {
                  if (!value) return true
                  if (
                    typeof value === 'string' &&
                    value.startsWith(STRIPE_PAYMENT_LINK_PREFIX)
                  ) {
                    return true
                  }
                  return 'Paste a Stripe Payment Link. It must start with https://buy.stripe.com/'
                }),
            }),
          ],
          preview: {
            select: { title: 'label', topics: 'topics' },
            prepare({ title, topics }) {
              const list = Array.isArray(topics) ? topics.filter(Boolean) : []
              return {
                title: title || 'Untitled workshop',
                subtitle: list.length ? list.join(' · ') : undefined,
              }
            },
          },
        }),
      ],
    }),
    defineField({
      name: 'workshopsNote',
      title: 'Note under the workshop cards',
      type: 'text',
      rows: 3,
      group: 'workshops',
      description:
        'Optional. Example: The two workshops complement each other but can be booked independently.',
    }),
    defineField({
      name: 'whoItsFor',
      title: 'Who it’s for',
      type: 'text',
      rows: 6,
      group: 'content',
      description: 'Paragraphs. Separate with a blank line.',
    }),
    defineField({
      name: 'steps',
      title: 'How it works',
      type: 'array',
      group: 'content',
      description: 'Numbered steps. Keep these short.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'partnerStep',
          title: 'Step',
          fields: [
            defineField({
              name: 'title',
              title: 'Step title',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'body',
              title: 'Step details',
              type: 'text',
              rows: 3,
            }),
          ],
          preview: {
            select: { title: 'title', body: 'body' },
            prepare({ title, body }) {
              return {
                title: title || 'Untitled step',
                subtitle: typeof body === 'string' ? body : undefined,
              }
            },
          },
        }),
      ],
    }),
    defineField({
      name: 'partnerRate',
      title: 'Partner rate (per person, per workshop)',
      type: 'number',
      group: 'pricing',
      description:
        'Dollar amount charged per person, per workshop. The page multiplies this by the minimum group size — you do not need to enter that total.',
      validation: (rule) => rule.required().positive(),
    }),
    defineField({
      name: 'standardRate',
      title: 'Standard rate (optional)',
      type: 'number',
      group: 'pricing',
      description:
        'If you fill this in, it appears as a secondary “Standard rate $X” under the partner price. Leave blank to hide it.',
      validation: (rule) => rule.positive(),
    }),
    defineField({
      name: 'minPeople',
      title: 'Minimum group size',
      type: 'number',
      group: 'pricing',
      initialValue: 6,
      description:
        'The page shows “6-person minimum ($252 per workshop)” using partner rate × this number. Do not type the dollar total here.',
      validation: (rule) => rule.required().integer().min(1),
    }),
    defineField({
      name: 'pricingNotes',
      title: 'Notes under the price',
      type: 'array',
      group: 'pricing',
      of: [{ type: 'string' }],
      description: 'Bullet lines. Example: Payment required in advance.',
    }),
    defineField({
      name: 'partnerHeading',
      title: 'Partner section heading',
      type: 'string',
      group: 'content',
      description: 'Example: An ongoing resource for your business.',
    }),
    defineField({
      name: 'partnerBody',
      title: 'Partner section body',
      type: 'text',
      rows: 6,
      group: 'content',
      description: 'Paragraphs. Separate with a blank line.',
    }),
    defineField({
      name: 'facilitatorBio',
      title: 'Facilitator bio',
      type: 'text',
      rows: 4,
      group: 'content',
      description:
        'Short bio next to the existing headshot. Leave blank to hide this section.',
    }),
    defineField({
      name: 'disclaimer',
      title: 'Disclaimer',
      type: 'string',
      group: 'content',
      description: 'Example: Educational workshops, not psychotherapy.',
    }),
    defineField({
      name: 'ctaLabel',
      title: 'Primary button label',
      type: 'string',
      group: 'content',
      initialValue: 'Request a date',
      description:
        'The button goes to the contact form with a partner inquiry already filled in.',
    }),
    defineField({
      name: 'flyer',
      title: 'Flyer (PDF)',
      type: 'file',
      group: 'content',
      options: { accept: 'application/pdf' },
      description:
        'Optional. If you upload a PDF, the page shows “Download the flyer (PDF)”. Replace this file whenever the flyer changes.',
    }),
    defineField({
      name: 'seoTitle',
      title: 'SEO title',
      type: 'string',
      group: 'settings',
      description:
        'Browser tab and share-card title. This page is always noindex — search engines will not list it.',
    }),
    defineField({
      name: 'seoDescription',
      title: 'SEO description',
      type: 'text',
      rows: 3,
      group: 'settings',
      description: 'Share-card description. The page itself stays unlisted.',
    }),
  ],
  preview: {
    select: { title: 'title', slug: 'slug.current', isActive: 'isActive' },
    prepare({ title, slug, isActive }) {
      const path = slug ? `/partners/${slug}` : '/partners/…'
      const state = isActive === false ? 'paused' : 'live'
      return {
        title: title || 'Untitled partner page',
        subtitle: `${path} · ${state}`,
      }
    },
  },
})
