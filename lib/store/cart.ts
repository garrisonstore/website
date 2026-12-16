'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createClient } from '@/lib/supabase/client'
import type { CartItem, Product } from '@/types'

interface CartStore {
  items: CartItem[]
  isOpen: boolean
  isLoading: boolean
  addItem: (product: Product, quantity?: number) => Promise<void>
  removeItem: (cartItemId: string) => Promise<void>
  updateQuantity: (cartItemId: string, quantity: number) => Promise<void>
  clearCart: () => Promise<void>
  openCart: () => void
  closeCart: () => void
  toggleCart: () => void
  syncWithServer: () => Promise<void>
  mergeGuestCart: () => Promise<void>
  total: () => number
  itemCount: () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      isLoading: false,

      addItem: async (product, quantity = 1) => {
        const cartItemId = product.variationId ? `${product.id}-${product.variationId}` : product.id;
        const maxStock = product.stock_quantity;

        // Optimistic update immediately
        set((state) => {
          const existing = state.items.find(
            (i) => i.cartItemId === cartItemId
          )
          if (existing) {
            const newQuantity = Math.min(existing.quantity + quantity, maxStock);
            return {
              items: state.items.map((i) =>
                i.cartItemId === cartItemId
                  ? { ...i, quantity: newQuantity }
                  : i
              ),
            }
          }
          return { items: [...state.items, { cartItemId, product, quantity: Math.min(quantity, maxStock) }] }
        })

        // Sync to Supabase if logged in
        try {
          const supabase = createClient()
          const { data: { session } } = await supabase.auth.getSession()
          const user = session?.user

          if (user) {
            const existing = get().items.find(i => i.cartItemId === cartItemId)
            const newQuantity = existing?.quantity || quantity

            await supabase
              .from('carts')
              .upsert({
                user_id: user.id,
                product_id: product.id,
                variation_id: product.variationId || null,
                quantity: newQuantity
              }, { onConflict: 'user_id,product_id,variation_id' })
          }
        } catch (err) {}
      },

      removeItem: async (cartItemId) => {
        const itemToRemove = get().items.find(i => i.cartItemId === cartItemId);

        // Optimistic update immediately
        set((state) => ({
          items: state.items.filter((i) => i.cartItemId !== cartItemId),
        }))

        if (!itemToRemove) return;

        // Sync to Supabase if logged in
        try {
          const supabase = createClient()
          const { data: { session } } = await supabase.auth.getSession()
          const user = session?.user

          if (user) {
            let query = supabase
              .from('carts')
              .delete()
              .eq('user_id', user.id)
              .eq('product_id', itemToRemove.product.id)
            
            if (itemToRemove.product.variationId) {
              query = query.eq('variation_id', itemToRemove.product.variationId)
            } else {
              query = query.is('variation_id', null)
            }
            
            await query
          }
        } catch (err) {}
      },

      updateQuantity: async (cartItemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(cartItemId)
          return
        }

        const itemToUpdate = get().items.find(i => i.cartItemId === cartItemId);
        if (!itemToUpdate) return;
        
        const newQuantity = Math.min(quantity, itemToUpdate.product.stock_quantity);

        // Optimistic update immediately
        set((state) => ({
          items: state.items.map((i) =>
            i.cartItemId === cartItemId ? { ...i, quantity: newQuantity } : i
          ),
        }))

        // Sync to Supabase if logged in
        try {
          const supabase = createClient()
          const { data: { session } } = await supabase.auth.getSession()
          const user = session?.user

          if (user) {
            let query = supabase
              .from('carts')
              .update({ quantity: newQuantity })
              .eq('user_id', user.id)
              .eq('product_id', itemToUpdate.product.id)

            if (itemToUpdate.product.variationId) {
              query = query.eq('variation_id', itemToUpdate.product.variationId)
            } else {
              query = query.is('variation_id', null)
            }

            await query
          }
        } catch (err) {}
      },

      clearCart: async () => {
        // Optimistic update immediately
        set({ items: [] })

        try {
          const supabase = createClient()
          const { data: { session } } = await supabase.auth.getSession()
          const user = session?.user

          if (user) {
            await supabase
              .from('carts')
              .delete()
              .eq('user_id', user.id)
          }
        } catch (err) {}
      },

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      // Fetch cart from Supabase and replace local cart
      syncWithServer: async () => {
        const supabase = createClient()
        const { data: { session } } = await supabase.auth.getSession()
        const user = session?.user

        if (!user) return

        set({ isLoading: true })

        const { data: cartItems, error } = await supabase
          .from('carts')
          .select(`
            quantity,
            variation_id,
            products (
              id,
              name,
              slug,
              description,
              price,
              original_price,
              category_id,
              images,
              is_featured,
              is_new_arrival,
              is_best_seller,
              is_combo,
              stock_quantity,
              is_active,
              tags,
              weight_grams,
              created_at,
              updated_at
            )
          `)
          .eq('user_id', user.id)

        if (error) {
          console.error('Cart sync error:', error.message)
          set({ isLoading: false })
          return
        }

        const items: CartItem[] = cartItems
          .filter(item => item.products)
          .map(item => {
            const product = item.products as unknown as Product;
            const variationId = (item as any).variation_id || null;
            return {
              cartItemId: variationId ? `${product.id}-${variationId}` : product.id,
              product: { ...product, variationId },
              quantity: item.quantity,
            }
          })

        set({ items, isLoading: false })
      },

      // When user logs in — merge their local guest cart with server cart
      mergeGuestCart: async () => {
        const supabase = createClient()
        const { data: { session } } = await supabase.auth.getSession()
        const user = session?.user

        if (!user) return

        const localItems = get().items
        if (localItems.length === 0) {
          // No local cart — just load from server
          await get().syncWithServer()
          return
        }

        // Upsert all local items to server
        const upsertData = localItems.map(item => ({
          user_id: user.id,
          product_id: item.product.id,
          variation_id: item.product.variationId || null,
          quantity: item.quantity,
        }))

        await supabase
          .from('carts')
          .upsert(upsertData, {
            onConflict: 'user_id,product_id,variation_id',
            ignoreDuplicates: false
          })

        // Now sync server state back to local
        await get().syncWithServer()
      },

      total: () =>
        get().items.reduce(
          (sum, item) => sum + item.product.price * item.quantity,
          0
        ),

      itemCount: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    {
      name: 'Garrison Store-cart',
      version: 1,
      // Only persist items, not UI state
      partialize: (state) => ({ items: state.items }),
      migrate: (persistedState: any, version: number) => {
        if (version === 0) {
          return { items: [] }
        }
        return persistedState
      },
    }
  )
)
