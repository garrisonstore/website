import { createClient } from '@/lib/supabase/server'
import { MetadataRoute } from 'next'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://garrisonstore.pk'
  const supabase = await createClient()

  const [ { data: products }, { data: categories } ] = await Promise.all([
    supabase.from('products').select('slug, updated_at').eq('is_active', true),
    supabase.from('categories').select('slug')
  ])

  const productUrls: MetadataRoute.Sitemap = (products || []).map((p) => ({
    url: `${baseUrl}/products/${p.slug}`,
    lastModified: new Date(p.updated_at || new Date()),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  const categoryUrls: MetadataRoute.Sitemap = (categories || []).map((c) => ({
    url: `${baseUrl}/shop/${c.slug}`,
    changeFrequency: 'daily' as const,
    priority: 0.9,
  }))

  return [
    { url: baseUrl, priority: 1.0, changeFrequency: 'daily' as const },
    { url: `${baseUrl}/shop`, priority: 0.9, changeFrequency: 'daily' as const },
    { url: `${baseUrl}/login`, priority: 0.3 },
    { url: `${baseUrl}/signup`, priority: 0.3 },
    ...categoryUrls,
    ...productUrls,
  ]
}
