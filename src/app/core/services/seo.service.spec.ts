import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { SSR_RESPONSE, SsrResponse } from '../ssr/ssr-response';
import { Product } from './products.service';
import { SeoService, toDescription } from './seo.service';
import { productLd } from './structured-data';

@Component({ standalone: true, template: '' })
class EmptyComponent {}

const attr = (selector: string, name: string) => document.head.querySelector(selector)?.getAttribute(name) ?? null;

describe('SeoService', () => {
  let seo: SeoService;
  let response: SsrResponse;

  beforeEach(() => {
    response = { statusCode: 200 };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'about', component: EmptyComponent, data: { seo: { title: 'À propos', description: 'Notre histoire' } } },
        ]),
        { provide: SSR_RESPONSE, useValue: response },
      ],
    });
    seo = TestBed.inject(SeoService);
  });

  it('applique le SEO de la route, sans paramètres dans l\'URL canonique', async () => {
    seo.watchRoutes();
    await TestBed.inject(Router).navigateByUrl('/about?ref=ABC');
    expect(document.title).toBe('À propos | LUNÉA');
    expect(attr('link[rel="canonical"]', 'href')).toBe('https://lunea-market.com/about');
    expect(attr('meta[property="og:url"]', 'content')).toBe('https://lunea-market.com/about');
  });

  it('écarte une page introuvable des moteurs, puis rétablit la page suivante', () => {
    seo.setNotFound('Produit introuvable', '/products/x');
    expect(response.statusCode).toBe(404);
    expect(attr('meta[name="robots"]', 'content')).toContain('noindex');
    expect(attr('link[rel="canonical"]', 'href')).toBeNull();

    seo.setPage({ title: 'Miroir', description: 'Un miroir', path: '/products/miroir' });
    expect(attr('meta[name="robots"]', 'content')).not.toContain('noindex');
    expect(attr('link[rel="canonical"]', 'href')).toBe('https://lunea-market.com/products/miroir');
  });

  it('ne laisse pas un texte fermer la balise des données structurées', () => {
    seo.setPage({ title: 't', description: 'd', path: '/', jsonLd: [{ name: '</script><b>' }] });
    const text = document.getElementById('page-json-ld')!.textContent!;
    expect(text).not.toContain('</script>');
    expect(JSON.parse(text)[0].name).toBe('</script><b>');
  });

  it('réduit une description HTML à 160 caractères de texte', () => {
    expect(toDescription('<p>Bonjour&nbsp;<b>Douala</b></p>')).toBe('Bonjour Douala');
    const long = toDescription('décoration '.repeat(40));
    expect(long.length).toBeLessThanOrEqual(160);
    expect(long.endsWith('décoration…')).toBeTrue();
  });
});

describe('productLd', () => {
  const product = {
    name: 'Miroir', slug: 'miroir', description: 'Rond', images: [], variants: [],
    price: 25000, stock: 3, reviewsCount: 37, averageRating: 4.5,
  } as unknown as Product;

  it('donne le prix en francs CFA et ne publie pas de note', () => {
    const ld = productLd(product) as any;
    expect(ld.offers).toEqual(jasmine.objectContaining({
      '@type': 'Offer', price: 25000, priceCurrency: 'XAF', availability: 'https://schema.org/InStock',
    }));
    expect(ld.aggregateRating).toBeUndefined();
  });

  it('donne une fourchette quand les variantes ont des prix différents', () => {
    const variants = [{ sku: 'a', attributes: {}, price: 100, stock: 0 }, { sku: 'b', attributes: {}, price: 300, stock: 0 }];
    const ld = productLd({ ...product, variants }) as any;
    expect(ld.offers).toEqual(jasmine.objectContaining({
      '@type': 'AggregateOffer', lowPrice: 100, highPrice: 300, availability: 'https://schema.org/OutOfStock',
    }));
  });
});
