'use client'

import { Search } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

export function ProductSearch() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentSearch = searchParams.get('search') || ''
  const currentFilter = searchParams.get('filter') || 'all'
  const [value, setValue] = useState(currentSearch)

  useEffect(() => {
    setValue(currentSearch)
  }, [currentSearch])

  useEffect(() => {
    const handler = setTimeout(() => {
      const params = new URLSearchParams()
      if (value.trim()) {
        params.set('search', value.trim())
      }
      if (currentFilter && currentFilter !== 'all') {
        params.set('filter', currentFilter)
      }
      router.push(`/admin/products?${params.toString()}`)
    }, 400)

    return () => clearTimeout(handler)
  }, [value, currentFilter, router])

  return (
    <div className="relative max-w-sm w-full">
      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
      <input
        id="admin-product-search-input"
        type="text"
        placeholder="Search products by name..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-brand-green focus:border-transparent outline-none bg-white text-text-primary"
      />
    </div>
  )
}
