'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AlertTriangle, RotateCcw, Home } from 'lucide-react'

export default function FrontendError({
  error,
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  useEffect(() => {
    console.error('[frontend error boundary]', error)
  }, [error])

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center space-y-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C1683B]/15 text-[#C1683B]">
        <AlertTriangle className="h-7 w-7" aria-hidden="true" />
      </div>
      <Badge variant="terracotta" className="text-xs uppercase tracking-widest">
        Unexpected Error
      </Badge>
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#2F3E33]">
        Something went wrong
      </h1>
      <p className="text-sm sm:text-base text-[#5C6F62] leading-relaxed max-w-md">
        We encountered a temporary issue loading this page. Please try again, or return to the
        homepage.
      </p>
      {error.digest && (
        <p className="font-mono text-xs text-[#5C6F62]/80">Reference ID: {error.digest}</p>
      )}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Button type="button" variant="terracotta" onClick={() => retry()} className="gap-1.5">
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Try Again
        </Button>
        <Button asChild variant="outline" className="border-[#E2D9CC]">
          <Link href="/" className="gap-1.5">
            <Home className="h-4 w-4" aria-hidden="true" />
            Return Home
          </Link>
        </Button>
      </div>
    </div>
  )
}
