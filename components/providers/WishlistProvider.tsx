'use client'

import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/providers/AuthProvider'
import { forceToggleWishlist } from '@/app/(shop)/wishlist/actions'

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
  const router = useRouter()
  const { user } = useAuth()

  const fetchWishlist = useCallback(async (uid: string) => {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('wishlists')
      .select('product_id')
      .eq('user_id', uid)
      .neq('product_id', `cache_bust_${Date.now()}`)

    if (error) {
      console.error('[WishlistProvider] fetch error:', error)
      return
    }

    setWishlistedIds(new Set((data ?? []).map((r) => r.product_id as string)))
  }, [])

  const userId = user?.id

  // React to auth via AuthProvider only — no second onAuthStateChange listener
  useEffect(() => {
    if (!userId) {
      setWishlistedIds(new Set())
      setLoading(false)
      return
    }

    setLoading(true)
    let isMounted = true

    fetchWishlist(userId).finally(() => {
      if (isMounted) setLoading(false)
    })

    // Absolute failsafe: if network hangs, forcefully stop loading after 3 seconds
    const failsafe = setTimeout(() => {
      if (isMounted) setLoading(false)
    }, 3000)

    return () => {
      isMounted = false
      clearTimeout(failsafe)
    }
  }, [userId, fetchWishlist])

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!user) {
        const path = window.location.pathname + window.location.search
        router.push(`/login?returnTo=${encodeURIComponent(path)}`)
        return
      }

      try {
        const alreadyWishlisted = wishlistedIds.has(productId)
        
        // Optimistic UI Update
        setWishlistedIds((prev) => {
          const next = new Set(prev)
          if (alreadyWishlisted) next.delete(productId)
          else next.add(productId)
          return next
        })

        // Force Server Action Bypass
        await forceToggleWishlist(productId)
        
        // Force a full refetch from the database to guarantee sync
        await fetchWishlist(user.id)
      } catch (err: any) {
        console.error("Toggle Wishlist Crash:", err)
        alert("Crash: " + err.message)
        // Rollback on fail
        setWishlistedIds((prev) => {
          const next = new Set(prev)
          if (wishlistedIds.has(productId)) next.add(productId)
          else next.delete(productId)
          return next
        })
      }
    },
    [user, wishlistedIds, router, fetchWishlist]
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

export const useWishlist = () => useContext(WishlistContext)
