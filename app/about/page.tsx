import type { Metadata } from 'next'
import Link from 'next/link'
import { Gem, HeartHandshake, PackageCheck, Sparkles, Truck } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn about Garrison Store — a curated home decor brand for warm, thoughtful spaces across Pakistan.',
}

const VALUES = [
  {
    icon: Gem,
    title: 'Curated Selection',
    description: 'We choose pieces that feel intentional, timeless, and easy to style inside real homes.',
  },
  {
    icon: Truck,
    title: 'Nationwide Reach',
    description: 'Our delivery model is built around Pakistan-wide service with clear, dependable support.',
  },
  {
    icon: PackageCheck,
    title: 'Careful Packaging',
    description: 'Every order is packed to arrive safely, with protection that reflects the care inside the box.',
  },
  {
    icon: HeartHandshake,
    title: 'Responsive Support',
    description: 'If you need help with an order, our support flow is simple, direct, and human.',
  },
]

const STATS = [
  { value: '100%', label: 'Pakistan-focused service' },
  { value: 'COD', label: 'Cash on Delivery available' },
  { value: '7 days', label: 'Simple return window' },
]

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="bg-bg-primary">
        <section className="relative overflow-hidden border-b border-brand-gold/15">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-green/95 via-brand-green/85 to-brand-espresso/90" />
          <div className="absolute inset-0 opacity-25" style={{ backgroundImage: 'radial-gradient(circle at top left, rgba(199,162,124,0.45), transparent 35%), radial-gradient(circle at bottom right, rgba(255,255,255,0.12), transparent 28%)' }} />

          <div className="relative container-custom py-20 md:py-28 text-white">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 bg-brand-gold/20 border border-brand-gold/30 text-brand-gold px-4 py-1.5 rounded-full text-sm font-medium mb-6">
                <Sparkles className="w-4 h-4" />
                About Garrison Store
              </div>
              <h1 className="font-heading text-4xl md:text-6xl leading-tight mb-6">
                Thoughtful decor for homes that feel lived in, warm, and personal.
              </h1>
              <p className="text-white/85 text-lg md:text-xl leading-relaxed max-w-2xl">
                Garrison Store is a home decor destination built around calm color, useful pieces, and a softer way of styling interiors. We blend earthy palettes, modern form, and practical service so decorating feels simple rather than overwhelming.
              </p>
            </div>
          </div>
        </section>

        <section className="container-custom py-16 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-10 items-start">
            <div>
              <h2 className="section-title mb-5">Our Story</h2>
              <p className="text-text-secondary leading-relaxed mb-4">
                We started with a simple idea: a home should feel intentional, even in the smallest corners. That means decor that works with your space, not against it. From tabletop plants and wall accents to mirrors, lamps, and planters, every category is picked to help you build a room that feels cohesive.
              </p>
              <p className="text-text-secondary leading-relaxed mb-4">
                The site design reflects the same idea. Warm cream backgrounds, forest green anchors, clay gold accents, and serif headlines create a polished but approachable atmosphere. We want the shopping experience to feel composed, calm, and easy to trust.
              </p>
              <p className="text-text-secondary leading-relaxed">
                On the service side, we keep things practical: Cash on Delivery, helpful support, and a clear return path if something arrives damaged. That balance of design and reliability is what we aim to deliver every day.
              </p>
            </div>

            <div className="grid gap-4">
              <div className="bg-white rounded-2xl shadow-sm border border-brand-gold/15 p-6">
                <p className="text-xs uppercase tracking-[0.24em] text-brand-olive mb-2">Brand Palette</p>
                <div className="flex flex-wrap gap-3">
                  <div className="flex items-center gap-2 rounded-full bg-brand-green/10 px-3 py-2">
                    <span className="w-3 h-3 rounded-full bg-brand-green" />
                    <span className="text-sm text-text-secondary">Forest Green</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-full bg-brand-gold/15 px-3 py-2">
                    <span className="w-3 h-3 rounded-full bg-brand-gold" />
                    <span className="text-sm text-text-secondary">Clay Gold</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-full bg-brand-orange/10 px-3 py-2">
                    <span className="w-3 h-3 rounded-full bg-brand-orange" />
                    <span className="text-sm text-text-secondary">Terracotta</span>
                  </div>
                </div>
              </div>

              <div className="bg-brand-green text-white rounded-2xl shadow-sm p-6">
                <p className="text-xs uppercase tracking-[0.24em] text-brand-gold mb-3">What we value</p>
                <ul className="space-y-3 text-sm text-white/80">
                  <li>• Clean presentation and calm visual balance</li>
                  <li>• Practical products that still feel elevated</li>
                  <li>• Transparent support and dependable delivery</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white/60 border-y border-brand-gold/15">
          <div className="container-custom py-10 md:py-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="rounded-2xl bg-bg-primary border border-brand-gold/15 p-6 text-center">
                <div className="font-heading text-3xl md:text-4xl text-brand-green mb-2">{stat.value}</div>
                <p className="text-sm text-text-secondary">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="container-custom py-16 md:py-20">
          <div className="text-center mb-12">
            <h2 className="section-title section-title-center inline-block">Why We Exist</h2>
            <p className="text-text-secondary mt-5 max-w-2xl mx-auto">
              The aim is not to sell random decor. The aim is to help people build rooms with mood, texture, and warmth while keeping the shopping journey simple.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
            {VALUES.map((item) => {
              const Icon = item.icon
              return (
                <article key={item.title} className="bg-white rounded-2xl p-6 shadow-sm border border-brand-gold/15 hover:shadow-xl transition-shadow duration-300">
                  <div className="w-14 h-14 rounded-2xl bg-brand-green/10 flex items-center justify-center mb-5">
                    <Icon className="w-7 h-7 text-brand-green" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-heading text-xl mb-3 text-text-primary">{item.title}</h3>
                  <p className="text-sm text-text-secondary leading-relaxed">{item.description}</p>
                </article>
              )
            })}
          </div>
        </section>

        <section className="container-custom pb-20 md:pb-24">
          <div className="rounded-[2rem] overflow-hidden bg-gradient-to-r from-brand-green to-brand-espresso text-white shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-0">
              <div className="p-8 md:p-12 lg:p-14">
                <p className="text-brand-gold text-sm uppercase tracking-[0.24em] mb-3">Need help choosing?</p>
                <h2 className="font-heading text-3xl md:text-4xl mb-4">We’re here to help you style with confidence.</h2>
                <p className="text-white/80 leading-relaxed mb-8 max-w-2xl">
                  Whether you are looking for a statement piece, a soft accent, or help with an order, our support flow is built to feel quick and human.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link href="/shop" className="btn-primary inline-flex items-center justify-center">
                    Explore Shop
                  </Link>
                  <Link href="/faq" className="inline-flex items-center justify-center px-6 py-3 rounded-md border border-white/30 text-white hover:bg-white/10 transition-colors">
                    Read FAQ
                  </Link>
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-sm p-8 md:p-12 lg:p-14 border-t lg:border-t-0 lg:border-l border-white/10">
                <h3 className="font-heading text-2xl mb-4">Contact Support</h3>
                <p className="text-white/80 mb-5 leading-relaxed">
                  Call or WhatsApp us at <a className="text-brand-gold font-semibold" href="tel:+923365592277">+92 336 5592277</a> for help with products, delivery, or returns.
                </p>
                <div className="rounded-2xl bg-white/10 border border-white/10 p-5">
                  <p className="text-xs uppercase tracking-[0.22em] text-brand-gold mb-2">Support promise</p>
                  <p className="text-sm text-white/80 leading-relaxed">
                    We try to keep support responses fast, straightforward, and useful so you can get back to styling your space.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
