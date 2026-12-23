import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { getPayloadClient } from '@/lib/payload'
import type { Page } from '@/payload-types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, ArrowRight } from 'lucide-react'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

async function getPublishedPage(slug: string): Promise<Page | null> {
  if (!slug || slug === 'home') return null
  try {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'pages',
      where: {
        and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }],
      },
      limit: 1,
    })
    return (docs[0] as Page | undefined) ?? null
  } catch (err) {
    console.error('[pages/[slug]] Failed to fetch page:', err)
    return null
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const page = await getPublishedPage(slug)
  if (!page) return { title: 'Page Not Found | JMBGM' }

  return {
    title: `${page.title} | JMBGM`,
    description:
      page.heroSubtitle ||
      'Jesus the Master Builder Global Ministry — Proclaiming truth, building disciples, and transforming communities.',
  }
}

export default async function CmsPage({ params }: Props) {
  const { slug } = await params
  const page = await getPublishedPage(slug)

  if (!page) notFound()

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#5C6F62]">
        <Link href="/" className="hover:text-[#C1683B] transition-colors">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="font-semibold text-[#2F3E33]">
          {page.title}
        </span>
      </nav>

      <header className="space-y-4 border-b border-[#E2D9CC] pb-8">
        <Badge variant="sage" className="text-xs uppercase tracking-wider">
          JMBGM Ministry
        </Badge>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#2F3E33]">
          {page.title}
        </h1>
        {page.heroSubtitle && (
          <p className="text-base sm:text-lg text-[#5C6F62] leading-relaxed max-w-3xl">
            {page.heroSubtitle}
          </p>
        )}
      </header>

      {page.content ? (
        <div className="rounded-2xl border border-[#E2D9CC] bg-white p-6 sm:p-10 shadow-sm">
          <RichText
            data={page.content}
            className="space-y-4 text-[#2F3E33] [&_a]:text-[#C1683B] [&_a]:underline [&_h1]:my-5 [&_h1]:text-3xl [&_h2]:my-4 [&_h2]:text-2xl [&_h3]:my-3 [&_h3]:text-xl [&_li]:ml-5 [&_ol]:list-decimal [&_p]:my-3 [&_ul]:list-disc"
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E2D9CC] bg-white p-8 text-sm text-[#5C6F62]">
          <p>
            Jesus the Master Builder Global Ministry is rooted in Christ, devoted to scripture, and
            committed to raising disciples and planting healthy churches across nations.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2D9CC] pt-6">
        <Button asChild variant="ghost" size="sm" className="text-xs text-[#5C6F62] hover:text-[#2F3E33]">
          <Link href="/" className="gap-1.5">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Return Home
          </Link>
        </Button>
        <Button asChild variant="terracotta" size="sm">
          <Link href="/connect" className="gap-1.5">
            Connect With Us
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </article>
  )
}
