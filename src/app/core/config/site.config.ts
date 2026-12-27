/** Adresse publique du site : base des URL canoniques, du partage et du sitemap. */
export const SITE_URL = 'https://lunea-market.com';
export const SITE_NAME = 'LUNÉA';
export const DEFAULT_SHARE_IMAGE = '/assets/design/og_lunea.jpg';

/** Transforme un chemin du site en URL complète ; une URL déjà complète est rendue telle quelle. */
export function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_URL}/${pathOrUrl.replace(/^\//, '')}`;
}
