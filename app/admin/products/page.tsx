import { createClient, createAdminClient } from '@/lib/supabase/server'
import { isAdminEmail } from '@/lib/auth-admin'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Plus, Edit2 } from 'lucide-react'
import { ProductDeleteButton } from './ProductDeleteButton'
import { ProductSearch } from '@/components/admin/ProductSearch'
import { ProductImagePreview } from '@/components/admin/ProductImagePreview'

export const dynamic = 'force-dynamic'

interface Props {
  searchParams: {
    search?: string
    filter?: string
  }
}

export default async function AdminProductsPage({ searchParams }: Props) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || !isAdminEmail(user.email)) {
    redirect('/')
  }

  const searchQuery = searchParams.search || ''
  const filterTab = searchParams.filter || 'all'

  const adminSupabase = createAdminClient()

  // Fetch products with optional search and filters
  const query = adminSupabase
    .from('products')
    .select(`
      id, name, slug, price, original_price, stock_quantity,
      is_active, is_new_arrival, is_best_seller, is_featured, is_combo,
      images, categories ( name )
    `)
    .order('created_at', { ascending: false })

  if (searchQuery) {
    query.ilike('name', `%${searchQuery}%`)
  }

  if (filterTab === 'best-sellers') {
    query.eq('is_best_seller', true)
  } else if (filterTab === 'new-arrivals') {
    query.eq('is_new_arrival', true)
  } else if (filterTab === 'featured') {
    query.eq('is_featured', true)
  } else if (filterTab === 'combo-deals') {
    query.eq('is_combo', true)
  } else if (filterTab === 'inactive') {
    query.eq('is_active', false)
  }

  const { data: products, error } = await query

  if (error) {
    console.error('Failed to fetch admin products:', error.message)
  }

  const tabs = [
    { key: 'all', label: 'All' },
    { key: 'best-sellers', label: 'Best Sellers' },
    { key: 'new-arrivals', label: 'New Arrivals' },
    { key: 'featured', label: 'Featured' },
    { key: 'combo-deals', label: 'Combo Deals' },
    { key: 'inactive', label: 'Inactive' },
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-text-primary">Products</h1>
          <p className="text-text-secondary mt-1">Manage your catalog, pricing, and inventory.</p>
        </div>
        <Link href="/admin/products/new" className="inline-flex items-center gap-2 bg-brand-green text-white px-4 py-2 rounded-lg font-medium hover:bg-brand-green-dark transition-colors shrink-0">
          <Plus className="w-4 h-4" />
          Add New Product
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-gray-100 pb-px">
        {tabs.map((tab) => {
          const isActive = filterTab === tab.key
          const params = new URLSearchParams()
          if (searchQuery) params.set('search', searchQuery)
          if (tab.key !== 'all') params.set('filter', tab.key)

          return (
            <Link
              key={tab.key}
              href={`/admin/products?${params.toString()}`}
              className={`px-4 py-2 text-sm font-semibold border-b-2 transition-all ${
                isActive
                  ? 'border-brand-green text-brand-green font-bold'
                  : 'border-transparent text-text-secondary hover:text-brand-green'
              }`}
            >
              {tab.label}
            </Link>
          )
        })}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between flex-wrap gap-4">
          <ProductSearch />
          <div className="text-sm text-text-secondary font-medium">
            {products?.length || 0} products
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead className="bg-white border-b border-gray-100">
              <tr>
                <th className="text-left py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider w-16">Image</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider">Product</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider">Price</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider">Stock</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider">Labels</th>
                <th className="text-right py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {!products || products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-text-secondary">
                    {searchQuery ? 'No products match your search.' : 'No products found in this category.'}
                  </td>
                </tr>
              ) : (
                products.map((product: any) => (
                  <tr key={product.id} className={`hover:bg-gray-50 transition-colors ${!product.is_active ? 'opacity-60' : ''}`}>
                    <td className="py-4 px-6">
                      {product.images && product.images.length > 0 ? (
                        <ProductImagePreview
                          src={product.images[0]}
                          alt={product.name}
                          allImages={product.images}
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center text-xs text-gray-400">No Img</div>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-semibold text-text-primary truncate max-w-[200px]">{product.name}</div>
                      <div className="text-xs text-text-muted mt-1">{product.categories?.name || 'Uncategorized'}</div>
                    </td>
                    <td className="py-4 px-6 text-sm">
                      <div className="font-semibold text-text-primary">Rs. {product.price.toLocaleString()}</div>
                      {product.original_price && (
                        <div className="text-xs text-text-muted line-through mt-0.5">Rs. {product.original_price.toLocaleString()}</div>
                      )}
                    </td>
                    <td className="py-4 px-6 text-sm">
                      <span className={`font-semibold ${product.stock_quantity < 5 ? 'text-red-600' : product.stock_quantity > 10 ? 'text-green-600' : 'text-orange-600'}`}>
                        {product.stock_quantity}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex flex-wrap gap-1">
                        {!product.is_active && <span className="px-1.5 py-0.5 bg-gray-100 text-gray-600 text-[10px] uppercase font-bold rounded">Draft</span>}
                        {product.is_new_arrival && <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 text-[10px] uppercase font-bold rounded">New</span>}
                        {product.is_best_seller && <span className="px-1.5 py-0.5 bg-orange-100 text-orange-700 text-[10px] uppercase font-bold rounded">Best</span>}
                        {product.is_combo && <span className="px-1.5 py-0.5 bg-purple-100 text-purple-700 text-[10px] uppercase font-bold rounded">Combo</span>}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right space-x-2 whitespace-nowrap">
                      <Link href={`/admin/products/${product.id}/edit`} className="inline-flex p-2 text-text-secondary hover:text-brand-green bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow transition-all">
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <ProductDeleteButton productId={product.id} productName={product.name} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
