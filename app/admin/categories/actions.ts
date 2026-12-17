'use server'

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { isAdminEmail } from '@/lib/auth-admin'
import { revalidatePath } from 'next/cache'

export async function createCategory(data: {
  name: string
  slug: string
  description?: string
  image_url?: string | null
  sort_order?: number
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || !isAdminEmail(user.email)) {
    throw new Error('Unauthorized')
  }

  const admin = createAdminClient()
  const { error } = await admin.from('categories').insert({
    name: data.name,
    slug: data.slug,
    description: data.description || null,
    image_url: data.image_url || null,
    sort_order: data.sort_order ?? 0,
  })

  if (error) throw new Error(error.message)

  revalidatePath('/admin/categories')
  revalidatePath('/')
  revalidatePath('/shop')
  return { success: true }
}

export async function updateCategory(
  id: string,
  data: {
    name: string
    slug: string
    description?: string
    image_url?: string | null
    sort_order?: number
  }
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || !isAdminEmail(user.email)) {
    throw new Error('Unauthorized')
  }

  const admin = createAdminClient()
  const { error } = await admin
    .from('categories')
    .update({
      name: data.name,
      slug: data.slug,
      description: data.description || null,
      image_url: data.image_url || null,
      sort_order: data.sort_order ?? 0,
    })
    .eq('id', id)

  if (error) throw new Error(error.message)

  revalidatePath('/admin/categories')
  revalidatePath('/')
  revalidatePath('/shop')
  return { success: true }
}

export async function deleteCategory(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || !isAdminEmail(user.email)) {
    throw new Error('Unauthorized')
  }

  const admin = createAdminClient()
  const { error } = await admin.from('categories').delete().eq('id', id)

  if (error) throw new Error(error.message)

  revalidatePath('/admin/categories')
  revalidatePath('/')
  revalidatePath('/shop')
  return { success: true }
}
