/**
 * Shared enquiry submit helper for React form islands.
 * Posts to /api/contact (Vercel serverless). On local `astro dev` (no API),
 * falls back to FormSubmit AJAX so leads still reach info@itcindia.org.
 */
export type EnquiryPayload = {
  type: 'quote' | 'inquiry' | 'subscribe'
  name?: string
  company?: string
  email: string
  phone?: string
  city?: string
  service?: string
  details?: string
  message?: string
  /** Honeypot – must stay empty */
  website?: string
}

const TO = 'info@itcindia.org'

async function sendViaFormSubmit(payload: EnquiryPayload): Promise<void> {
  const subject =
    payload.type === 'subscribe'
      ? 'Subscribe to ITC India updates'
      : payload.type === 'inquiry'
        ? 'Inquiry for Testing & Certification'
        : 'Testing quote request'

  const message = [
    `Type: ${payload.type}`,
    `Name: ${payload.name || ''}`,
    `Company: ${payload.company || ''}`,
    `Email: ${payload.email}`,
    `Phone: ${payload.phone || ''}`,
    `City: ${payload.city || ''}`,
    `Category: ${payload.service || ''}`,
    '',
    payload.message || payload.details || '',
  ].join('\n')

  const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(TO)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      _subject: `[ITC India] ${subject}`,
      _replyto: payload.email,
      message,
    }),
  })
  if (!res.ok) {
    throw new Error('Could not send the enquiry. Please email info@itcindia.org.')
  }
}

export async function submitEnquiry(payload: EnquiryPayload): Promise<void> {
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      const data = (await res.json().catch(() => ({ ok: true }))) as { ok?: boolean; error?: string }
      if (data.ok !== false) return
      throw new Error(data.error || 'Enquiry failed')
    }
    if (res.status === 404) {
      await sendViaFormSubmit(payload)
      return
    }
    const data = (await res.json().catch(() => ({}))) as { error?: string }
    throw new Error(data.error || 'Enquiry failed')
  } catch (err) {
    if (err instanceof TypeError) {
      // Network / API unavailable in local static preview
      await sendViaFormSubmit(payload)
      return
    }
    throw err
  }
}

export function goToThankYou() {
  window.location.assign('/thank-you/')
}
