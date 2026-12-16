'use server'

import { createAdminClient, createClient } from '@/lib/supabase/server'

export async function forceToggleWishlist(productId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error("Not logged in")
  }

  const admin = createAdminClient()

  // Check if it exists
  const { data: existing } = await admin
    .from('wishlists')
    .select('product_id')
    .eq('user_id', user.id)
    .eq('product_id', productId)
    .maybeSingle()

  if (existing) {
    // Delete it
    const { error } = await admin
      .from('wishlists')
      .delete()
      .eq('user_id', user.id)
      .eq('product_id', productId)
    
    if (error) throw new Error(error.message)
    return { added: false }
  } else {
    // Insert it
    const { error } = await admin
      .from('wishlists')
      .insert({ user_id: user.id, product_id: productId })
    
    if (error) throw new Error(error.message)
    return { added: true }
  }
}
