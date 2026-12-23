import { NextResponse } from 'next/server'

const WINDOW_MS = 10 * 60 * 1000 // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 5

const buckets = new Map<string, number[]>()

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const SUBMISSION_HEADERS: Record<string, string> = {
  'Cache-Control': 'no-store',
  Vary: 'Sec-Fetch-Dest, Sec-Fetch-Mode, Sec-Fetch-Site',
}

export function jsonResponse(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: SUBMISSION_HEADERS,
  })
}

/**
 * Fetch Metadata check (Sec-Fetch-Site) to block cross-site CSRF submissions
 * before touching validation or database state.
 */
export function checkFetchMetadata(request: Request): NextResponse | null {
  const site = request.headers.get('sec-fetch-site')
  if (!site) return null // Legacy browsers or server-to-server callers without Fetch Metadata
  if (site === 'same-origin' || site === 'none') return null
  return jsonResponse({ ok: false, error: 'Cross-site requests are not allowed.' }, 403)
}

function getClientKey(request: Request, scope: string): string {
  const forwarded = request.headers.get('x-forwarded-for')
  const ip =
    forwarded?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip')?.trim() ||
    'unknown'
  return `${scope}:${ip}`
}

export function checkRateLimit(request: Request, scope: string): NextResponse | null {
  const now = Date.now()
  const key = getClientKey(request, scope)
  const existing = buckets.get(key) ?? []
  const recent = existing.filter((ts) => now - ts < WINDOW_MS)

  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    buckets.set(key, recent)
    return jsonResponse(
      {
        ok: false,
        error: 'Too many submissions in a short time. Please wait a few minutes and try again.',
      },
      429,
    )
  }

  recent.push(now)
  buckets.set(key, recent)

  // Bound map size in long-lived server instances
  if (buckets.size > 5000) {
    for (const [k, timestamps] of buckets) {
      if (timestamps.every((ts) => now - ts >= WINDOW_MS)) {
        buckets.delete(k)
      }
    }
  }

  return null
}

export async function parseJsonBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const data = await request.json()
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null
    return data as Record<string, unknown>
  } catch {
    return null
  }
}

export function cleanString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, maxLength)
}

export function isValidEmail(value: string): boolean {
  return value.length <= 254 && EMAIL_REGEX.test(value)
}

export function isHoneypotTriggered(body: Record<string, unknown>): boolean {
  return typeof body.website === 'string' && body.website.trim().length > 0
}
