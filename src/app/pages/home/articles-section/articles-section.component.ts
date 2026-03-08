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
      <h2 class="text-2xl md:text-3xl font-bold text-secondary-900 text-center mb-8">Articles</h2>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <a *ngFor="let article of articles" routerLink="/blog"
           class="group rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-gray-100">
          <div class="aspect-[4/3] overflow-hidden">
            <img [src]="article.image" [alt]="article.title"
                 class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
          </div>
          <div class="p-4">
            <h3 class="text-sm font-semibold text-secondary-900 leading-snug line-clamp-2 group-hover:text-primary-600 transition-colors">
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
            image: 'assets/design/Rectangle 25.png',
            title: 'Les meilleurs produits de traitement pour dreadlocks'
        },
        {
            image: 'assets/design/Rectangle 26.png',
            title: 'Top 15 des coiffures Dreadlocks les plus populaires'
        },
        {
            image: 'assets/design/Rectangle 23.png',
            title: 'Tout savoir sur les bienfaits pour locks et les bonnes usages'
        },
    ];
}
