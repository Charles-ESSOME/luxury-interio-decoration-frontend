import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- Hero Banner -->
    <section class="relative bg-secondary-900 overflow-hidden">
      <div class="absolute inset-0">
        <div class="absolute inset-0 bg-primary-900/40 mix-blend-multiply" aria-hidden="true"></div>
      </div>
      <div class="relative max-w-7xl mx-auto py-24 px-4 sm:py-32 sm:px-6 lg:px-8 flex flex-col items-center justify-center text-center">
        <h1 class="text-4xl font-heading font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
          Sublimez vos Dreadlocks
        </h1>
        <p class="mt-6 text-xl text-primary-50 max-w-3xl">
          Découvrez notre gamme de produits naturels et nos services spécialisés pour la création, l'entretien et la réparation de vos cheveux.
        </p>
        <div class="mt-10 flex space-x-4">
          <a routerLink="/products" class="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-full shadow-sm text-white bg-primary-600 hover:bg-primary-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors">
            Voir la Boutique
          </a>
          <a routerLink="/services" class="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-full text-primary-100 bg-secondary-800 hover:bg-secondary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-secondary-500 transition-colors">
            Prendre RDV
          </a>
        </div>
      </div>
    </section>

    <!-- Best Sellers Section -->
    <section class="max-w-7xl mx-auto py-16 px-4 sm:py-24 sm:px-6 lg:px-8">
      <div class="text-center">
        <h2 class="text-3xl font-heading font-bold text-gray-900 sm:text-4xl">Nos Meilleures Ventes</h2>
        <p class="mt-4 text-lg text-gray-500">Les produits favoris de notre communauté pour des dreads parfaites.</p>
      </div>

      <div class="mt-12 grid grid-cols-1 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 xl:gap-x-8">
      </div>
      <div class="mt-10 text-center">
        <a routerLink="/products" class="text-primary-600 hover:text-primary-500 font-medium font-heading inline-flex items-center">
          Voir tous les produits <span aria-hidden="true" class="ml-1">&rarr;</span>
        </a>
      </div>
    </section>
  `,
  styles: []
})
export class HomeComponent implements OnInit {
  constructor(private seo: SeoService) { }

  ngOnInit() {
    this.seo.updatePageMeta({
      title: 'Accueil',
      description: 'Dread-Locks by CM2 — Boutique en ligne de produits naturels pour dreadlocks et salon de coiffure spécialisé à Dakar. Création, entretien, réparation.',
      url: 'https://dreadlocks-by-cm2.com/'
    });
  }
}
