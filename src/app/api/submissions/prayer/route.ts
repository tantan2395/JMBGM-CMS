import { getPayloadClient } from '@/lib/payload'
import { PRAYER_CATEGORIES, type PrayerCategory } from '@/lib/constants/submissions'
import {
  checkFetchMetadata,
  checkRateLimit,
  cleanString,
  isHoneypotTriggered,
  jsonResponse,
  parseJsonBody,
} from '@/lib/submissions'

export async function POST(request: Request) {
  const fetchMetaError = checkFetchMetadata(request)
  if (fetchMetaError) return fetchMetaError

  const rateLimitError = checkRateLimit(request, 'prayer')
  if (rateLimitError) return rateLimitError

  const body = await parseJsonBody(request)
  if (!body) {
    return jsonResponse({ ok: false, error: 'Invalid request payload.' }, 400)
  }

  if (isHoneypotTriggered(body)) {
    return jsonResponse({ ok: true })
  }

  const name = cleanString(body.name, 120)
  const contact = cleanString(body.contact, 160)
  const rawCategory = cleanString(body.category, 80)
  const message = cleanString(body.message, 4000)

  const fieldErrors: Record<string, string> = {}
  if (name.length < 2) {
    fieldErrors.name = 'Please enter your full name (at least 2 characters).'
  }
  if (contact.length < 5) {
    fieldErrors.contact = 'Please enter a valid email address or mobile number.'
  }
  if (message.length < 5) {
    fieldErrors.message = 'Please share your prayer request (at least 5 characters).'
  }

  const category: PrayerCategory = (PRAYER_CATEGORIES as readonly string[]).includes(rawCategory)
    ? (rawCategory as PrayerCategory)
    : PRAYER_CATEGORIES[0]

  if (Object.keys(fieldErrors).length > 0) {
    return jsonResponse(
      { ok: false, error: 'Please review the highlighted fields.', fieldErrors },
      400,
    )
  }

  try {
    const payload = await getPayloadClient()
    const created = await payload.create({
      collection: 'prayer-requests',
      data: {
        name,
        contact,
        category,
        message,
        status: 'new',
      },
      overrideAccess: true,
    })

    return jsonResponse({ ok: true, id: created.id }, 201)
  } catch (err) {
    console.error('[api/submissions/prayer] Failed to persist prayer request:', err)
    return jsonResponse(
      {
        ok: false,
        error: 'We could not record your prayer request right now. Please try again shortly.',
      },
      500,
    )
  }
}
