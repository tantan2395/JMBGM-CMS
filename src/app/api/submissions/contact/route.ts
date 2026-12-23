import { getPayloadClient } from '@/lib/payload'
import { CONTACT_INQUIRY_TYPES, type ContactInquiryType } from '@/lib/constants/submissions'
import {
  checkFetchMetadata,
  checkRateLimit,
  cleanString,
  isHoneypotTriggered,
  isValidEmail,
  jsonResponse,
  parseJsonBody,
} from '@/lib/submissions'

export async function POST(request: Request) {
  const fetchMetaError = checkFetchMetadata(request)
  if (fetchMetaError) return fetchMetaError

  const rateLimitError = checkRateLimit(request, 'contact')
  if (rateLimitError) return rateLimitError

  const body = await parseJsonBody(request)
  if (!body) {
    return jsonResponse({ ok: false, error: 'Invalid request payload.' }, 400)
  }

  if (isHoneypotTriggered(body)) {
    return jsonResponse({ ok: true })
  }

  const name = cleanString(body.name, 120)
  const email = cleanString(body.email, 254).toLowerCase()
  const rawInquiry = cleanString(body.inquiry, 80)
  const message = cleanString(body.message, 4000)

  const fieldErrors: Record<string, string> = {}
  if (name.length < 2) {
    fieldErrors.name = 'Please enter your name (at least 2 characters).'
  }
  if (!isValidEmail(email)) {
    fieldErrors.email = 'Enter an email address in the format you@example.com.'
  }
  if (message.length < 5) {
    fieldErrors.message = 'Please enter a message (at least 5 characters).'
  }

  const inquiryType: ContactInquiryType = (CONTACT_INQUIRY_TYPES as readonly string[]).includes(
    rawInquiry,
  )
    ? (rawInquiry as ContactInquiryType)
    : CONTACT_INQUIRY_TYPES[0]

  if (Object.keys(fieldErrors).length > 0) {
    return jsonResponse(
      { ok: false, error: 'Please review the highlighted fields.', fieldErrors },
      400,
    )
  }

  try {
    const payload = await getPayloadClient()
    const created = await payload.create({
      collection: 'contact-inquiries',
      data: {
        name,
        email,
        inquiryType,
        message,
        status: 'new',
      },
      overrideAccess: true,
    })

    return jsonResponse({ ok: true, id: created.id }, 201)
  } catch (err) {
    console.error('[api/submissions/contact] Failed to persist inquiry:', err)
    return jsonResponse(
      {
        ok: false,
        error: 'We could not send your message right now. Please try again or email info@jmbgm.org.',
      },
      500,
    )
  }
}
