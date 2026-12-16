'use client'

import { useState, FormEvent } from 'react'
import {
  Mail, Phone, MapPin, Clock, Send, CheckCircle2, AlertCircle,
  Instagram, Facebook, MessageCircle,
} from 'lucide-react'

/* ─── Types ──────────────────────────────────────────────────── */
interface FormState {
  name: string
  email: string
  phone: string
  subject: string
  message: string
}

interface FieldError {
  name?: string
  email?: string
  message?: string
}

/* ─── Contact info ───────────────────────────────────────────── */
const CONTACT_INFO = [
  {
    icon: Mail,
    label: 'Email Us',
    value: 'hello@garrisonstore.pk',
    href: 'mailto:hello@garrisonstore.pk',
    color: 'text-brand-green',
    bg: 'bg-brand-green/10',
  },
  {
    icon: Phone,
    label: 'Call / WhatsApp',
    value: '+92 336 5592277',
    href: 'https://wa.me/923365592277',
    color: 'text-brand-olive',
    bg: 'bg-brand-olive/10',
  },
  {
    icon: MapPin,
    label: 'Store Address',
    value: 'Rawalpindi, Pakistan',
    href: 'https://maps.google.com/?q=Rawalpindi',
    color: 'text-brand-orange',
    bg: 'bg-brand-orange/10',
  },
  {
    icon: Clock,
    label: 'Business Hours',
    value: 'Mon – Sat: 10 AM – 8 PM',
    href: null,
    color: 'text-brand-gold',
    bg: 'bg-brand-gold/10',
  },
]

const SOCIAL_LINKS = [
  { icon: Instagram, href: 'https://www.instagram.com/garrison_ecommerce', label: 'Instagram', color: 'hover:text-pink-600' },
  { icon: Facebook, href: 'https://facebook.com/garrisonstore.pk', label: 'Facebook', color: 'hover:text-blue-600' },
  { icon: MessageCircle, href: 'https://wa.me/923365592277', label: 'WhatsApp', color: 'hover:text-green-600' },
]

/* ─── Validation ─────────────────────────────────────────────── */
function validate(form: FormState): FieldError {
  const errors: FieldError = {}
  if (!form.name.trim()) errors.name = 'Full name is required.'
  if (!form.email.trim()) {
    errors.email = 'Email address is required.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = 'Please enter a valid email address.'
  }
  if (!form.message.trim()) errors.message = 'Message cannot be empty.'
  return errors
}

