import type { Metadata } from 'next'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { SmoothScrollProvider } from '@/components/providers/SmoothScrollProvider'
import './globals.css'

function resolveMetadataBase(): URL {
  const raw = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
  try {
    return new URL(raw)
  } catch {
    return new URL('http://localhost:3000')
  }
}

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: {
    default: 'JMBGM | Jesus the Master Builder Global Ministry',
    template: '%s | JMBGM',
  },
  description:
    'Jesus the Master Builder Global Ministry. Proclaiming truth, building disciples, and transforming communities through Christ.',
  openGraph: {
    type: 'website',
    siteName: 'Jesus the Master Builder Global Ministry (JMBGM)',
    title: 'JMBGM | Jesus the Master Builder Global Ministry',
    description:
      'Proclaiming truth, building disciples, and transforming communities through Christ.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'JMBGM | Jesus the Master Builder Global Ministry',
    description:
      'Proclaiming truth, building disciples, and transforming communities through Christ.',
  },
}

export default function FrontendLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-[#FBF6EE] text-[#2F3E33] antialiased selection:bg-[#C1683B] selection:text-white">
        <SmoothScrollProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </SmoothScrollProvider>
      </body>
    </html>
  )
}
