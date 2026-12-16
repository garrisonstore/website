'use server'

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { isAdminEmail } from '@/lib/auth-admin'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

async function checkAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !isAdminEmail(user.email)) {
    throw new Error('Unauthorized')
  }
  return { supabase, admin: createAdminClient() }
}

export async function updateOrderStatus(orderId: string, newStatus: string) {
  const { admin } = await checkAdmin()

  const { error } = await admin
    .from('orders')
    .update({ order_status: newStatus })
    .eq('id', orderId)

  if (error) throw new Error(error.message)
  revalidatePath('/admin')
  revalidatePath('/admin/orders')
  revalidatePath('/orders') // Revalidate user orders page if it exists
}

export async function deleteProduct(productId: string) {
  const { admin } = await checkAdmin()
  const { error } = await admin.from('products').delete().eq('id', productId)
  
  if (error) throw new Error(error.message)
  revalidatePath('/admin/products')
  revalidatePath('/')
  revalidatePath('/shop')
}

export async function deleteCategory(categoryId: string) {
  const { admin } = await checkAdmin()
  const { error } = await admin.from('categories').delete().eq('id', categoryId)
  
  if (error) throw new Error(error.message)
  revalidatePath('/admin/categories')
  revalidatePath('/')
}

export async function signOutAdmin() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
