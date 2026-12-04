/**
 * Home / contact / service quote form. Posts to /api/contact and redirects to /thank-you/
 * for Google Ads conversion tracking (GO-LIVE check #1 + #2).
 */
import { useState, type SubmitEvent } from 'react'
import { company, contactSection, services } from '../../data/content'
import { goToThankYou, submitEnquiry } from '../../lib/submitEnquiry'

export function ContactForm() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setPending(true)
    const form = e.currentTarget
    const data = new FormData(form)
    try {
      await submitEnquiry({
        type: 'quote',
        name: String(data.get('name') || ''),
        company: String(data.get('company') || ''),
        email: String(data.get('email') || ''),
        phone: String(data.get('phone') || ''),
        service: String(data.get('service') || ''),
        details: String(data.get('details') || ''),
        website: String(data.get('website') || ''),
      })
      goToThankYou()
    } catch (err) {
      setPending(false)
      setError(err instanceof Error ? err.message : 'Could not send. Please email info@itcindia.org.')
    }
  }

  return (
    <form className="contact__form" onSubmit={onSubmit}>
      {/* honeypot */}
      <input
        className="hp"
        name="website"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      <div className="contact__fields">
        <div className="field">
          <label htmlFor="c-name">Name</label>
          <input id="c-name" name="name" required placeholder="Full name" />
        </div>
        <div className="field">
          <label htmlFor="c-company">Company</label>
          <input id="c-company" name="company" required placeholder="Company name" />
        </div>
        <div className="field">
          <label htmlFor="c-email">Email</label>
          <input id="c-email" name="email" type="email" required placeholder="you@company.com" />
        </div>
        <div className="field">
          <label htmlFor="c-phone">Mobile</label>
          <input id="c-phone" name="phone" type="tel" required placeholder={company.phoneDisplay} />
        </div>
        <div className="field">
          <label htmlFor="c-service">Testing category</label>
          <select id="c-service" name="service" required defaultValue="">
            <option value="" disabled>
              Select a category
            </option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="c-details">Product and standard</label>
        <textarea
          id="c-details"
          name="details"
          required
          placeholder="Product type, target standard and market..."
        />
      </div>
      <button className="btn btn-solid" type="submit" disabled={pending}>
        {pending ? 'Sending…' : contactSection.submit}
      </button>
      {error ? <p className="contact__note">{error}</p> : null}
    </form>
  )
}
