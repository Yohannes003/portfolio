import type { MetadataRoute } from 'next';
import { FEATURED_PROJECTS, PROFILE } from '@/data/portfolio';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: PROFILE.siteUrl,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
    ...FEATURED_PROJECTS.map(({ id }) => ({
      url: `${PROFILE.siteUrl}/projects/${id}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];
}
