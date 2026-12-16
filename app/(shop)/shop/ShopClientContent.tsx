'use client'

import { useState, useEffect, useRef, useTransition } from 'react'
import { Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import ProductCard from '@/components/products/ProductCard'
import { SlidersHorizontal, X } from 'lucide-react'

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'best_sellers', label: 'Best Sellers' },
]

interface ShopClientContentProps {
  initialProducts: any[],
  totalCount: number,
  categories: any[],
  currentPage?: number,
  limit?: number
}

function ShopClientContentInner({
  initialProducts,
  totalCount,
  categories,
  currentPage = 1,
  limit = 12
}: ShopClientContentProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const initialCat = searchParams.get('category')
  const initialSort = searchParams.get('sort') || 'newest'
  const initialMin = Number(searchParams.get('min_price')) || 0
  const initialMax = Number(searchParams.get('max_price')) || 50000

  const [selectedCategories, setSelectedCategories] = useState<string[]>(initialCat ? initialCat.split(',') : [])
  const [priceRange, setPriceRange] = useState<[number, number]>([initialMin, initialMax])
  const [sort, setSort] = useState(initialSort)
  const [filterOpen, setFilterOpen] = useState(false)

  const totalPages = Math.ceil(totalCount / limit)
  const isInitialMount = useRef(true)
  const [isPending, startTransition] = useTransition()

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', newPage.toString())
    startTransition(() => {
      router.push(`/shop?${params.toString()}`)
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Apply filters via URL to trigger Server Component re-fetch
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false
      return
    }

    const params = new URLSearchParams(searchParams.toString())
    
    if (selectedCategories.length > 0) {
      params.set('category', selectedCategories.join(','))
    } else {
      params.delete('category')
    }

    if (priceRange[0] > 0 || priceRange[1] < 50000) {
      params.set('min_price', priceRange[0].toString())
      params.set('max_price', priceRange[1].toString())
    } else {
      params.delete('min_price')
      params.delete('max_price')
    }

    if (sort !== 'newest') {
      params.set('sort', sort)
    } else {
      params.delete('sort')
    }

    // Reset to page 1 on filter change
    params.delete('page')

    startTransition(() => {
      router.push(`/shop?${params.toString()}`, { scroll: false })
    })
  }, [selectedCategories, priceRange, sort])

  const toggleCategory = (id: string) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    )
  }

  const clearFilters = () => {
    setSelectedCategories([])
    setPriceRange([0, 50000])
    setSort('newest')
  }

  const FilterPanel = () => (
    <aside className="space-y-8" id="shop-filters">
      <div className="flex items-center justify-between">
        <h2 className="font-heading font-semibold text-lg text-text-primary">Filters</h2>
        {(selectedCategories.length > 0 || sort !== 'newest') && (
          <button
            onClick={clearFilters}
            className="text-xs text-brand-orange hover:underline"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Categories */}
      <div>
        <h3 className="font-semibold text-text-primary mb-3">Category</h3>
        <div className="space-y-2">
          {categories.map((cat) => (
            <label
              key={cat.id}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <input
                type="checkbox"
                className="filter-checkbox"
                checked={selectedCategories.includes(cat.id)}
                onChange={() => toggleCategory(cat.id)}
                id={`filter-cat-${cat.slug}`}
              />
              <span className="text-sm text-text-secondary group-hover:text-text-primary transition-colors">
                {cat.name}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="font-semibold text-text-primary mb-3">
          Price: Rs. {priceRange[0].toLocaleString()} — Rs. {priceRange[1].toLocaleString()}
        </h3>
        <input
          type="range"
          min={0}
          max={50000}
          step={500}
          value={priceRange[1]}
          onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
          className="w-full accent-brand-green"
          id="price-range-slider"
        />
        <div className="flex justify-between text-xs text-text-muted mt-1">
          <span>Rs. 0</span>
          <span>Rs. 50,000</span>
        </div>
      </div>

      {/* Sort */}
      <div>
        <h3 className="font-semibold text-text-primary mb-3">Sort By</h3>
        <div className="space-y-2">
          {SORT_OPTIONS.map((opt) => (
            <label key={opt.value} className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="sort"
                value={opt.value}
                checked={sort === opt.value}
                onChange={() => setSort(opt.value)}
                className="accent-brand-green"
                id={`sort-${opt.value}`}
              />
              <span className="text-sm text-text-secondary">{opt.label}</span>
            </label>
          ))}
        </div>
      </div>
    </aside>
  )

  return (
    <div className="py-10 min-h-screen" id="shop-page">
      <div className="container-custom">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-heading font-bold text-text-primary mb-2">
            All Products
          </h1>
          <p className="text-text-secondary">
            Showing <span className="font-semibold text-text-primary">{initialProducts.length}</span> of {totalCount} products
          </p>
        </div>

        {/* Mobile filter toggle */}
        <button
          onClick={() => setFilterOpen(true)}
          className="lg:hidden flex items-center gap-2 btn-secondary mb-6 text-sm"
          id="mobile-filter-btn"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters & Sort
        </button>

        {/* Mobile Filter Drawer */}
        {filterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setFilterOpen(false)} />
            <div className="absolute right-0 top-0 h-full w-80 bg-white shadow-2xl p-6 overflow-y-auto animate-slide-in-right">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-heading font-bold text-lg">Filters</h2>
                <button onClick={() => setFilterOpen(false)} aria-label="Close filters">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <FilterPanel />
            </div>
          </div>
        )}

        <div className="flex gap-8">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block w-64 shrink-0">
            <div className="sticky top-28 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <FilterPanel />
            </div>
          </div>

          {/* Product Grid */}
          <div className="flex-1">
            {initialProducts.length === 0 ? (
              <div className="text-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <p className="text-text-muted text-lg">No products match your filters.</p>
                <button onClick={clearFilters} className="btn-primary mt-4 inline-block">
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className={`transition-opacity duration-300 relative ${isPending ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                {isPending && (
                  <div className="absolute inset-0 flex items-center justify-center z-10">
                    <div className="w-8 h-8 border-4 border-brand-green border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
                <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                  {initialProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
                
                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-12 flex flex-wrap justify-center items-center gap-2">
                    <button 
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="px-3 py-2 md:px-4 md:py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-text-primary bg-white shadow-sm"
                    >
                      Previous
                    </button>
                    
                    {Array.from({ length: totalPages }).map((_, i) => {
                      const pageNum = i + 1;
                      if (
                        pageNum === 1 ||
                        pageNum === totalPages ||
                        (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                      ) {
                        return (
                          <button
                            key={pageNum}
                            onClick={() => handlePageChange(pageNum)}
                            className={`w-9 h-9 md:w-10 md:h-10 rounded-lg text-sm font-medium transition-colors shadow-sm flex items-center justify-center ${
                              currentPage === pageNum
                                ? 'bg-brand-green text-white border border-brand-green'
                                : 'bg-white border border-gray-200 hover:bg-gray-50 text-text-primary'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      }
                      if (
                        pageNum === currentPage - 2 ||
                        pageNum === currentPage + 2
                      ) {
                        return <span key={pageNum} className="px-1 md:px-2 text-gray-400">...</span>;
                      }
                      return null;
                    })}

                    <button 
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="px-3 py-2 md:px-4 md:py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-text-primary bg-white shadow-sm"
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export function ShopClientContent(props: ShopClientContentProps) {
  return (
    <Suspense fallback={<div className="py-12 text-center text-text-muted">Loading shop...</div>}>
      <ShopClientContentInner {...props} />
    </Suspense>
  )
}
