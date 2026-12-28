import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, switchMap, of, tap } from 'rxjs';
import { OCCASIONS } from '../../core/config/occasions';
import { SearchService, SearchResult } from '../../core/services/search.service';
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
    FormsModule,
    HeroSliderComponent,
    FeaturedProductComponent,
    ProductGridComponent,
    ReviewsSectionComponent,
    ArticlesSectionComponent,
  ],
  template: `
      <!-- Hero Slider -->
      <app-hero-slider></app-hero-slider>

      <!-- Global Search Bar -->
      <div class="max-w-xl mx-auto px-4 -mt-5 relative z-40">
        <div class="relative">
          <div class="flex items-center bg-white rounded-full shadow-lg border border-gray-100 px-4 py-2.5 outline-none focus-within:ring-4 focus-within:ring-primary-500/20 focus-within:border-primary-500 transition-all">
            <svg class="w-5 h-5 text-gray-400 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            <input type="text" placeholder="Rechercher un cadeau : parfum, coffret, babouches..."
                   class="flex-1 bg-transparent border-none outline-none text-sm text-gray-700 placeholder-gray-400"
                   style="font-family: 'Montserrat', sans-serif;"
                   (keyup)="onSearch($event)"
                   (focus)="showSearchDropdown = true"
                   [(ngModel)]="searchQuery"
                   (blur)="closeSearch()">
            <div *ngIf="isSearching" class="w-4 h-4 border-2 border-gray-200 border-t-primary-500 rounded-full animate-spin ml-2"></div>
          </div>

          <!-- Dropdown -->
          <div *ngIf="showSearchDropdown && searchQuery.length >= 2" class="absolute top-14 left-0 w-full bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-fade-in origin-top">
             <div class="max-h-[400px] overflow-y-auto p-2">
               
               <div *ngIf="!isSearching && searchResults.length === 0" class="p-6 text-center">
                 <p class="text-sm font-bold text-gray-800">Aucun résultat</p>
                 <p class="text-xs text-gray-500 mt-1">Nous n'avons rien trouvé pour "{{ searchQuery }}"</p>
               </div>

               <a *ngFor="let result of searchResults" [routerLink]="result.url" class="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer group" (mousedown)="preventClose($event)">
                 <!-- Image Preview -->
                 <div class="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden shrink-0 flex items-center justify-center">
                    <img *ngIf="result.image" [src]="result.image" class="w-full h-full object-cover">
                    <svg *ngIf="!result.image" class="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                 </div>
                 <div class="flex-1 min-w-0">
                   <h4 class="text-sm font-bold text-gray-800 truncate group-hover:text-primary-500 transition-colors">{{ result.title }}</h4>
                   <p class="text-[10px] uppercase tracking-widest text-primary-500 font-black mt-1">
                     {{ getTypeLabel(result.type) }}
                   </p>
                 </div>
               </a>

             </div>
          </div>
        </div>
      </div>

      <!-- Occasions -->
      <section class="max-w-6xl mx-auto px-4 lg:px-8 py-12">
        <div class="text-center mb-8">
          <h2 class="text-2xl md:text-3xl font-bold text-secondary-900" style="font-family: 'Cormorant Garamond', serif;">
            Un cadeau pour <span class="text-primary-500">chaque occasion</span>
          </h2>
          <p class="text-sm text-secondary-500 mt-2 max-w-lg mx-auto" style="font-family: 'Montserrat', sans-serif;">
            Dites-nous ce que vous fêtez, nous avons déjà quelques idées.
          </p>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
          <a *ngFor="let occasion of occasions" [routerLink]="['/occasions', occasion.slug]"
             class="relative block rounded-2xl overflow-hidden group h-44 md:h-64">
            <img [src]="occasion.image" [alt]="occasion.title" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
            <span class="absolute inset-0 bg-gradient-to-t from-primary-900/90 via-primary-900/20 to-transparent"></span>
            <span class="absolute bottom-4 left-4 right-4">
              <span class="block text-white font-bold text-lg md:text-xl leading-tight" style="font-family: 'Cormorant Garamond', serif;">{{ occasion.label }}</span>
              <span class="hidden md:block text-gold-200 text-xs mt-1" style="font-family: 'Montserrat', sans-serif;">{{ occasion.slogan }}</span>
            </span>
          </a>
        </div>
      </section>

      <!-- Featured Product -->
      <app-featured-product></app-featured-product>

      <!-- Product Grid -->
      <app-product-grid></app-product-grid>

      <!-- Tableaux personnalisés -->
      <section class="max-w-6xl mx-auto px-4 lg:px-8 py-12">
        <div class="bg-primary-800 rounded-2xl overflow-hidden grid md:grid-cols-2">
          <img src="https://images.unsplash.com/photo-1677658990649-b50fe2cedd68?auto=format&fit=crop&w=1000&q=80" alt="Photo de couple imprimée sur toile, accrochée au mur"
               loading="lazy" class="w-full h-64 md:h-96 object-cover">
          <div class="p-8 md:p-12 self-center">
            <p class="text-gold-300 text-xs font-semibold uppercase tracking-[0.3em] mb-3" style="font-family: 'Montserrat', sans-serif;">Tableaux personnalisés</p>
            <h2 class="text-3xl md:text-4xl font-bold text-white leading-tight mb-4" style="font-family: 'Cormorant Garamond', serif;">
              Vos prénoms, votre date,<br><span class="text-gold-400">votre histoire</span>
            </h2>
            <p class="text-gray-300 text-sm leading-relaxed mb-6" style="font-family: 'Montserrat', sans-serif;">
              Offrez un souvenir que personne d'autre n'aura : choisissez le format, écrivez votre texte, et nous le mettons en image.
            </p>
            <a routerLink="/categories/tableaux-personnalises"
               class="inline-block bg-gold-400 text-primary-900 font-semibold px-8 py-3 rounded-md hover:bg-gold-300 transition-colors text-sm" style="font-family: 'Montserrat', sans-serif;">
              Créer mon tableau
            </a>
          </div>
        </div>
      </section>

      <!-- Reviews -->
      <app-reviews-section></app-reviews-section>

      <!-- Newsletter Section -->
      <section class="bg-primary-800 py-16 mt-8">
        <div class="max-w-2xl mx-auto px-4 text-center">
          <h2 class="text-2xl md:text-3xl font-bold text-gold-400 mb-3" style="font-family: 'Cormorant Garamond', serif;">
            Ne manquez aucune occasion
          </h2>
          <p class="text-gray-200 text-sm mb-8 max-w-md mx-auto" style="font-family: 'Montserrat', sans-serif;">
            Inscrivez-vous à notre newsletter pour recevoir nos nouveautés, nos promotions et des idées cadeaux directement dans votre boîte mail.
          </p>
          <div class="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input type="email" placeholder="Votre adresse e-mail"
                   class="flex-1 px-4 py-3 rounded-md text-sm bg-white/10 border border-white/30 text-white placeholder-white/60 outline-none focus:ring-2 focus:ring-white/50"
                   style="font-family: 'Montserrat', sans-serif;">
            <button class="bg-gold-400 text-primary-900 font-semibold px-6 py-3 rounded-md hover:bg-gold-300 transition-colors text-sm whitespace-nowrap"
                    style="font-family: 'Montserrat', sans-serif;">
              S'inscrire
            </button>
          </div>
          <p class="text-gray-300 text-[10px] mt-3" style="font-family: 'Montserrat', sans-serif;">
            En vous inscrivant, vous acceptez de recevoir nos communications. Désabonnez-vous à tout moment.
          </p>
        </div>
      </section>

      <!-- Articles -->
      <app-articles-section></app-articles-section>
    `,
  styles: []
})
export class HomeComponent {
  readonly occasions = OCCASIONS;
  searchQuery = '';
  searchResults: SearchResult[] = [];
  isSearching = false;
  showSearchDropdown = false;
  searchSubject = new Subject<string>();

  constructor(private searchService: SearchService) { 
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      tap(() => this.isSearching = true),
      switchMap(query => {
        if (!query || query.length < 2) {
          this.isSearching = false;
          return of([]);
        }
        return this.searchService.globalSearch(query);
      })
    ).subscribe(results => {
      this.searchResults = results;
      this.isSearching = false;
    });
  }

  onSearch(event: any) {
    this.searchSubject.next(event.target.value);
    this.showSearchDropdown = true;
  }

  closeSearch() {
    setTimeout(() => {
      this.showSearchDropdown = false;
    }, 200);
  }

  preventClose(event: Event) {
    event.preventDefault();
  }

  getTypeLabel(type: string): string {
    switch(type) {
      case 'product': return 'Produit';
      case 'category': return 'Catégorie';
      case 'blog': return 'Blog';
      case 'gallery': return 'Inspiration';
      default: return type;
    }
  }
}
