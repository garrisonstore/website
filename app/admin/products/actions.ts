'use server'

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { isAdminEmail } from '@/lib/auth-admin'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

function sanitizeSlug(slug: string): string {
  return slug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export async function createProduct(data: any) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || !isAdminEmail(user.email)) {
    throw new Error('Unauthorized')
  }

  if (data.stock_quantity < 0) {
    throw new Error('Stock quantity cannot be negative')
  }
  if (data.variations?.some((v: any) => v.stock_quantity < 0)) {
    throw new Error('Variation stock quantity cannot be negative')
  }

  const slug = sanitizeSlug(data.slug || data.name)

  const admin = createAdminClient()
  const { data: product, error } = await admin.from('products').insert({
    name: data.name,
    slug: slug,
    description: data.description,
    price: data.price,
    original_price: data.original_price || null,
    category_id: data.category_id || null,
    stock_quantity: data.stock_quantity,
    images: data.images,
    tags: data.tags,
    is_active: data.is_active,
    is_new_arrival: data.is_new_arrival,
    is_best_seller: data.is_best_seller,
    is_featured: data.is_featured,
    is_combo: data.is_combo,
  }).select('id').single()

  if (error) throw new Error(error.message)

  const productId = product?.id
  if (productId && data.variations && data.variations.length > 0) {
    const variationRows = data.variations
      .filter((v: any) => v.name.trim() && v.value.trim())
      .map((v: any, index: number) => ({
        product_id: productId,
        name: v.name.trim(),
        value: v.value.trim(),
        price_adjustment: v.price_adjustment || 0,
        stock_quantity: v.stock_quantity || 0,
        sku: v.sku?.trim() || null,
        is_active: v.is_active,
        sort_order: index,
      }))

    if (variationRows.length > 0) {
      const { error: varError } = await admin.from('product_variations').insert(variationRows)
      if (varError) console.error('Variations save error:', varError.message)
    }
  }

  revalidatePath('/admin/products')
  revalidatePath('/')
  revalidatePath('/shop')
  return { success: true }
}

export async function updateProduct(id: string, data: any) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || !isAdminEmail(user.email)) {
    throw new Error('Unauthorized')
  }

  if (data.stock_quantity < 0) {
    throw new Error('Stock quantity cannot be negative')
  }
  if (data.variations?.some((v: any) => v.stock_quantity < 0)) {
    throw new Error('Variation stock quantity cannot be negative')
  }

  const slug = sanitizeSlug(data.slug || data.name)

  const admin = createAdminClient()
  const { error } = await admin.from('products').update({
    name: data.name,
    slug: slug,
    description: data.description,
    price: data.price,
    original_price: data.original_price || null,
    category_id: data.category_id || null,
    stock_quantity: data.stock_quantity,
    images: data.images,
    tags: data.tags,
    is_active: data.is_active,
    is_new_arrival: data.is_new_arrival,
    is_best_seller: data.is_best_seller,
    is_featured: data.is_featured,
    is_combo: data.is_combo,
  }).eq('id', id)

  if (error) throw new Error(error.message)

  // Update variations
  if (data.variations) {
    await admin.from('product_variations').delete().eq('product_id', id)
    const variationRows = data.variations
      .filter((v: any) => v.name.trim() && v.value.trim())
      .map((v: any, index: number) => ({
        product_id: id,
        name: v.name.trim(),
        value: v.value.trim(),
        price_adjustment: v.price_adjustment || 0,
        stock_quantity: v.stock_quantity || 0,
        sku: v.sku?.trim() || null,
        is_active: v.is_active,
        sort_order: index,
      }))

    if (variationRows.length > 0) {
      const { error: varError } = await admin.from('product_variations').insert(variationRows)
      if (varError) console.error('Variations save error:', varError.message)
    }
  }

  revalidatePath('/admin/products')
  revalidatePath(`/products/${data.slug}`)
  revalidatePath('/')
  revalidatePath('/shop')
  return { success: true }
}
