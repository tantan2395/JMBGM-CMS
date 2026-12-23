import type { CollectionConfig } from 'payload'
import { PRAYER_CATEGORIES } from '../lib/constants/submissions'

export const PrayerRequests: CollectionConfig = {
  slug: 'prayer-requests',
  labels: {
    singular: 'Prayer Request',
    plural: 'Prayer Requests',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Submissions',
    defaultColumns: ['name', 'category', 'status', 'createdAt'],
  },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => user?.role === 'admin',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'contact',
      type: 'text',
      required: true,
      admin: {
        description: 'Email address or mobile number provided by the requester',
      },
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      defaultValue: PRAYER_CATEGORIES[0],
      options: PRAYER_CATEGORIES.map((category) => ({
        label: category,
        value: category,
      })),
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'message',
      type: 'textarea',
      required: true,
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Praying', value: 'praying' },
        { label: 'Answered', value: 'answered' },
        { label: 'Archived', value: 'archived' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'pastoralNotes',
      type: 'textarea',
      admin: {
        description: 'Confidential internal notes for the intercessory and pastoral team',
      },
    },
  ],
}
