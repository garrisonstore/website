import { createClient } from '@/lib/supabase/server'
import ProductCard from '@/components/products/ProductCard'
import { Search } from 'lucide-react'
import type { Product } from '@/types'

export const dynamic = 'force-dynamic'

export default async function SearchPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined }
}) {
  const query = typeof searchParams.q === 'string' ? searchParams.q : ''
  const q = query.toLowerCase()
  const singular = q.endsWith('s') ? q.slice(0, -1) : q

  let results: Product[] = []

  if (query.trim()) {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('products')
      .select('*, product_variations(id, stock_quantity)')
      .eq('is_active', true)

    if (data) {
      results = data.filter(p => {
        const n = p.name?.toLowerCase() || ''
        const d = p.description?.toLowerCase() || ''
        const tags = p.tags || []
        
        return n.includes(q) || d.includes(q) || n.includes(singular) || d.includes(singular) || tags.some((t: string) => t.toLowerCase().includes(singular) || t.toLowerCase().includes(q))
      }) as Product[]
    }
  }

  return (
    <div className="container-custom py-10 min-h-screen" id="search-page">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold text-text-primary mb-2">
          Search Results
        </h1>
        {query && (
          <p className="text-text-secondary">
            {results.length} result{results.length !== 1 ? 's' : ''} for{' '}
            <span className="font-semibold text-text-primary">&quot;{query}&quot;</span>
          </p>
        )}
      </div>

      {results.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
          <Search className="w-12 h-12 text-gray-200 mx-auto mb-4" />
          <h2 className="font-heading font-semibold text-xl text-text-primary mb-3">
            No results found
          </h2>
          <p className="text-text-muted">
            Try different keywords or browse our{' '}
            <a href="/shop" className="text-brand-green hover:underline">
              full collection
            </a>
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}