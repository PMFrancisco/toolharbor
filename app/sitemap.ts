import type { MetadataRoute } from 'next';
import { execFileSync } from 'child_process';
import { siteConfig } from '@/lib/seo';
import { tools } from '@/lib/tools-registry';

function getLastModified(path: string): Date {
  try {
    const timestamp = execFileSync('git', ['log', '-1', '--format=%cI', '--', path])
      .toString()
      .trim();
    return timestamp ? new Date(timestamp) : new Date();
  } catch {
    return new Date();
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.url;

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: getLastModified('app/[lng]/page.tsx'),
    },
    {
      url: `${baseUrl}/tools`,
      lastModified: getLastModified('app/[lng]/tools/page.tsx'),
    },
    {
      url: `${baseUrl}/about`,
      lastModified: getLastModified('app/[lng]/about'),
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: getLastModified('app/[lng]/privacy-policy'),
    },
    {
      url: `${baseUrl}/cookie-policy`,
      lastModified: getLastModified('app/[lng]/cookie-policy'),
    },
  ];

  const toolPages: MetadataRoute.Sitemap = tools.map((tool) => ({
    url: `${baseUrl}/tools/${tool.slug}`,
    lastModified: getLastModified(`app/[lng]/tools/${tool.slug}`),
  }));

  return [...staticPages, ...toolPages];
}
