import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { uploadthingStorage } from '@payloadcms/storage-uploadthing'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Series } from './collections/Series'
import { Speakers } from './collections/Speakers'
import { Sermons } from './collections/Sermons'
import { Connects } from './collections/Connects'
import { Pages } from './collections/Pages'
import { Announcements } from './collections/Announcements'
import { StoryChapters } from './collections/StoryChapters'
import { Outreaches } from './collections/Outreaches'
import { PrayerRequests } from './collections/PrayerRequests'
import { ContactInquiries } from './collections/ContactInquiries'
import { PastoralBookings } from './collections/PastoralBookings'
import { SiteSettings } from './globals/SiteSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

function formatDatabaseUri(uri?: string): string {
  if (!uri) return ''
  if (uri.includes('localhost') || uri.includes('127.0.0.1')) return uri
  if (uri.includes('pooler.supabase.com')) {
    if (/([?&])sslmode=[^&]+/i.test(uri)) {
      return uri.replace(/([?&])sslmode=[^&]+/i, '$1sslmode=no-verify')
    }
    return uri.includes('?') ? `${uri}&sslmode=no-verify` : `${uri}?sslmode=no-verify`
  }
  return uri
}

function getPayloadSecret(): string {
  const secret = process.env.PAYLOAD_SECRET
  if (secret && secret.length >= 16) return secret

  const isBuildPhase = process.env.NEXT_PHASE === 'phase-production-build'
  if (process.env.NODE_ENV === 'production' && !isBuildPhase) {
    throw new Error('PAYLOAD_SECRET environment variable must be set (min 32 chars) in production.')
  }

  return secret || 'jmbgm-app-development-secret-key-32-chars-long'
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [
    Users,
    Media,
    Speakers,
    Series,
    Connects,
    Pages,
    Announcements,
    StoryChapters,
    Sermons,
    Outreaches,
    PrayerRequests,
    ContactInquiries,
    PastoralBookings,
  ],
  globals: [SiteSettings],
  plugins: [
    uploadthingStorage({
      enabled: Boolean(process.env.UPLOADTHING_TOKEN),
      alwaysInsertFields: true,
      collections: {
        media: true,
      },
      options: {
        token: process.env.UPLOADTHING_TOKEN || '',
        acl: 'public-read',
      },
    }),
  ],
  editor: lexicalEditor(),
  // Leave serverURL empty so Payload Admin uses same-origin relative /api routes
  // across localhost, Netlify preview deploys, and production domains.
  serverURL: '',
  secret: getPayloadSecret(),
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: formatDatabaseUri(process.env.DATABASE_URI),
    },
  }),
  sharp,
})
