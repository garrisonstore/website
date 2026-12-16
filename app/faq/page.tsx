import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'FAQ',
  description: 'Frequently Asked Questions — returns, shipping, payments, and support.',
}

export default function FAQPage() {
  return (
    <div className="container-custom py-16">
      <div className="max-w-3xl mx-auto">
        <h1 className="font-heading text-3xl mb-6">Frequently Asked Questions</h1>

        <section className="mb-6">
          <h2 className="font-semibold mb-2">How do I return an item?</h2>
          <p className="text-sm">Contact our support team via WhatsApp or phone at <a className="text-brand-gold" href="tel:+923365592277">+92 336 5592277</a>. Provide your order number and photos if applicable.</p>
        </section>

        <section className="mb-6">
          <h2 className="font-semibold mb-2">How long does delivery take?</h2>
          <p className="text-sm">Delivery time varies by city; typically 3–7 business days for major cities.</p>
        </section>

        <section className="mb-6">
          <h2 className="font-semibold mb-2">What payment methods do you accept?</h2>
          <p className="text-sm">We accept Cash on Delivery (COD) and online payments where available. See the checkout page for options.</p>
        </section>

        <section className="mb-6">
          <h2 className="font-semibold mb-2">What if my item arrives damaged?</h2>
          <p className="text-sm">Report damaged items within 48 hours with photos and your order number. We&apos;ll arrange replacement or refund after verification.</p>
        </section>

        <section>
          <h2 className="font-semibold mb-2">Still need help?</h2>
          <p className="text-sm">Contact support at <a className="text-brand-gold" href="tel:+923365592277">+92 336 5592277</a> or use the WhatsApp link in the footer.</p>
        </section>
      </div>
    </div>
  )
}
