export const PRAYER_CATEGORIES = [
  'Healing & Restoration',
  'Financial Provision',
  'Family & Marriage',
  'Divine Guidance & Peace',
  'Salvation of Loved Ones',
  'Spiritual Breakthrough',
] as const

export type PrayerCategory = (typeof PRAYER_CATEGORIES)[number]

export const CONTACT_INQUIRY_TYPES = [
  'First-time visitor',
  'Pastoral care',
  'Membership',
  'Baptism',
  'Life group inquiry',
  'Other',
] as const

export type ContactInquiryType = (typeof CONTACT_INQUIRY_TYPES)[number]

export const PASTORAL_PURPOSES = [
  'Pastoral conversation',
  'Counseling',
  'Baptism guidance',
  'Membership & belonging',
] as const

export type PastoralPurpose = (typeof PASTORAL_PURPOSES)[number]
