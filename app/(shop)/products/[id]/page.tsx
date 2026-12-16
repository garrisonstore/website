import { notFound } from 'next/navigation'
import { createClient, createStaticClient } from '@/lib/supabase/server'
import ProductPageClient from './ProductPageClient'
import { cache, Suspense } from 'react'
import { RelatedProducts, RelatedProductsSkeleton } from './RelatedProducts'

export const dynamicParams = true
export const revalidate = 3600

interface Props {
  params: { id: string }
}

export async function generateStaticParams() {
  const supabase = createStaticClient()
  const { data: products } = await supabase
    .from('products')
    .select('slug')
    .eq('is_active', true)

  return (products ?? []).map((p: any) => ({ id: p.slug }))
}

const getProduct = cache(async (slug: string) => {
  const supabase = createStaticClient()
  const { data: product } = await supabase
    .from('products')
    .select(`
      *,
      product_variations (
        id, name, value, price_adjustment, stock_quantity, is_active
      ),
      categories (*)
    `)
    .eq('slug', slug)
    .single()
  return product
})

export async function generateMetadata({ params }: Props) {
  try {
    const product = await getProduct(params.id)

    if (!product) return {}

    return {
      title: `${product.name} | Garrison Store`,
      description: product.description?.slice(0, 160),
      openGraph: {
        title: product.name,
        images: product.images?.[0] ? [product.images[0]] : [],
      },
    }
  } catch (error) {
    console.error('Metadata generation error:', error)
    return {}
  }
}

export default async function ProductPage({ params }: Props) {
  // Fetch product, variations and category in one joined query (cached!)
  const product = await getProduct(params.id)

  if (!product) return notFound()

  const category = product.categories

  // Group variations by type
  const variationGroups = product.product_variations
    ?.filter((v: any) => v.is_active)
    .reduce((groups: any, variation: any) => {
      const group = groups[variation.name] || []
      return { ...groups, [variation.name]: [...group, variation] }
    }, {}) || {}

  return (
    <ProductPageClient
      product={product}
      category={category}
      variationGroups={variationGroups}
    >
      <Suspense fallback={<RelatedProductsSkeleton />}>
        <RelatedProducts categoryId={product.category_id} currentProductId={product.id} />
      </Suspense>
    </ProductPageClient>
  )
}
