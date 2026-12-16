import type { Metadata } from 'next'
import { Suspense } from 'react'

export const revalidate = 3600
import HeroBanner from '@/components/home/HeroBanner'
import CategoryGrid from '@/components/home/CategoryGrid'
import NewArrivals from '@/components/home/NewArrivals'
import ComboDeals from '@/components/home/ComboDeals'
import BestSellers from '@/components/home/BestSellers'
import WhyChooseUs from '@/components/home/WhyChooseUs'
import InstagramFeed from '@/components/home/InstagramFeed'

export const metadata: Metadata = {
  title: 'Garrison Store — Premium Home Decor Pakistan',
  description:
    'Shop premium home décor online in Pakistan. Plants, planters, clocks, lamps, wall art, mirrors and more — with Cash on Delivery nationwide.',
}

// Skeletons for Suspense boundaries
function ProductSectionSkeleton() {
  return (
    <div className="py-12 container-custom">
      <div className="h-8 w-48 bg-gray-200 rounded animate-pulse mb-6" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="aspect-square bg-gray-200 rounded-xl animate-pulse" />
        ))}
      </div>
    </div>
  )
}

function CategorySkeleton() {
  return (
    <div className="py-12 container-custom">
      <div className="h-8 w-48 bg-gray-200 rounded animate-pulse mb-6 mx-auto" />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="aspect-square bg-gray-200 rounded-xl animate-pulse" />
        ))}
      </div>
    </div>
  )
}

export default function HomePage() {
  return (
    <>
      <HeroBanner />
      
      <Suspense fallback={<CategorySkeleton />}>
        <CategoryGrid />
      </Suspense>
      
      <Suspense fallback={<ProductSectionSkeleton />}>
        <NewArrivals />
      </Suspense>
      
      <Suspense fallback={<ProductSectionSkeleton />}>
        <ComboDeals />
      </Suspense>
      
      <Suspense fallback={<ProductSectionSkeleton />}>
        <BestSellers />
      </Suspense>
      
      <WhyChooseUs />
      <InstagramFeed />
    </>
  )
}
