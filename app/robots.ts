export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://garrisonstore.pk'
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/dashboard/', '/checkout/', '/api/'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
