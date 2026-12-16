import { createClient } from '@/lib/supabase/server'
import { isAdminEmail } from '@/lib/auth-admin'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { ProductForm } from '../../ProductForm'

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || !isAdminEmail(user.email)) {
    redirect('/')
  }

  // Fetch product and categories in parallel
  const [ { data: product }, { data: categories } ] = await Promise.all([
    supabase.from('products').select('*, product_variations(*)').eq('id', params.id).single(),
    supabase.from('categories').select('id, name').order('name')
  ])

  if (!product) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/products" className="p-2 text-text-secondary hover:text-brand-green bg-white rounded-lg shadow-sm border border-gray-200 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-heading font-bold text-text-primary">Edit Product</h1>
          <p className="text-sm text-text-secondary mt-1">Update information for {product.name}.</p>
        </div>
      </div>

      <ProductForm categories={categories || []} initialData={product} />
    </div>
  )
}
