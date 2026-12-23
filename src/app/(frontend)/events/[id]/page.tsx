import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { getPayloadClient } from '@/lib/payload'
import type { Announcement, Media, Outreach } from '@/payload-types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Calendar, MapPin, Church, ArrowRight } from 'lucide-react'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ id: string }> }

function getMediaUrl(media: string | number | Media | null | undefined): string | null {
  if (!media) return null
  if (typeof media === 'string') return media
  if (typeof media === 'object' && 'url' in media && typeof media.url === 'string') {
    return media.sizes?.hero?.url || media.url
  }
  return null
}

async function getAnnouncementById(id: string): Promise<Announcement | null> {
  if (!/^\d+$/.test(id)) return null
  try {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'announcements',
      where: {
        and: [{ id: { equals: Number(id) } }, { _status: { equals: 'published' } }],
      },
      depth: 2,
      limit: 1,
    })
    return (docs[0] as Announcement | undefined) ?? null
  } catch (err) {
    console.error('[events/[id]] Failed to load announcement:', err)
    return null
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const event = await getAnnouncementById(id)
  if (!event) return { title: 'Event Not Found | JMBGM' }

  const imageUrl = getMediaUrl(event.image)
  return {
    title: `${event.title} | JMBGM Events`,
    description: event.summary,
    openGraph: {
      title: event.title,
      description: event.summary,
      images: imageUrl ? [imageUrl] : undefined,
    },
  }
}

export default async function EventDetailPage({ params }: Props) {
  const { id } = await params
  const event = await getAnnouncementById(id)

  if (!event) notFound()

  const imageUrl = getMediaUrl(event.image)
  const branch =
    typeof event.branch === 'object' && event.branch !== null
      ? (event.branch as Outreach)
      : null

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#5C6F62]">
        <Link href="/" className="hover:text-[#C1683B] transition-colors">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/events" className="hover:text-[#C1683B] transition-colors">
          Events
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="truncate font-semibold text-[#2F3E33]">
          {event.title}
        </span>
      </nav>

      {imageUrl && (
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-[#E2D9CC] bg-[#16221A]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl} alt={event.title} className="h-full w-full object-cover" />
        </div>
      )}

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="sage">{event.category}</Badge>
          {branch ? (
            <Badge variant="secondary" className="bg-[#2F3E33] text-white text-[10px]">
              {branch.name}
            </Badge>
          ) : (
            <Badge variant="outline" className="border-[#8A9A5B] text-[#8A9A5B] text-[10px]">
              All Campuses
            </Badge>
          )}
          {event.featured && (
            <Badge variant="terracotta" className="text-[10px]">
              Featured
            </Badge>
          )}
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#2F3E33]">
          {event.title}
        </h1>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#5C6F62]">
          {event.date && (
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-[#C1683B]" aria-hidden="true" />
              {new Date(event.date).toLocaleDateString(undefined, {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
          )}
          {event.location && (
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#8A9A5B]" aria-hidden="true" />
              {event.location}
            </span>
          )}
          {branch && (
            <span className="flex items-center gap-1.5">
              <Church className="h-4 w-4 text-[#2F3E33]" aria-hidden="true" />
              {branch.city}, {branch.country}
            </span>
          )}
        </div>

        <p className="text-base text-[#2F3E33]/90 leading-relaxed">{event.summary}</p>
      </header>

      {event.content && (
        <section className="rounded-2xl border border-[#E2D9CC] bg-white p-6 sm:p-8 shadow-sm">
          <RichText
            data={event.content}
            className="space-y-4 text-[#2F3E33] [&_a]:text-[#C1683B] [&_a]:underline [&_h1]:my-5 [&_h1]:text-3xl [&_h2]:my-4 [&_h2]:text-2xl [&_h3]:my-3 [&_h3]:text-xl [&_li]:ml-5 [&_ol]:list-decimal [&_p]:my-3 [&_ul]:list-disc"
          />
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2D9CC] pt-6">
        <Button asChild variant="outline" className="border-[#E2D9CC]">
          <Link href="/events" className="gap-1.5">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All Events
          </Link>
        </Button>
        <Button asChild variant="terracotta">
          <Link href="/connect" className="gap-1.5">
            Plan Your Visit
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </article>
  )
}
