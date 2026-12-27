import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="max-w-2xl mx-auto px-4 py-24 text-center">
      <h1 class="text-4xl md:text-5xl font-heading font-bold text-secondary-900 mb-4">Page introuvable</h1>
      <p class="text-secondary-500 mb-8">Cette page n'existe pas ou a été déplacée.</p>
      <div class="flex flex-wrap justify-center gap-4">
        <a routerLink="/products" class="bg-primary-500 text-white font-semibold px-8 py-3 rounded-md hover:bg-primary-600 transition-colors text-sm">Voir le catalogue</a>
        <a routerLink="/" class="border-2 border-primary-500 text-primary-500 font-semibold px-8 py-3 rounded-md hover:bg-primary-50 transition-colors text-sm">Retour à l'accueil</a>
      </div>
    </section>
  `,
})
export class NotFoundComponent implements OnInit {
  constructor(private seo: SeoService, private router: Router) {}

  ngOnInit() {
    this.seo.setNotFound('Page introuvable', this.router.url.split(/[?#]/)[0]);
  }
}
