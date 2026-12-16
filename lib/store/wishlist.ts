'use client'

import { create } from 'zustand'

interface WishlistStore {
  items: string[] // Array of product IDs
  setItems: (productIds: string[]) => void
  addItem: (productId: string) => void
  removeItem: (productId: string) => void
  toggleItem: (productId: string) => void
  hasItem: (productId: string) => boolean
  clearWishlist: () => void
}

export const useWishlistStore = create<WishlistStore>((set, get) => ({
  items: [],

  setItems: (productIds) => {
    set({ items: productIds })
  },

  addItem: (productId) => {
    if (!get().hasItem(productId)) {
      set((state) => ({ items: [...state.items, productId] }))
    }
  },

  removeItem: (productId) => {
    set((state) => ({
      items: state.items.filter((id) => id !== productId),
    }))
  },

  toggleItem: (productId) => {
    if (get().hasItem(productId)) {
      get().removeItem(productId)
    } else {
      get().addItem(productId)
    }
  },

  hasItem: (productId) => get().items.includes(productId),

  clearWishlist: () => set({ items: [] }),
}))
