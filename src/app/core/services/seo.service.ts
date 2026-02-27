import { Injectable } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';

@Injectable({ providedIn: 'root' })
export class SeoService {
    private readonly defaultTitle = 'Dread-Locks by CM2 — Produits & Services pour Dreadlocks';
    private readonly defaultDescription = 'Boutique en ligne de produits naturels pour dreadlocks et salon de coiffure spécialisé. Création, entretien, réparation.';

    constructor(private title: Title, private meta: Meta) { }

    updatePageMeta(config: {
        title?: string;
        description?: string;
        image?: string;
        url?: string;
        type?: string;
    }) {
        const pageTitle = config.title
            ? `${config.title} — Dread-Locks by CM2`
            : this.defaultTitle;
        const desc = config.description || this.defaultDescription;

        this.title.setTitle(pageTitle);
        this.meta.updateTag({ name: 'description', content: desc });

        // Open Graph
        this.meta.updateTag({ property: 'og:title', content: pageTitle });
        this.meta.updateTag({ property: 'og:description', content: desc });
        if (config.image) this.meta.updateTag({ property: 'og:image', content: config.image });
        if (config.url) this.meta.updateTag({ property: 'og:url', content: config.url });
        if (config.type) this.meta.updateTag({ property: 'og:type', content: config.type });

        // Twitter
        this.meta.updateTag({ name: 'twitter:title', content: pageTitle });
        this.meta.updateTag({ name: 'twitter:description', content: desc });
        if (config.image) this.meta.updateTag({ name: 'twitter:image', content: config.image });
    }

    resetMeta() {
        this.title.setTitle(this.defaultTitle);
        this.meta.updateTag({ name: 'description', content: this.defaultDescription });
        this.meta.updateTag({ property: 'og:title', content: this.defaultTitle });
        this.meta.updateTag({ property: 'og:description', content: this.defaultDescription });
    }
}
