import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/src/lib/site';

/** Only the home (login) page is public; every other screen needs an account. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL, changeFrequency: 'monthly', priority: 1 }];
}
