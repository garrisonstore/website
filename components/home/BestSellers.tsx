import Image from 'next/image'
import Link from 'next/link'
import { createStaticClient } from '@/lib/supabase/server'
import ProductCard from '@/components/products/ProductCard'
import { TrendingUp } from 'lucide-react'

export default async function BestSellers() {
  const supabase = createStaticClient()
  const { data: products } = await supabase
    .from('products')
    .select('*, product_variations(id)')
    .eq('is_best_seller', true)
    .eq('is_active', true)
    .limit(8)

  return (
    <section id="best-sellers" className="relative isolate overflow-hidden py-20 bg-bg-primary">
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <Image
          src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600&q=85"
          alt="Soft home decor background"
          fill
          className="object-cover object-center opacity-60"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px]" />
      </div>

      <div className="container-custom relative">
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-5 h-5 text-brand-orange" />
              <span className="text-brand-orange text-sm font-semibold uppercase tracking-wider">
                Customer Favourites
              </span>
            </div>
            <h2 className="section-title">Best Sellers</h2>
            <p className="text-text-secondary mt-6">
              Our most loved pieces — trusted by hundreds of happy homes
            </p>
          </div>
          <Link
            href="/shop?filter=bestseller"
            className="text-brand-green font-semibold hover:text-brand-green-light transition-colors text-sm hidden sm:block"
            id="best-sellers-view-all"
          >
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products?.map((product, i) => (
            <div key={product.id} className="relative">
              {i === 0 && (
                <div className="absolute -top-2 -left-2 z-10 bg-brand-orange text-white text-xs font-bold px-2 py-1 rounded-full shadow-md">
                  #1 Seller
                </div>
              )}
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

