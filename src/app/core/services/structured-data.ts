import { SITE_NAME, SITE_URL, absoluteUrl } from '../config/site.config';
import { BlogPost } from './blog.service';
import { Product } from './products.service';

const CONTEXT = 'https://schema.org';

export function breadcrumbLd(items: { name: string; path: string }[]): object {
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function productLd(product: Product): object {
  const path = `/products/${product.slug}`;
  const offers = offersLd(product, absoluteUrl(path));
  return {
    '@context': CONTEXT,
    '@type': 'Product',
    name: product.name,
    description: product.description,
    url: absoluteUrl(path),
    ...(product.images.length && { image: product.images.map((img) => absoluteUrl(img.url)) }),
    ...(offers && { offers }),
    // Seulement de vrais avis clients : une note sans avis serait trompeuse.
    ...(product.reviewsCount > 0 && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.averageRating,
        reviewCount: product.reviewsCount,
      },
    }),
  };
}

function offersLd(product: Product, url: string): object | null {
  const variants = product.variants ?? [];
  const prices = (variants.length ? variants.map((v) => v.price) : [product.price]).filter(
    (p): p is number => typeof p === 'number' && p > 0,
  );
  if (!prices.length) return null;

  const inStock = variants.length ? variants.some((v) => v.stock > 0) : (product.stock ?? 0) > 0;
  const common = {
    priceCurrency: 'XAF',
    availability: `${CONTEXT}/${inStock ? 'InStock' : 'OutOfStock'}`,
    url,
  };
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  return low === high
    ? { '@type': 'Offer', price: low, ...common }
    : { '@type': 'AggregateOffer', lowPrice: low, highPrice: high, offerCount: prices.length, ...common };
}

export function articleLd(post: BlogPost): object {
  return {
    '@context': CONTEXT,
    '@type': 'BlogPosting',
    headline: post.title,
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
    datePublished: post.createdAt,
    ...(post.mainImage && { image: absoluteUrl(post.mainImage) }),
    author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
  };
}
