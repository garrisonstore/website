import Link from 'next/link'
import { createStaticClient } from '@/lib/supabase/server'
import ProductCard from '@/components/products/ProductCard'

export default async function NewArrivals() {
  const supabase = createStaticClient()
  const { data: products } = await supabase
    .from('products')
    .select('*, product_variations(id)')
    .eq('is_new_arrival', true)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(8)

  return (
    <section id="new-arrivals" className="py-20 bg-bg-secondary">
      <div className="container-custom">
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="section-title">New Arrivals</h2>
            <p className="text-text-secondary mt-6">
              Fresh additions to our collection — just landed
            </p>
          </div>
          <Link
            href="/shop?filter=new"
            className="text-brand-green font-semibold hover:text-brand-green-light transition-colors text-sm hidden sm:block"
            id="new-arrivals-view-all"
          >
            View All →
          </Link>
        </div>

        {/* Mobile: horizontal scroll / Desktop: grid */}
        <div className="products-scroll md:grid md:grid-cols-3 lg:grid-cols-4 md:gap-6">
          {products?.map((product) => (
            <div key={product.id} className="min-w-[260px] md:min-w-0">
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        <div className="text-center mt-8 sm:hidden">
          <Link href="/shop?filter=new" className="btn-secondary">
            View All New Arrivals
          </Link>
        </div>
      </div>
    </section>
  )
}
