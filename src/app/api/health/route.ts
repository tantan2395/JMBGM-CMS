import { NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'

export async function GET() {
  const timestamp = new Date().toISOString()

  try {
    const payload = await getPayloadClient()
    await payload.find({
      collection: 'pages',
      limit: 1,
      pagination: false,
    })

    return NextResponse.json(
      { status: 'ok', database: 'connected', timestamp },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (err) {
    console.error('[api/health] Database health check failed:', err)
    return NextResponse.json(
      { status: 'degraded', database: 'unavailable', timestamp },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    )
  }
}
