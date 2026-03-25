import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, switchMap, of, tap } from 'rxjs';
import { SeoService } from '../../core/services/seo.service';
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
          <div class="flex items-center bg-white rounded-full shadow-lg border border-gray-100 px-4 py-2.5 outline-none focus-within:ring-4 focus-within:ring-[#E1B20F]/20 focus-within:border-[#E1B20F] transition-all">
            <svg class="w-5 h-5 text-gray-400 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            <input type="text" placeholder="Recherche globale (produit, service, blog...)"
                   class="flex-1 bg-transparent border-none outline-none text-sm text-gray-700 placeholder-gray-400"
                   (keyup)="onSearch($event)"
                   (focus)="showSearchDropdown = true"
                   [(ngModel)]="searchQuery"
                   (blur)="closeSearch()">
            <div *ngIf="isSearching" class="w-4 h-4 border-2 border-gray-200 border-t-[#E1B20F] rounded-full animate-spin ml-2"></div>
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
                   <h4 class="text-sm font-bold text-gray-800 truncate group-hover:text-[#E1B20F] transition-colors">{{ result.title }}</h4>
                   <p class="text-[10px] uppercase tracking-widest text-[#E1B20F] font-black mt-1">
                     {{ getTypeLabel(result.type) }}
                   </p>
                 </div>
               </a>

             </div>
          </div>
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
  searchQuery = '';
  searchResults: SearchResult[] = [];
  isSearching = false;
  showSearchDropdown = false;
  searchSubject = new Subject<string>();

  constructor(private seo: SeoService, private searchService: SearchService) { 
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

  ngOnInit() {
    this.seo.updatePageMeta({
      title: 'Accueil',
      description: 'Dread-Locks by CM² — Boutique en ligne de produits naturels pour dreadlocks. Création, entretien, réparation. Prenez rendez-vous en ligne.',
      url: 'https://dreadlocks-by-cm2.com/'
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
      case 'gallery': return 'Galerie';
      case 'service': return 'Service';
      default: return type;
    }
  }
}

