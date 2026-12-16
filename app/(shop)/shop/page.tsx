import { createStaticClient } from '@/lib/supabase/server'
import { ShopClientContent } from './ShopClientContent'

export const revalidate = 1800

export default async function ShopPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined }
}) {
  const supabase = createStaticClient()

  // Base query
  let query = supabase
    .from('products')
    .select('*, categories(name), product_variations(id, stock_quantity)', { count: 'exact' })
    .eq('is_active', true)

  // Parse filters from URL
  const categoriesParam = searchParams.category
  const minPrice = Number(searchParams.min_price) || 0
  const maxPrice = Number(searchParams.max_price) || 50000
  const sort = typeof searchParams.sort === 'string' ? searchParams.sort : 'newest'
  const filter = typeof searchParams.filter === 'string' ? searchParams.filter : null
  const page = Number(searchParams.page) || 1
  const limit = 12
  const from = (page - 1) * limit
  const to = from + limit - 1

  // Apply Category filter
  if (categoriesParam) {
    const cats = Array.isArray(categoriesParam) ? categoriesParam : categoriesParam.split(',')
    query = query.in('category_id', cats)
  }

  // Apply Special Filters (new, bestseller, featured, combo)
  if (filter === 'new') query = query.eq('is_new_arrival', true)
  if (filter === 'bestseller' || filter === 'best') query = query.eq('is_best_seller', true)
  if (filter === 'combo') query = query.eq('is_combo', true)
  if (filter === 'featured') query = query.eq('is_featured', true)

  // Apply Price filter
  query = query.gte('price', minPrice).lte('price', maxPrice)

  // Apply Sort
  if (sort === 'price_asc') {
    query = query.order('price', { ascending: true })
  } else if (sort === 'price_desc') {
    query = query.order('price', { ascending: false })
  } else if (sort === 'best_sellers') {
    // FIX: Users expect 'Best Sellers' sort to actually filter to best sellers.
    query = query.eq('is_best_seller', true).order('created_at', { ascending: false })
  } else {
    // 'newest' default - added secondary ID sort just in case timestamps match
    query = query.order('created_at', { ascending: false }).order('id', { ascending: false })
  }

  // Apply Pagination
  query = query.range(from, to)

  const [ { data: products, count }, { data: categories } ] = await Promise.all([
    query,
    supabase.from('categories').select('id, name, slug')
  ])

  return (
    <ShopClientContent
      initialProducts={products || []}
      totalCount={count || 0}
      categories={categories || []}
      currentPage={page}
      limit={limit}
    />
  )
}