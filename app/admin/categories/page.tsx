import { createClient } from '@/lib/supabase/server'
import { isAdminEmail } from '@/lib/auth-admin'
import { redirect } from 'next/navigation'
import { CategoryForm } from './CategoryForm'
import { CategoryTable } from './CategoryTable'

export default async function AdminCategoriesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || !isAdminEmail(user.email)) {
    redirect('/')
  }

  const { data: categories } = await supabase
    .from('categories')
    .select('id, name, slug, image_url, sort_order, created_at')
    .order('sort_order', { ascending: true })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-bold text-text-primary">Categories</h1>
        <p className="text-text-secondary mt-1">Manage your product categories.</p>
      </div>

      <CategoryForm />
      <CategoryTable categories={categories || []} />
    </div>
  )
}
