import { ProductGrid } from '@/components/products/ProductGrid'
import Link from 'next/link'
import type { Metadata } from 'next'
import { createClient, createStaticClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'

// change export const dynamicParams = true
export const dynamic = 'force-dynamic'
export const dynamicParams = true
export const revalidate = 0
//export const revalidate = 3600

export async function generateStaticParams() {
  const supabase = createStaticClient()
  const { data: categories } = await supabase
    .from('categories')
    .select('slug')

  return (categories ?? []).map((c: any) => ({ category: c.slug }))
}

interface Props {
  params: Promise<{ category: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params
  
  if (category === 'decor') {
    return {
      title: 'All Decor | Garrison Store',
      description: 'Explore our premium collection of home decor including clocks, lamps, mirrors, and wall art.',
    }
  }

  const supabase = createStaticClient()
  const { data: cat } = await supabase
    .from('categories')
    .select('name, description')
    .eq('slug', category)
    .single()

  return {
    title: cat ? `${cat.name} | Garrison Store` : 'Shop | Garrison Store',
    description: cat?.description || undefined,
  }
}

export default async function CategoryPage({ params }: Props) {
  const { category: categorySlug } = await params
  const supabase = createStaticClient()

  // First get the category by slug
  let category: any = null;
  let subCatIds: string[] = [];

  if (categorySlug === 'decor') {
    category = {
      id: 'decor-meta',
      name: 'All Decor',
      slug: 'decor',
      description: 'Explore our premium collection of home decor including clocks, lamps, mirrors, and wall art.',
      image_url: null
    };
    // Fetch the IDs of all sub-categories that belong to Decor
    const { data: subCats } = await supabase
      .from('categories')
      .select('id')
      .in('slug', [
        'clocks', 'clock', 
        'lamps', 'lamp', 
        'mirrors', 'mirror', 
        'wall-art', 'wallart', 'wall art',
        'vases', 'vase', 
        'frames', 'frame'
      ]); // Included plural/singular and hyphenated/unhyphenated variations
    
    if (subCats) {
      subCatIds = subCats.map(c => c.id);
    }
  } else {
    // Generate singular/plural variants to match DB regardless of Navbar URL
    const isPlural = categorySlug.endsWith('s');
    const slugVariants = [
      categorySlug,
      isPlural ? categorySlug.slice(0, -1) : categorySlug + 's',
      categorySlug.replace('-', ''),
      categorySlug.replace('-', ' ')
    ];

    const { data: catData, error: catError } = await supabase
      .from('categories')
      .select('id, name, slug, description, image_url')
      .in('slug', slugVariants)
      .limit(1)
      .single()

    if (catError || !catData) {
      const formattedName = categorySlug
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')
      category = {
        id: '00000000-0000-0000-0000-000000000000',
        name: formattedName,
        slug: categorySlug,
        description: null,
        image_url: null,
      }
    } else {
      category = catData
    }
  }

  // Then get products by category ID
  let query = supabase
    .from('products')
    .select('id, name, slug, price, original_price, images, is_new_arrival, stock_quantity, is_active, is_combo, is_featured, is_best_seller, product_variations(id, stock_quantity)')
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  if (categorySlug === 'decor' && subCatIds.length > 0) {
    query = query.in('category_id', subCatIds)
  } else if (categorySlug !== 'decor') {
    query = query.eq('category_id', category.id)
  } else {
    // Edge case: decor selected but no subcategories found in DB
    query = query.eq('category_id', '00000000-0000-0000-0000-000000000000') 
  }

  const { data: products, error: prodError } = await query
  /*console.log('CATEGORY SLUG:', categorySlug)
console.log('CATEGORY:', category)
console.log('PRODUCTS:', products)
console.log('PRODUCT ERROR:', prodError)*/

  if (prodError) {
    console.error('Products fetch error:', prodError.message)
  }

  return (
    <div className="py-10 min-h-screen" id={`category-${categorySlug}-page`}>
      <div className="container-custom">
        {/* Breadcrumb */}
        <nav className="text-sm text-text-muted mb-6" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-brand-green transition-colors">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/shop" className="hover:text-brand-green transition-colors">Shop</Link>
          <span className="mx-2">/</span>
          <span className="text-text-primary font-medium">{category.name}</span>
        </nav>

        {/* Category banner */}
        {category.image_url && (
          <div className="relative h-48 md:h-64 w-full overflow-hidden mb-8 rounded-2xl">
            {category.image_url.match(/\.(mp4|webm|ogg|mov)$/i) ? (
              <video src={category.image_url} className="object-cover w-full h-full" autoPlay loop muted playsInline />
            ) : (
              <Image src={category.image_url} alt={category.name} fill className="object-cover" />
            )}
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <h1 className="text-3xl md:text-5xl font-display font-bold text-white">
                {category.name}
              </h1>
            </div>
          </div>
        )}

        {/* Header (if no banner) */}
        {!category.image_url && (
          <div className="mb-10">
            <h1 className="text-3xl md:text-4xl font-heading font-bold text-text-primary mb-3">
              {category.name}
            </h1>
            {category.description && (
              <p className="text-text-secondary max-w-2xl">{category.description}</p>
            )}
            <p className="text-sm text-text-muted mt-2">
              {products?.length || 0} product{(products?.length || 0) !== 1 ? 's' : ''}
            </p>
          </div>
        )}

        {/* Empty state */}
        {!products || products.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg mb-6">No products in this category yet.</p>
            <Link href="/shop" className="btn-primary inline-block">
              Browse all products
            </Link>
          </div>
        ) : (
          <ProductGrid products={products as any} />
        )}
      </div>
    </div>
  )
}
