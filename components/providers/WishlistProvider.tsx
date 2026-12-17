'use client'

import { createContext, useContext, useEffect, useState, useCallback } from 'react'

const WISHLIST_STORAGE_KEY = 'garrison-wishlist'

interface WishlistContextType {
  wishlistedIds: Set<string>
  wishlistCount: number
  loading: boolean
  toggleWishlist: (productId: string) => Promise<void>
  isWishlisted: (productId: string) => boolean
}

const WishlistContext = createContext<WishlistContextType>({
  wishlistedIds: new Set(),
  wishlistCount: 0,
  loading: true,
  toggleWishlist: async () => {},
  isWishlisted: () => false,
})

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [wishlistedIds, setWishlistedIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) {
          setWishlistedIds(new Set(parsed))
        }
      }
    } catch (err) {
      console.error('[WishlistProvider] localStorage read error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const toggleWishlist = useCallback(
    async (productId: string) => {
      setWishlistedIds((prev) => {
        const next = new Set(prev)
        if (next.has(productId)) next.delete(productId)
        else next.add(productId)

        try {
          localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(Array.from(next)))
        } catch (err) {
          console.error('[WishlistProvider] localStorage write error:', err)
        }
        return next
      })
    },
    []
  )

  const isWishlisted = useCallback(
    (productId: string) => wishlistedIds.has(productId),
    [wishlistedIds]
  )

  return (
    <WishlistContext.Provider
      value={{
        wishlistedIds,
        wishlistCount: wishlistedIds.size,
        loading,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  return useContext(WishlistContext)
}
