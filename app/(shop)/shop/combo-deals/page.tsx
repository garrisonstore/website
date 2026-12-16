import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Tag } from 'lucide-react'
import { createStaticClient } from '@/lib/supabase/server'
import ProductCard from '@/components/products/ProductCard'

export const metadata: Metadata = {
  title: 'Combo Deals',
  description: 'Shop bundled decor products and combo deals curated for better value.',
}

export default async function ComboDealsPage() {
  const supabase = createStaticClient()
  const { data: products } = await supabase
    .from('products')
    .select('*, product_variations(id, stock_quantity)')
    .eq('is_combo', true)
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  const count = products?.length ?? 0

  return (
    <main className="min-h-screen bg-bg-primary">
      <section className="relative overflow-hidden border-b border-brand-gold/15 py-16 md:py-20">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600&q=85"
            alt="Combo deals background"
            fill
            className="object-cover object-center opacity-60"
            sizes="100vw"
            priority
          />
          <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px]" />
        </div>

        <div className="container-custom relative z-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-brand-gold/20 border border-brand-gold/30 px-3 py-1 rounded-full text-brand-gold text-xs font-semibold uppercase tracking-wider mb-5">
              <Tag className="w-3 h-3" />
              Save More
            </div>
            <h1 className="text-4xl md:text-5xl font-heading font-bold text-text-primary mb-4 leading-tight">
              Combo <span className="text-brand-green">Deals</span>
            </h1>
            <p className="text-text-secondary text-lg leading-relaxed max-w-lg">
              Bundled sets and matching decor combinations at better value. Build a complete look with pieces selected to work together.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 mt-10">
            {[
              { value: `${count}+`, label: 'Combo Deals' },
              { value: 'Bundles', label: 'Curated Sets' },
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
            <p className="text-lg mb-4">No combo deals found.</p>
            <Link href="/shop" className="btn-primary">Browse All Products</Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
              <p className="text-text-secondary mb-4">Want to see all products?</p>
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
