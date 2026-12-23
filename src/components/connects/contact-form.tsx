'use client'

import { useRef, useState } from 'react'
import { Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { CONTACT_INQUIRY_TYPES, type ContactInquiryType } from '@/lib/constants/submissions'

const CONTACT_EMAIL = 'info@jmbgm.org'
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type ContactField = 'name' | 'email' | 'message'

function validateField(field: ContactField, value: string): string | null {
  const trimmed = value.trim()
  if (field === 'name' && trimmed.length < 2) {
    return 'Please enter your name (at least 2 characters).'
  }
  if (field === 'email' && !EMAIL_REGEX.test(trimmed)) {
    return 'Enter an email address in the format you@example.com.'
  }
  if (field === 'message' && trimmed.length < 5) {
    return 'Please enter your message (at least 5 characters).'
  }
  return null
}

export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState({
    name: '',
    email: '',
    inquiry: CONTACT_INQUIRY_TYPES[0] as ContactInquiryType,
    message: '',
    website: '',
  })
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ContactField, string>>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleFieldChange = (field: ContactField, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (fieldErrors[field] && !validateField(field, value)) {
      setFieldErrors((prev) => {
        const copy = { ...prev }
        delete copy[field]
        return copy
      })
    }
    if (submitError) setSubmitError(null)
  }

  const handleFieldBlur = (field: ContactField) => {
    if (!values[field]) return
    const err = validateField(field, values[field])
    setFieldErrors((prev) => {
      const copy = { ...prev }
      if (err) copy[field] = err
      else delete copy[field]
      return copy
    })
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors: Partial<Record<ContactField, string>> = {}
    ;(['name', 'email', 'message'] as const).forEach((field) => {
      const err = validateField(field, values[field])
      if (err) nextErrors[field] = err
    })

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors)
      const firstInvalid = (['name', 'email', 'message'] as const).find((f) => nextErrors[f])
      if (firstInvalid) {
        formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      }
      return
    }

    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const res = await fetch('/api/submissions/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === 'object') {
          setFieldErrors(data.fieldErrors)
        }
        setSubmitError(
          typeof data.error === 'string'
            ? data.error
            : `We could not submit your inquiry right now. You may email ${CONTACT_EMAIL} directly.`,
        )
        return
      }

      setSubmitted(true)
    } catch {
      setSubmitError(
        `Network error while sending your message. Please retry or email ${CONTACT_EMAIL} directly.`,
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <Card className="mx-auto max-w-2xl border-[#E2D9CC] bg-white">
        <CardContent className="flex flex-col items-center gap-3 py-10 text-center" role="status" aria-live="polite">
          <CheckCircle2 className="h-9 w-9 text-[#8A9A5B]" aria-hidden="true" />
          <p className="font-semibold text-[#2F3E33]">Message received — thank you, {values.name}!</p>
          <p className="text-sm text-[#5C6F62] max-w-md">
            Our ministry team has received your inquiry and will follow up at{' '}
            <strong>{values.email}</strong> shortly.
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mt-2 text-xs text-[#C1683B]"
            onClick={() => {
              setSubmitted(false)
              setFieldErrors({})
              setSubmitError(null)
              setValues({
                name: '',
                email: '',
                inquiry: CONTACT_INQUIRY_TYPES[0],
                message: '',
                website: '',
              })
            }}
          >
            Send another message
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="mx-auto max-w-2xl border-[#E2D9CC] bg-white">
      <CardContent className="pt-6">
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          method="POST"
          action="/api/submissions/contact"
          aria-label="Contact inquiry form"
          noValidate
          className="space-y-4"
        >
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="contact-website">Website</label>
            <input
              id="contact-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={values.website}
              onChange={(e) => setValues({ ...values, website: e.target.value })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="contact-name" className="block text-xs font-semibold text-[#2F3E33]">
                Full Name <span aria-hidden="true" className="text-[#B91C1C]">*</span>
              </label>
              <Input
                id="contact-name"
                name="name"
                type="text"
                required
                minLength={2}
                maxLength={120}
                autoComplete="name"
                enterKeyHint="next"
                placeholder="Your full name"
                value={values.name}
                aria-invalid={fieldErrors.name ? 'true' : 'false'}
                aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                onBlur={() => handleFieldBlur('name')}
                className="min-h-12 text-base sm:text-sm border-[#C8D2CA]"
              />
              {fieldErrors.name && (
                <p id="contact-name-error" className="flex items-center gap-1.5 text-xs text-[#B91C1C]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.name}</span>
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-email" className="block text-xs font-semibold text-[#2F3E33]">
                Email Address <span aria-hidden="true" className="text-[#B91C1C]">*</span>
              </label>
              <Input
                id="contact-email"
                name="email"
                type="email"
                required
                maxLength={254}
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="next"
                placeholder="you@example.com"
                value={values.email}
                aria-invalid={fieldErrors.email ? 'true' : 'false'}
                aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                onChange={(e) => handleFieldChange('email', e.target.value)}
                onBlur={() => handleFieldBlur('email')}
                className="min-h-12 text-base sm:text-sm border-[#C8D2CA]"
              />
              {fieldErrors.email && (
                <p id="contact-email-error" className="flex items-center gap-1.5 text-xs text-[#B91C1C]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.email}</span>
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-inquiry" className="block text-xs font-semibold text-[#2F3E33]">
              Inquiry Type
            </label>
            <select
              id="contact-inquiry"
              name="inquiry"
              value={values.inquiry}
              aria-invalid="false"
              onChange={(e) =>
                setValues({ ...values, inquiry: e.target.value as ContactInquiryType })
              }
              className="flex min-h-12 w-full rounded-md border border-[#C8D2CA] bg-white px-3 text-base sm:text-sm text-[#2F3E33]"
            >
              {CONTACT_INQUIRY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-message" className="block text-xs font-semibold text-[#2F3E33]">
              Message <span aria-hidden="true" className="text-[#B91C1C]">*</span>
            </label>
            <Textarea
              id="contact-message"
              name="message"
              placeholder="How can we help?"
              required
              minLength={5}
              maxLength={4000}
              rows={5}
              value={values.message}
              aria-invalid={fieldErrors.message ? 'true' : 'false'}
              aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
              onChange={(e) => handleFieldChange('message', e.target.value)}
              onBlur={() => handleFieldBlur('message')}
              className="text-base sm:text-sm border-[#C8D2CA]"
            />
            {fieldErrors.message && (
              <p id="contact-message-error" className="flex items-center gap-1.5 text-xs text-[#B91C1C]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{fieldErrors.message}</span>
              </p>
            )}
          </div>

          <div role="status" aria-live="polite">
            {submitError && (
              <div className="flex items-start gap-2 rounded-lg border border-[#B91C1C]/30 bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}
          </div>

          <Button type="submit" variant="terracotta" disabled={isSubmitting} className="min-h-12 gap-1.5">
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Sending message...
              </>
            ) : (
              <>
                Send message
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
