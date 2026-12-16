'use client'
import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useCartStore } from '@/lib/store/cart'

export function CartSync() {
  const { syncWithServer, mergeGuestCart } = useCartStore()

  useEffect(() => {
    const supabase = createClient()

    // On mount — check if user is already logged in and sync
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) syncWithServer()
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event) => {
        if (event === 'SIGNED_IN') {
          // User just logged in — merge their guest cart with server cart
          await mergeGuestCart()
        }

        if (event === 'SIGNED_OUT') {
          // User logged out — clear the local cart
          // Do not delete from server — their cart stays saved for next login
          useCartStore.setState({ items: [] })
        }
      }
    )

    return () => subscription.unsubscribe()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Re-sync cart with server every 5 minutes to prevent stale state
  useEffect(() => {
    const syncInterval = setInterval(async () => {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        useCartStore.getState().syncWithServer()
      }
    }, 5 * 60 * 1000)

    return () => clearInterval(syncInterval)
  }, [])

  return null // this component renders nothing
}
