import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Returns Policy',
  description: 'Garrison Store returns & refunds policy — eligibility, process, and contact details.',
}

export default function ReturnsPage() {
  return (
    <div className="container-custom py-16">
      <div className="max-w-3xl mx-auto">
        <h1 className="font-heading text-3xl mb-4">Returns & Refunds</h1>

        <p className="text-sm text-muted mb-6">
          We want you to be delighted with your purchase. If something isn&apos;t right, here&apos;s how our returns process works.
        </p>

        <h2 className="font-semibold mt-6 mb-2">Eligibility</h2>
        <ul className="list-disc pl-5 text-sm mb-4">
          <li>Items must be returned within 7 days of delivery unless otherwise stated.</li>
          <li>Products must be unused, in original condition, and in their original packaging.</li>
          <li>Certain items (custom orders, final-sale items) are not eligible for return — check the product page for details.</li>
        </ul>

        <h2 className="font-semibold mt-6 mb-2">How to Return</h2>
        <ol className="list-decimal pl-5 text-sm mb-4">
          <li>Contact our support team at <a className="text-brand-gold" href="tel:+923365592277">+92 336 5592277</a> or WhatsApp us using the site contact links.</li>
          <li>Provide your order number and photos if the item arrived damaged or incorrect.</li>
          <li>We&apos;ll provide a return authorization and arrange pickup or advise on the nearest drop-off option.</li>
        </ol>

        <h2 className="font-semibold mt-6 mb-2">Refunds</h2>
        <p className="text-sm mb-4">
          Once we receive and inspect the returned item, we will email you to confirm receipt and the status of your refund. Approved refunds will be processed within 7–10 business days to the original payment method.
        </p>

        <h2 className="font-semibold mt-6 mb-2">Damaged or Faulty Items</h2>
        <p className="text-sm mb-4">
          If your item arrives damaged or is faulty, please contact us immediately with photos and your order number. We will prioritize a replacement or refund depending on availability.
        </p>

        <h2 className="font-semibold mt-6 mb-2">Questions?</h2>
        <p className="text-sm">
          Call or WhatsApp us at <a className="text-brand-gold" href="tel:+923365592277">+92 336 5592277</a>. Our support team usually responds within 1 business day.
        </p>
      </div>
    </div>
  )
}
