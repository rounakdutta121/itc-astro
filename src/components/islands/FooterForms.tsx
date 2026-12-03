/**
 * The two footer forms (React islands, client:idle). Same behaviour as the React footer:
 * the inquiry opens the visitor's e-mail app (mailto:), subscribe only shows a thank-you note.
 * A real form backend (with /thank-you/ and a GA4 conversion) is still to be added.
 */
import { useState, type SubmitEvent } from 'react'
import { company } from '../../data/content'

export function FooterInquiryForm() {
  const [inquirySent, setInquirySent] = useState(false)

  const onInquiry = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const name = String(data.get('name') || '')
    const email = String(data.get('email') || '')
    const phone = String(data.get('phone') || '')
    const city = String(data.get('city') || '')
    const message = String(data.get('message') || '')
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      `City: ${city}`,
      '',
      message,
    ].join('\n')
    window.location.href = `mailto:${company.email}?subject=${encodeURIComponent(
      'Inquiry for Testing & Certification',
    )}&body=${encodeURIComponent(body)}`
    setInquirySent(true)
  }

  return (
    <form className="footer__form" onSubmit={onInquiry}>
      <input name="name" type="text" placeholder="Name" required />
      <input name="email" type="email" placeholder="Email" required />
      <input name="phone" type="tel" placeholder="Phone/Mobile" />
      <input name="city" type="text" placeholder="City" />
      <textarea name="message" placeholder="Message" rows={3} required />
      <button className="btn btn-solid" type="submit">
        Send inquiry
      </button>
      {inquirySent ? (
        <p className="footer__note">Opening your email client…</p>
      ) : null}
    </form>
  )
}

export function FooterSubscribeForm({ placeholder }: { placeholder: string }) {
  const [subscribed, setSubscribed] = useState(false)

  const onSubscribe = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubscribed(true)
  }

  return (
    <form className="footer__form footer__form--subscribe" onSubmit={onSubscribe}>
      <input
        name="email"
        type="email"
        placeholder={placeholder}
        required
      />
      <button className="btn btn-solid" type="submit">
        Subscribe
      </button>
      {subscribed ? (
        <p className="footer__note">Thanks — we&apos;ll keep you posted.</p>
      ) : null}
    </form>
  )
}
