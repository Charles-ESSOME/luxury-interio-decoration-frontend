import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SeoService } from '../../core/services/seo.service';
import { HeroSliderComponent } from './hero-slider/hero-slider.component';
import { FeaturedProductComponent } from './featured-product/featured-product.component';
import { ProductGridComponent } from './product-grid/product-grid.component';
import { ReviewsSectionComponent } from './reviews-section/reviews-section.component';
import { ArticlesSectionComponent } from './articles-section/articles-section.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    HeroSliderComponent,
    FeaturedProductComponent,
    ProductGridComponent,
    ReviewsSectionComponent,
    ArticlesSectionComponent,
  ],
  template: `
      <!-- Hero Slider -->
      <app-hero-slider></app-hero-slider>

      <!-- Search Bar -->
      <div class="max-w-xl mx-auto px-4 -mt-5 relative z-10">
        <div class="flex items-center bg-white rounded-full shadow-lg border border-gray-100 px-4 py-2.5">
          <svg class="w-5 h-5 text-gray-400 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input type="text" placeholder="Rechercher un produit..."
                 class="flex-1 bg-transparent border-none outline-none text-sm text-gray-700 placeholder-gray-400">
        </div>
      </div>

      <!-- Featured Product -->
      <app-featured-product></app-featured-product>

      <!-- Product Grid -->
      <app-product-grid></app-product-grid>

      <!-- Reviews -->
      <app-reviews-section></app-reviews-section>

      <!-- Articles -->
      <app-articles-section></app-articles-section>
    `,
  styles: []
})
export class HomeComponent implements OnInit {
  constructor(private seo: SeoService) { }

  ngOnInit() {
    this.seo.updatePageMeta({
      title: 'Accueil',
      description: 'Dread-Locks by CM² — Boutique en ligne de produits naturels pour dreadlocks. Création, entretien, réparation. Prenez rendez-vous en ligne.',
      url: 'https://dreadlocks-by-cm2.com/'
    });
  }
}
