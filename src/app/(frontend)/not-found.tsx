import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Compass } from 'lucide-react'

export default function FrontendNotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center space-y-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2F3E33] text-[#E3A857] shadow-md">
        <Compass className="h-7 w-7" aria-hidden="true" />
      </div>
      <Badge variant="terracotta" className="text-xs uppercase tracking-widest">
        404 • Page Not Found
      </Badge>
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#2F3E33]">
        We couldn&apos;t find that page
      </h1>
      <p className="text-sm sm:text-base text-[#5C6F62] leading-relaxed max-w-md">
        The page you&apos;re looking for may have moved, been unpublished, or never existed. Explore
        our ministry hubs below to find your way back.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Button asChild variant="terracotta">
          <Link href="/" className="gap-1.5">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Return Home
          </Link>
        </Button>
        <Button asChild variant="outline" className="border-[#E2D9CC]">
          <Link href="/connect">Connect</Link>
        </Button>
        <Button asChild variant="outline" className="border-[#E2D9CC]">
          <Link href="/events">Events</Link>
        </Button>
        <Button asChild variant="outline" className="border-[#E2D9CC]">
          <Link href="/media">Media</Link>
        </Button>
      </div>
    </div>
  )
}
