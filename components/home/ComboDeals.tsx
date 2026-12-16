import Link from 'next/link'
import { Tag } from 'lucide-react'
import { createStaticClient } from '@/lib/supabase/server'
import ProductCard from '@/components/products/ProductCard'

export default async function ComboDeals() {
  const supabase = createStaticClient()
  const { data: products } = await supabase
    .from('products')
    .select('*, product_variations(id)')
    .eq('is_combo', true)
    .eq('is_active', true)
    .limit(4)


  return (
    <section id="combo-deals" className="py-20 bg-brand-green/5 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-gold rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-green rounded-full translate-y-1/2 -translate-x-1/2" />
      </div>

      <div className="container-custom relative">
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="flex items-center gap-3 flex-wrap overflow-visible mb-2">
              <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide whitespace-nowrap flex-shrink-0 bg-brand-gold/20 border border-brand-gold/30 text-brand-gold">
                <Tag className="w-3 h-3" />
                Save More
              </span>
              <h2 className="section-title !mb-0">Combo Deals</h2>
            </div>
            <p className="text-text-secondary mt-6">
              Bundled sets at amazing discounts — perfect for complete looks
            </p>
          </div>
          <Link
            href="/shop?filter=combo"
            className="text-brand-green font-semibold hover:text-brand-green-light transition-colors text-sm hidden sm:block"
            id="combo-deals-view-all"
          >
            View All →
          </Link>
        </div>

        <div className="products-scroll md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6">
          {products?.map((product) => (
            <div key={product.id} className="min-w-[280px] md:min-w-0">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

