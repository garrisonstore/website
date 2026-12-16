import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Sparkles } from 'lucide-react'
import { createStaticClient } from '@/lib/supabase/server'
import ProductCard from '@/components/products/ProductCard'

export const metadata: Metadata = {
  title: 'New Arrivals',
  description: 'Discover the latest home decor pieces added to Garrison Store.',
}

export default async function NewArrivalsPage() {
  const supabase = createStaticClient()
  const { data: products } = await supabase
    .from('products')
    .select('*, product_variations(id, stock_quantity)')
    .eq('is_new_arrival', true)
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  const count = products?.length ?? 0

  return (
    <main className="min-h-screen bg-bg-primary">
      <section className="relative overflow-hidden border-b border-brand-gold/15 py-16 md:py-20">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600&q=85"
            alt="New arrivals background"
            fill
            className="object-cover object-center opacity-60"
            sizes="100vw"
            priority
          />
          <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px]" />
        </div>

        <div className="container-custom relative z-10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-5">
              <Sparkles className="w-5 h-5 text-brand-orange" />
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-olive">
                Freshly Added
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-heading font-bold text-text-primary mb-4 leading-tight">
              New <span className="text-brand-green">Arrivals</span>
            </h1>
            <p className="text-text-secondary text-lg leading-relaxed max-w-lg">
              Explore the latest pieces selected for the store. These are the newest additions across our home decor collection.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 mt-10">
            {[
              { value: `${count}+`, label: 'New Products' },
              { value: 'Fresh', label: 'Latest Collection' },
              { value: 'COD', label: 'Nationwide Delivery' },
            ].map(({ value, label }) => (
              <div key={label} className="flex flex-col">
                <span className="text-2xl font-heading font-bold text-brand-green">{value}</span>
                <span className="text-sm text-text-muted">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-custom py-12">
        {count === 0 ? (
          <div className="text-center py-24 text-text-muted">
            <p className="text-lg mb-4">No new arrivals found.</p>
            <Link href="/shop" className="btn-primary">Browse All Products</Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products?.map((product, idx) => (
                <article
                  key={product.id}
                  className="animate-fade-in-up"
                  style={{ animationDelay: `${idx * 50}ms`, animationFillMode: 'both' }}
                >
                  <ProductCard product={product} />
                </article>
              ))}
            </div>

            <div className="mt-16 text-center">
              <p className="text-text-secondary mb-4">Looking for everything else?</p>
              <Link href="/shop" className="btn-secondary inline-flex items-center gap-2">
                Browse All Products
              </Link>
            </div>
          </>
        )}
      </section>
    </main>
  )
}
