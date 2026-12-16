import type { Metadata } from 'next'
import ContactPageClient from './ContactPageClient'

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with Garrison Store. We\'re here to help with any questions about our home decor products, orders, or delivery.',
}

export default function ContactPage() {
  return <ContactPageClient />
}
