import { absoluteUrl } from './src/app/core/config/site.config';
import { OCCASIONS } from './src/app/core/config/occasions';

const API_BASE = process.env['API_INTERNAL_URL'] || 'http://backend:3000';
const PAGE_SIZE = 100;
const STATIC_PATHS = ['/', '/products', '/gallery', '/about', '/blog', '/contact'];

interface Entry {
  path: string;
  lastmod?: string;
}

/** Pages fixes, puis catégories, produits et articles actifs lus dans l'API. */
export async function buildSitemap(): Promise<string> {
  const [categories, products, posts] = await Promise.all([
    getJson<{ slug: string; isActive?: boolean }[]>('/categories'),
    getAllProducts(),
    getJson<{ slug: string }[]>('/blog'),
  ]);

  const entries: Entry[] = [
    ...STATIC_PATHS.map((path) => ({ path })),
    ...OCCASIONS.map((o) => ({ path: `/occasions/${o.slug}` })),
    ...categories.filter((c) => c.isActive !== false).map((c) => ({ path: `/categories/${encodeURIComponent(c.slug)}` })),
    ...products.map((p) => ({ path: `/products/${encodeURIComponent(p.slug)}`, lastmod: p.updatedAt })),
    // Pas de lastmod : chaque lecture d'un article change sa date de mise à jour dans l'API.
    ...posts.map((p) => ({ path: `/blog/${encodeURIComponent(p.slug)}` })),
  ];

  const urls = entries.map(
    ({ path, lastmod }) =>
      `  <url><loc>${escapeXml(absoluteUrl(path))}</loc>${lastmod ? `<lastmod>${escapeXml(lastmod)}</lastmod>` : ''}</url>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

async function getAllProducts() {
  const products: { slug: string; updatedAt?: string }[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const res = await getJson<{ data: typeof products; totalPages: number }>(`/products?page=${page}&limit=${PAGE_SIZE}`);
    products.push(...res.data);
    totalPages = res.totalPages;
    page++;
  } while (page <= totalPages);
  return products;
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`${path} : HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
