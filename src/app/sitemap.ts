import type { MetadataRoute } from 'next'
import { getPayloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'

function getBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/+$/, '')
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl()
  const now = new Date()

  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/connect`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/outreaches`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/events`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/media`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/mission`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/give`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
  ]

  const dynamicEntries: MetadataRoute.Sitemap = []

  try {
    const payload = await getPayloadClient()
    const [pages, connects, sermons, announcements] = await Promise.all([
      payload.find({
        collection: 'pages',
        where: { _status: { equals: 'published' } },
        limit: 100,
        pagination: false,
      }),
      payload.find({
        collection: 'connects',
        where: {
          and: [{ isActive: { equals: true } }, { _status: { equals: 'published' } }],
        },
        limit: 100,
        pagination: false,
      }),
      payload.find({
        collection: 'sermons',
        where: {
          and: [{ status: { equals: 'published' } }, { _status: { equals: 'published' } }],
        },
        limit: 200,
        pagination: false,
      }),
      payload.find({
        collection: 'announcements',
        where: { _status: { equals: 'published' } },
        limit: 200,
        pagination: false,
      }),
    ])

    for (const page of pages.docs) {
      if (!page.slug || page.slug === 'home') continue
      dynamicEntries.push({
        url: `${baseUrl}/${page.slug}`,
        lastModified: page.updatedAt ? new Date(page.updatedAt) : now,
        changeFrequency: 'monthly',
        priority: 0.7,
      })
    }

    for (const connect of connects.docs) {
      if (!connect.slug) continue
      dynamicEntries.push({
        url: `${baseUrl}/connect/${connect.slug}`,
        lastModified: connect.updatedAt ? new Date(connect.updatedAt) : now,
        changeFrequency: 'monthly',
        priority: 0.7,
      })
    }

    for (const sermon of sermons.docs) {
      if (!sermon.slug) continue
      dynamicEntries.push({
        url: `${baseUrl}/media/${sermon.slug}`,
        lastModified: sermon.updatedAt ? new Date(sermon.updatedAt) : now,
        changeFrequency: 'monthly',
        priority: 0.8,
      })
    }

    for (const announcement of announcements.docs) {
      dynamicEntries.push({
        url: `${baseUrl}/events/${announcement.id}`,
        lastModified: announcement.updatedAt ? new Date(announcement.updatedAt) : now,
        changeFrequency: 'weekly',
        priority: 0.7,
      })
    }
  } catch (err) {
    console.error('[sitemap] Falling back to static sitemap entries:', err)
  }

  return [...staticEntries, ...dynamicEntries]
}
