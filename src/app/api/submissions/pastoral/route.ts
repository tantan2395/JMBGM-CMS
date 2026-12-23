import { getPayloadClient } from '@/lib/payload'
import { PASTORAL_PURPOSES, type PastoralPurpose } from '@/lib/constants/submissions'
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

  const rateLimitError = checkRateLimit(request, 'pastoral')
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
  const phone = cleanString(body.phone, 40)
  const rawPurpose = cleanString(body.purpose, 80)
  const preferredAt = cleanString(body.preferredAt, 64) || 'Flexible'
  const notes = cleanString(body.notes, 4000)

  const fieldErrors: Record<string, string> = {}
  if (name.length < 2) {
    fieldErrors.name = 'Please enter your name (at least 2 characters).'
  }
  if (!isValidEmail(email)) {
    fieldErrors.email = 'Enter an email address in the format you@example.com.'
  }

  const purpose: PastoralPurpose = (PASTORAL_PURPOSES as readonly string[]).includes(rawPurpose)
    ? (rawPurpose as PastoralPurpose)
    : PASTORAL_PURPOSES[0]

  if (Object.keys(fieldErrors).length > 0) {
    return jsonResponse(
      { ok: false, error: 'Please review the highlighted fields.', fieldErrors },
      400,
    )
  }

  try {
    const payload = await getPayloadClient()
    const created = await payload.create({
      collection: 'pastoral-bookings',
      data: {
        name,
        email,
        phone: phone || undefined,
        purpose,
        preferredAt,
        notes: notes || undefined,
        status: 'pending',
      },
      overrideAccess: true,
    })

    return jsonResponse({ ok: true, id: created.id }, 201)
  } catch (err) {
    console.error('[api/submissions/pastoral] Failed to persist pastoral booking:', err)
    return jsonResponse(
      {
        ok: false,
        error:
          'We could not record your booking request right now. Please try again or email pastoral@jmbgm.org.',
      },
      500,
    )
  }
}
