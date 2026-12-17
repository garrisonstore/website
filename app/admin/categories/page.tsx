import { createClient } from '@/lib/supabase/server'
import { isAdminEmail } from '@/lib/auth-admin'
import { redirect } from 'next/navigation'
import { CategoriesManager } from './CategoriesManager'

export default async function AdminCategoriesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || !isAdminEmail(user.email)) {
    redirect('/')
  }

  const { data: categories } = await supabase
    .from('categories')
    .select('id, name, slug, description, image_url, sort_order, created_at')
    .order('sort_order', { ascending: true })

  return <CategoriesManager categories={categories || []} />
}
