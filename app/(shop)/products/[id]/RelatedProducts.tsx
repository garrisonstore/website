import { createStaticClient } from '@/lib/supabase/server'
import ProductCard from '@/components/products/ProductCard'

export async function RelatedProducts({ 
  categoryId, 
  currentProductId 
}: { 
  categoryId: string
  currentProductId: string 
}) {
  const supabase = createStaticClient()
  
  const { data: related } = await supabase
    .from('products')
    .select('id, name, slug, price, original_price, images, is_new_arrival, stock_quantity, is_active, is_combo, is_featured, is_best_seller, product_variations(id, stock_quantity)')
    .eq('category_id', categoryId)
    .neq('id', currentProductId)
    .limit(4)

  if (!related || related.length === 0) return null

  return (
    <section className="mt-20" id="related-products">
      <h2 className="section-title mb-10">You May Also Like</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {related.map((p) => (
          <ProductCard key={p.id} product={p as any} />
        ))}
      </div>
    </section>
  )
}

export function RelatedProductsSkeleton() {
  return (
    <section className="mt-20">
      <h2 className="section-title mb-10">You May Also Like</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-gray-100 rounded-2xl aspect-[3/4]" />
        ))}
      </div>
    </section>
  )
}
