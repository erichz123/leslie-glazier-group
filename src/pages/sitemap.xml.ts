import posts from '../data/posts.json'; import properties from '../data/properties.json'; import hoods from '../data/neighborhoods.json'; import cats from '../data/categories.json'; import { site } from '../lib/site';
export const GET = () => {
  const used = new Set(posts.flatMap((p) => p.categories as number[]));
  const urls = ['/', ...site.nav.map(([, h]) => h), '/contact/', ...[...hoods, ...properties, ...posts].map((x) => `/${x.slug}/`), ...cats.filter((c) => used.has(c.id)).map((c) => `/category/${c.slug}/`)];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${site.url}${u}</loc></url>`).join('')}</urlset>`, { headers: { 'content-type': 'application/xml' } });
};
