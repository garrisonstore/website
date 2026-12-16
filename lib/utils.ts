import type { Product } from '@/types'

// Format PKR currency
export function formatPrice(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-PK')}`
}

// Delivery fee logic
export function calculateDeliveryFee(subtotal: number): number {
  return 300
}

// Discount percentage
export function getDiscountPercent(price: number, originalPrice: number): number {
  if (!originalPrice || originalPrice <= price) return 0
  return Math.round(((originalPrice - price) / originalPrice) * 100)
}

// Generate order number: ORD-YYYYMMDD-XXXX
export function generateOrderNumber(): string {
  const date = new Date()
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const rand = String(Math.floor(Math.random() * 9000) + 1000)
  return `ORD-${y}${m}${d}-${rand}`
}

// Slug from name
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// Estimated delivery date (3-5 business days)
export function getEstimatedDelivery(): string {
  const date = new Date()
  date.setDate(date.getDate() + 5)
  return date.toLocaleDateString('en-PK', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

// First image or placeholder
export function getProductImage(product: Product, index = 0): string {
  if (product.images && product.images.length > index) {
    return product.images[index]
  }
  return '/placeholder-product.jpg'
}

// Truncate text
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

// Check if product is on sale
export function isOnSale(product: Product): boolean {
  return !!(product.original_price && product.original_price > product.price)
}

// Format date
export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}
