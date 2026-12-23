import type { CollectionConfig } from 'payload'
import { CONTACT_INQUIRY_TYPES } from '../lib/constants/submissions'

export const ContactInquiries: CollectionConfig = {
  slug: 'contact-inquiries',
  labels: {
    singular: 'Contact Inquiry',
    plural: 'Contact Inquiries',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Submissions',
    defaultColumns: ['name', 'email', 'inquiryType', 'status', 'createdAt'],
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
      name: 'inquiryType',
      type: 'select',
      required: true,
      defaultValue: CONTACT_INQUIRY_TYPES[0],
      options: CONTACT_INQUIRY_TYPES.map((type) => ({
        label: type,
        value: type,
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
        { label: 'In Progress', value: 'in-progress' },
        { label: 'Resolved', value: 'resolved' },
        { label: 'Archived', value: 'archived' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'staffNotes',
      type: 'textarea',
      admin: {
        description: 'Internal follow-up notes for ministry coordinators',
      },
    },
  ],
}
