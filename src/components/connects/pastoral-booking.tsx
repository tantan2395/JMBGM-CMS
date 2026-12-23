'use client'

import { useRef, useState } from 'react'
import { Calendar, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { PASTORAL_PURPOSES, type PastoralPurpose } from '@/lib/constants/submissions'

const PASTORAL_EMAIL = 'pastoral@jmbgm.org'
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type PastoralField = 'name' | 'email'

function validateField(field: PastoralField, value: string): string | null {
  const trimmed = value.trim()
  if (field === 'name' && trimmed.length < 2) {
    return 'Please enter your name (at least 2 characters).'
  }
  if (field === 'email' && !EMAIL_REGEX.test(trimmed)) {
    return 'Enter an email address in the format you@example.com.'
  }
  return null
}

export function PastoralBooking() {
  const formRef = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState({
    name: '',
    email: '',
    phone: '',
    purpose: PASTORAL_PURPOSES[0] as PastoralPurpose,
    preferredAt: '',
    notes: '',
    website: '',
  })
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<PastoralField, string>>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleFieldChange = (field: PastoralField, value: string) => {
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

  const handleFieldBlur = (field: PastoralField) => {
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

    const nextErrors: Partial<Record<PastoralField, string>> = {}
    ;(['name', 'email'] as const).forEach((field) => {
      const err = validateField(field, values[field])
      if (err) nextErrors[field] = err
    })

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors)
      const firstInvalid = (['name', 'email'] as const).find((f) => nextErrors[f])
      if (firstInvalid) {
        formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      }
      return
    }

    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const res = await fetch('/api/submissions/pastoral', {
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
            : `We could not submit your request right now. You may email ${PASTORAL_EMAIL} directly.`,
        )
        return
      }

      setSubmitted(true)
    } catch {
      setSubmitError(
        `Network error while sending your request. Please retry or email ${PASTORAL_EMAIL} directly.`,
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
          <p className="font-semibold text-[#2F3E33]">Pastoral call request received.</p>
          <p className="text-sm text-[#5C6F62] max-w-md">
            Thank you, <strong>{values.name}</strong>. A pastoral team member will reach out to{' '}
            <strong>{values.email}</strong> to confirm a time that works for you.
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
                phone: '',
                purpose: PASTORAL_PURPOSES[0],
                preferredAt: '',
                notes: '',
                website: '',
              })
            }}
          >
            Submit another booking request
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
          action="/api/submissions/pastoral"
          aria-label="Pastoral call booking form"
          noValidate
          className="space-y-4"
        >
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="pastoral-website">Website</label>
            <input
              id="pastoral-website"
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
              <label htmlFor="pastoral-name" className="block text-xs font-semibold text-[#2F3E33]">
                Full Name <span aria-hidden="true" className="text-[#B91C1C]">*</span>
              </label>
              <Input
                id="pastoral-name"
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
                aria-describedby={fieldErrors.name ? 'pastoral-name-error' : undefined}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                onBlur={() => handleFieldBlur('name')}
                className="min-h-12 text-base sm:text-sm border-[#C8D2CA]"
              />
              {fieldErrors.name && (
                <p id="pastoral-name-error" className="flex items-center gap-1.5 text-xs text-[#B91C1C]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.name}</span>
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pastoral-email" className="block text-xs font-semibold text-[#2F3E33]">
                Email Address <span aria-hidden="true" className="text-[#B91C1C]">*</span>
              </label>
              <Input
                id="pastoral-email"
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
                aria-describedby={fieldErrors.email ? 'pastoral-email-error' : undefined}
                onChange={(e) => handleFieldChange('email', e.target.value)}
                onBlur={() => handleFieldBlur('email')}
                className="min-h-12 text-base sm:text-sm border-[#C8D2CA]"
              />
              {fieldErrors.email && (
                <p id="pastoral-email-error" className="flex items-center gap-1.5 text-xs text-[#B91C1C]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.email}</span>
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="pastoral-phone" className="block text-xs font-semibold text-[#2F3E33]">
              Phone Number (optional)
            </label>
            <Input
              id="pastoral-phone"
              name="phone"
              type="tel"
              maxLength={40}
              autoComplete="tel"
              inputMode="tel"
              enterKeyHint="next"
              placeholder="+63 917 000 0000"
              value={values.phone}
              aria-invalid="false"
              onChange={(e) => setValues({ ...values, phone: e.target.value })}
              className="min-h-12 text-base sm:text-sm border-[#C8D2CA]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="pastoral-purpose" className="block text-xs font-semibold text-[#2F3E33]">
                Conversation Purpose
              </label>
              <select
                id="pastoral-purpose"
                name="purpose"
                value={values.purpose}
                aria-invalid="false"
                onChange={(e) =>
                  setValues({ ...values, purpose: e.target.value as PastoralPurpose })
                }
                className="flex min-h-12 w-full rounded-md border border-[#C8D2CA] bg-white px-3 text-base sm:text-sm text-[#2F3E33]"
              >
                {PASTORAL_PURPOSES.map((purpose) => (
                  <option key={purpose} value={purpose}>
                    {purpose}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pastoral-preferred" className="block text-xs font-semibold text-[#2F3E33]">
                Preferred Date &amp; Time (optional)
              </label>
              <Input
                id="pastoral-preferred"
                name="preferredAt"
                type="datetime-local"
                value={values.preferredAt}
                aria-invalid="false"
                onChange={(e) => setValues({ ...values, preferredAt: e.target.value })}
                className="min-h-12 text-base sm:text-sm border-[#C8D2CA]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="pastoral-notes" className="block text-xs font-semibold text-[#2F3E33]">
              Notes for Our Pastoral Team (optional)
            </label>
            <Textarea
              id="pastoral-notes"
              name="notes"
              placeholder="Anything our pastoral team should know before the call?"
              maxLength={4000}
              rows={4}
              value={values.notes}
              aria-invalid="false"
              onChange={(e) => setValues({ ...values, notes: e.target.value })}
              className="text-base sm:text-sm border-[#C8D2CA]"
            />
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
                Submitting request...
              </>
            ) : (
              <>
                Request a pastoral call
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
