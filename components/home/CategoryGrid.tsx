import Image from 'next/image'
import Link from 'next/link'
import { createStaticClient } from '@/lib/supabase/server'

export default async function CategoryGrid() {
  const supabase = createStaticClient()
  const { data: categories } = await supabase
    .from('categories')
    .select('id, name, slug, image_url')
    .order('sort_order', { ascending: true })

  return (
    <section id="category-grid" className="py-20 bg-bg-primary">
      <div className="container-custom">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="section-title section-title-center inline-block">
            Shop by Category
          </h2>
          <p className="text-text-secondary mt-6 max-w-md mx-auto">
            Explore our curated collections and find the perfect pieces for every room
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {categories?.map((category) => (
            <Link
              key={category.id}
              href={`/shop/${category.slug}`}
              id={`category-card-${category.slug}`}
              className="category-card aspect-square group"
            >
              {category.image_url && (
                category.image_url.match(/\.(mp4|webm|ogg|mov)$/i) ? (
                  <video
                    src={category.image_url}
                    className="object-cover w-full h-full absolute inset-0 transition-transform duration-500 group-hover:scale-110"
                    muted playsInline loop autoPlay
                  />
                ) : (
                  <Image
                    src={category.image_url}
                    alt={category.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  />
                )
              )}
              <div className="category-card-overlay">
                <div>
                  <h3 className="text-white font-heading font-semibold text-lg leading-tight">
                    {category.name}
                  </h3>
                  <p className="text-white/70 text-xs mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    Explore →
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
