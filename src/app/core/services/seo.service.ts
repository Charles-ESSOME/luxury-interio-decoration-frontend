import { DOCUMENT } from '@angular/common';
import { Inject, Injectable, Optional } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { DEFAULT_SHARE_IMAGE, SITE_NAME, absoluteUrl } from '../config/site.config';
import { SSR_RESPONSE, SsrResponse } from '../ssr/ssr-response';

export interface PageSeo {
  title: string;
  description: string;
  /** Chemin canonique, sans filtre ni code de parrainage. */
  path: string;
  image?: string;
  type?: 'website' | 'article' | 'product';
  /** Page à ne pas proposer dans Google (panier, compte, erreur...). */
  noindex?: boolean;
  /** Données structurées schema.org propres à la page. */
  jsonLd?: object[];
}

/** SEO d'une page fixe, déclaré dans `data.seo` de sa route. */
export type RouteSeo = Pick<PageSeo, 'title' | 'description' | 'noindex'>;

const DESCRIPTION_MAX = 160;
const JSON_LD_ID = 'page-json-ld';

@Injectable({ providedIn: 'root' })
export class SeoService {
  constructor(
    private title: Title,
    private meta: Meta,
    private router: Router,
    @Inject(DOCUMENT) private document: Document,
    @Optional() @Inject(SSR_RESPONSE) private response: SsrResponse | null,
  ) {}

  /** Applique `data.seo` à chaque navigation. Les pages dynamiques appellent `setPage` elles-mêmes. */
  watchRoutes() {
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((event) => {
        let route: ActivatedRouteSnapshot = this.router.routerState.snapshot.root;
        while (route.firstChild) route = route.firstChild;
        const seo = route.data['seo'] as RouteSeo | undefined;
        if (seo) this.setPage({ ...seo, path: event.urlAfterRedirects.split(/[?#]/)[0] });
      });
  }

  setPage(page: PageSeo) {
    const title = page.title.includes(SITE_NAME) ? page.title : `${page.title} | ${SITE_NAME}`;
    const description = toDescription(page.description);
    const url = absoluteUrl(page.path);
    const image = absoluteUrl(page.image || DEFAULT_SHARE_IMAGE);

    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({
      name: 'robots',
      content: page.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large',
    });

    this.meta.updateTag({ property: 'og:type', content: page.type || 'website' });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:image', content: image });
    this.meta.updateTag({ name: 'twitter:title', content: title });
    this.meta.updateTag({ name: 'twitter:description', content: description });
    this.meta.updateTag({ name: 'twitter:image', content: image });

    this.setCanonical(page.noindex ? null : url);
    this.setJsonLd(page.jsonLd);
  }

  /** Page introuvable : statut 404 et exclusion des résultats de recherche. */
  setNotFound(title: string, path: string) {
    this.setStatus(404);
    this.setPage({ title, description: `${title}. Retrouvez le catalogue ${SITE_NAME}.`, path, noindex: true });
  }

  /** L'API ne répond pas : statut 503, pour que Google repasse au lieu de retirer la page. */
  setUnavailable() {
    this.setStatus(503);
  }

  private setStatus(code: number) {
    if (this.response) this.response.statusCode = code;
  }

  private setCanonical(url: string | null) {
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!url) {
      link?.remove();
      return;
    }
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private setJsonLd(items?: object[]) {
    this.document.getElementById(JSON_LD_ID)?.remove();
    if (!items?.length) return;
    const script = this.document.createElement('script');
    script.id = JSON_LD_ID;
    script.setAttribute('type', 'application/ld+json');
    // « < » est échappé : un nom de produit ne doit pas pouvoir fermer la balise script.
    script.textContent = JSON.stringify(items).replace(/</g, '\\u003c');
    this.document.head.appendChild(script);
  }
}

/** Texte brut (sans HTML), coupé au dernier mot avant 160 caractères. */
export function toDescription(text: string): string {
  const plain = text
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (plain.length <= DESCRIPTION_MAX) return plain;
  const cut = plain.slice(0, DESCRIPTION_MAX - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : cut.length)}…`;
}
