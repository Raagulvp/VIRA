
import { useState } from 'react'

function ContactMessage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  })

  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState('')
  const [success, setSuccess] = useState(false)

  function handleChange(event) {
    setForm(current => ({
      ...current,
      [event.target.name]: event.target.value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setStatus('')

    if (!form.email.trim() && !form.phone.trim()) {
      setStatus('Please enter either your email or phone number.')
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch(
        'https://vira-38j4.onrender.com/api/contact-messages',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(form),
        }
      )

      const contentType = response.headers.get('content-type') || ''

      if (!contentType.includes('application/json')) {
        throw new Error('Server API route not found. Please check the backend server.')
      }

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Message could not be sent')
      }

      setSuccess(true)
      setStatus(data.message || 'Your message has been sent successfully!')

      setForm({
        name: '',
        email: '',
        phone: '',
        message: '',
      })
    } catch (error) {
      setSuccess(false)
      setStatus(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="contact-message-section" id="contact">
      <div className="contact-message-container">
        <div className="contact-message-heading">
          <p>WE'RE HERE TO LISTEN</p>
          <h2>Send Us a Message</h2>
          <span>
            Have a question, suggestion or something to share?
            We'd love to hear from you.
          </span>
        </div>

        <form className="contact-message-form" onSubmit={handleSubmit}>
          <label>
            Full Name *
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Email Address
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
            />
          </label>

          <label>
            Phone Number
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              pattern="[0-9]{10}"
              title="Enter a 10-digit phone number"
            />
          </label>

          <p className="contact-optional-note">
            Email or Phone Number – provide at least one.
          </p>

          <label>
            Your Message *
            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              required
              rows="5"
            />
          </label>

          <button type="submit" disabled={submitting}>
            {submitting ? 'Sending...' : 'Send Message'}
          </button>

          {status && (
            <p
              className={success ? 'contact-success' : 'contact-error'}
              role="status"
            >
              {status}
            </p>
          )}
        </form>
      </div>
    </section>
  )
}

export default ContactMessage
