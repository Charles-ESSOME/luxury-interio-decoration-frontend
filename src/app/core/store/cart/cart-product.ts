import { Product } from '../../services/products.service';

/** Article tel qu'il est rangé dans le panier. */
export interface CartProduct {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  /** Libellé affiché de la variante (« 50 ml », « 39 »). */
  variant?: string;
  /** Référence de la variante, envoyée à l'API pour facturer le bon prix. */
  variantId?: string;
  personalization?: string;
}

type Variant = Product['variants'][number];

export function primaryImage(product: Product): string {
  return (product.images.find((img) => img.isPrimary) ?? product.images[0])?.url ?? 'assets/gifts/accueil.jpg';
}

/** Taille, contenance ou texte à choisir : l'ajout au panier se fait alors depuis la fiche. */
export function needsOptions(product: Product): boolean {
  return product.variants.length > 0 || !!product.isPersonalizable;
}

export function toCartProduct(product: Product, variant?: Variant, personalization?: string): CartProduct {
  return {
    id: product._id,
    slug: product.slug,
    name: product.name,
    price: variant?.price ?? product.price ?? 0,
    image: primaryImage(product),
    variant: variant ? Object.values(variant.attributes ?? {}).filter(Boolean).join(' - ') || undefined : undefined,
    variantId: variant?.sku,
    personalization: personalization?.trim() || undefined,
  };
}
