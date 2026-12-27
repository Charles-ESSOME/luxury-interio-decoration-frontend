import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface ArticleCard {
    image: string;
    title: string;
}

@Component({
    selector: 'app-articles-section',
    standalone: true,
    imports: [CommonModule, RouterModule],
    template: `
    <section class="max-w-6xl mx-auto px-4 lg:px-8 py-10">
      <h2 class="text-2xl md:text-3xl font-bold text-secondary-900 text-center mb-8" style="font-family: 'Cormorant Garamond', serif;">
        Blog & <span class="text-primary-500">Conseils Déco</span>
      </h2>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <a *ngFor="let article of articles" routerLink="/blog"
           class="group rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-gray-100">
          <div class="aspect-[4/3] overflow-hidden bg-gray-100">
            <img [src]="article.image" [alt]="article.title"
                 class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
          </div>
          <div class="p-4">
            <h3 class="text-sm font-semibold text-secondary-900 leading-snug line-clamp-2 group-hover:text-primary-600 transition-colors" style="font-family: 'Montserrat', sans-serif;">
              {{article.title}}
            </h3>
          </div>
        </a>
      </div>
    </section>
  `
})
export class ArticlesSectionComponent {
    articles: ArticleCard[] = [
        {
            image: 'assets/design/banner_deco_1.png',
            title: '10 tendances déco à adopter cette saison pour sublimer votre intérieur'
        },
        {
            image: 'assets/design/banner_deco_2.png',
            title: 'Comment choisir le miroir parfait pour chaque pièce de votre maison'
        },
        {
            image: 'assets/design/banner_deco_3.png',
            title: 'Guide complet : créer un mur galerie avec des tableaux et cadres photos'
        },
    ];
}
