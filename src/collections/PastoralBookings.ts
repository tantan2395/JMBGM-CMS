import type { CollectionConfig } from 'payload'
import { PASTORAL_PURPOSES } from '../lib/constants/submissions'

export const PastoralBookings: CollectionConfig = {
  slug: 'pastoral-bookings',
  labels: {
    singular: 'Pastoral Booking',
    plural: 'Pastoral Bookings',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Submissions',
    defaultColumns: ['name', 'email', 'purpose', 'preferredAt', 'status', 'createdAt'],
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
      name: 'email',
      type: 'email',
      required: true,
    },
    {
      name: 'phone',
      type: 'text',
    },
    {
      name: 'purpose',
      type: 'select',
      required: true,
      defaultValue: PASTORAL_PURPOSES[0],
      options: PASTORAL_PURPOSES.map((purpose) => ({
        label: purpose,
        value: purpose,
      })),
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'preferredAt',
      type: 'text',
      admin: {
        description: 'Requested date and time (or Flexible)',
      },
    },
    {
      name: 'notes',
      type: 'textarea',
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Confirmed', value: 'confirmed' },
        { label: 'Completed', value: 'completed' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'assignedPastor',
      type: 'text',
      admin: {
        position: 'sidebar',
        description: 'Pastor or counselor assigned to follow up',
      },
    },
  ],
}
