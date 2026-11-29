import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'
export const dynamic = 'force-static'
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/mercadinhos/`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/supermercados/`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/contato/`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/termos/`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${SITE_URL}/privacidade/`, changeFrequency: 'yearly', priority: 0.2 },
  ]
}
