import { workshopTopic } from './workshop-topic'
import { workshopSession } from './workshop-session'
import { service } from './service'
import { page } from './page'
import { partnerPage } from './partner-page'
import { siteSettings } from './siteSettings'
import { emailSignup } from './emailSignup'
import { policy } from './policy'
import { series, registration } from './workshop-system'

export const schemaTypes = [
  series,
  workshopTopic,
  workshopSession,
  service,
  page,
  partnerPage,
  siteSettings,
  emailSignup,
  policy,
  registration,
]