/* ─── Component ──────────────────────────────────────────────── */
export default function ContactPageClient() {
  const [form, setForm] = useState<FormState>({
    name: '', email: '', phone: '', subject: '', message: '',
  })
  const [errors, setErrors] = useState<FieldError>({})
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [serverMsg, setServerMsg] = useState('')

  const set = (field: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    if (errors[field as keyof FieldError]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const fieldErrors = validate(form)
    if (Object.keys(fieldErrors).length) { setErrors(fieldErrors); return }

    setStatus('loading')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Something went wrong.')
      setStatus('success')
      setServerMsg(data.message)
      setForm({ name: '', email: '', phone: '', subject: '', message: '' })
    } catch (err: unknown) {
      setStatus('error')
      setServerMsg(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    }
  }

  return (
    <main className="min-h-screen bg-bg-primary">

      {/* ── Hero ────────────────────────────────────────────── */}
      <section className="relative overflow-hidden py-20 md:py-28">
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-green/8 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-gold/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4 pointer-events-none" />

        <div className="container-custom relative text-center">
          <span className="inline-block text-xs font-semibold tracking-[0.2em] uppercase text-brand-olive bg-brand-olive/10 px-4 py-1.5 rounded-full mb-5">
            Get In Touch
          </span>
          <h1 className="text-4xl md:text-6xl font-heading font-bold text-text-primary mb-5 leading-tight">
            We&apos;d Love to<br className="hidden md:block" />
            <span className="text-brand-green"> Hear From You</span>
          </h1>
          <p className="text-text-secondary max-w-xl mx-auto text-lg leading-relaxed">
            Have a question about our products, an order, or just want to say hello?
            Our friendly team is here to help.
          </p>
        </div>
      </section>

      {/* ── Main Grid ───────────────────────────────────────── */}
      <section className="container-custom pb-24">
        <div className="grid lg:grid-cols-5 gap-10 lg:gap-16 items-start">

          {/* Left — info + map */}
          <div className="lg:col-span-2 space-y-6">

            {/* Contact cards */}
            <div className="space-y-4">
              {CONTACT_INFO.map(({ icon: Icon, label, value, href, color, bg }) => (
                <div
                  key={label}
                  className="group bg-white rounded-2xl p-5 shadow-sm hover:shadow-md border border-brand-gold/15 transition-all duration-300 hover:-translate-y-0.5"
                >
                  <div className="flex items-start gap-4">
                    <div className={`${bg} ${color} p-3 rounded-xl shrink-0`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-text-muted mb-0.5">
                        {label}
                      </p>
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`font-medium text-text-primary group-hover:${color} transition-colors`}
                        >
                          {value}
                        </a>
                      ) : (
                        <p className="font-medium text-text-primary">{value}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Social media */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-brand-gold/15">
              <p className="text-xs font-semibold uppercase tracking-widest text-text-muted mb-4">
                Follow Us
              </p>
              <div className="flex items-center gap-3">
                {SOCIAL_LINKS.map(({ icon: Icon, href, label, color }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className={`p-3 rounded-xl bg-bg-secondary text-text-secondary ${color} transition-all duration-200 hover:bg-bg-primary hover:scale-110 hover:shadow-md`}
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </div>

            {/* Embedded map */}
            <div className="rounded-2xl overflow-hidden shadow-sm border border-brand-gold/15 h-56">
              <iframe
                title="Store Location"
                src="https://maps.google.com/maps?q=Rawalpindi,+Pakistan&t=&z=13&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Right — contact form */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-3xl shadow-sm border border-brand-gold/15 p-8 md:p-10">
              <h2 className="text-2xl font-heading font-bold text-text-primary mb-1">Send Us a Message</h2>
              <p className="text-text-secondary text-sm mb-8">Fill in the form below and we&apos;ll respond within 24 hours.</p>

              {/* Success state */}
              {status === 'success' && (
                <div className="mb-6 flex items-start gap-4 p-5 rounded-2xl bg-brand-green/10 border border-brand-green/20 animate-fade-in">
                  <CheckCircle2 className="w-6 h-6 text-brand-green shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-brand-green">Message Sent!</p>
                    <p className="text-sm text-text-secondary mt-0.5">{serverMsg}</p>
                  </div>
                </div>
              )}

              {/* Error state */}
              {status === 'error' && (
                <div className="mb-6 flex items-start gap-4 p-5 rounded-2xl bg-red-50 border border-red-200 animate-fade-in">
                  <AlertCircle className="w-6 h-6 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-red-700">Failed to Send</p>
                    <p className="text-sm text-red-600 mt-0.5">{serverMsg}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-5" id="contact-form">
                {/* Name + Email row */}
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="contact-name" className="form-label">Full Name <span className="text-brand-orange">*</span></label>
                    <input
                      id="contact-name"
                      type="text"
                      placeholder="Ali Hassan"
                      value={form.name}
                      onChange={set('name')}
                      className={`form-input ${errors.name ? 'border-red-400 focus:ring-red-300' : ''}`}
                    />
                    {errors.name && <p className="form-error">{errors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="form-label">Email Address <span className="text-brand-orange">*</span></label>
                    <input
                      id="contact-email"
                      type="email"
                      placeholder="ali@example.com"
                      value={form.email}
                      onChange={set('email')}
                      className={`form-input ${errors.email ? 'border-red-400 focus:ring-red-300' : ''}`}
                    />
                    {errors.email && <p className="form-error">{errors.email}</p>}
                  </div>
                </div>

                {/* Phone + Subject row */}
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="contact-phone" className="form-label">Phone Number</label>
                    <input
                      id="contact-phone"
                      type="tel"
                      placeholder="+92 300 000 0000"
                      value={form.phone}
                      onChange={set('phone')}
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-subject" className="form-label">Subject</label>
                    <select
                      id="contact-subject"
                      value={form.subject}
                      onChange={set('subject')}
                      className="form-input bg-white"
                    >
                      <option value="">Select a topic…</option>
                      <option value="Order Enquiry">Order Enquiry</option>
                      <option value="Product Question">Product Question</option>
                      <option value="Delivery Issue">Delivery Issue</option>
                      <option value="Return / Refund">Return / Refund</option>
                      <option value="Wholesale">Wholesale / Bulk Order</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label htmlFor="contact-message" className="form-label">Message <span className="text-brand-orange">*</span></label>
                  <textarea
                    id="contact-message"
                    rows={6}
                    placeholder="Tell us how we can help you…"
                    value={form.message}
                    onChange={set('message')}
                    className={`form-input resize-none ${errors.message ? 'border-red-400 focus:ring-red-300' : ''}`}
                  />
                  {errors.message && <p className="form-error">{errors.message}</p>}
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  id="contact-submit-btn"
                  disabled={status === 'loading'}
                  className="w-full btn-primary flex items-center justify-center gap-2.5 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {status === 'loading' ? (
                    <>
                      <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      Sending…
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
