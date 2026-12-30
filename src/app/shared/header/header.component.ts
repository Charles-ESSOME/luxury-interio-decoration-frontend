import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectCartTotalCount } from '../../core/store/cart/cart.selectors';
import { Observable } from 'rxjs';
import { OCCASIONS } from '../../core/config/occasions';
import { CategoriesService, Category } from '../../core/services/categories.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="bg-primary-800 text-white fixed top-0 w-full z-50 shadow-md border-b border-gold-500/40 transition-all duration-300">
      <div class="max-w-7xl mx-auto px-4 lg:px-8">
        <div class="flex justify-between items-center h-16 lg:h-20">

          <!-- Mobile: Hamburger -->
          <button class="lg:hidden p-2" (click)="mobileMenuOpen = !mobileMenuOpen" aria-label="Menu">
            <svg *ngIf="!mobileMenuOpen" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
            <svg *ngIf="mobileMenuOpen" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>

          <!-- Logo -->
          <a routerLink="/" class="flex-shrink-0">
            <img src="assets/design/logo_lunea_horizontal.png" alt="LUNÉA" width="840" height="207" class="h-10 lg:h-12 w-auto">
          </a>

          <!-- Desktop Nav -->
          <nav class="hidden lg:flex items-center space-x-1">
            <a *ngFor="let link of navLinks" [routerLink]="link.path" routerLinkActive="active-link"
               [routerLinkActiveOptions]="{exact: link.exact}"
               class="nav-link">
              {{link.label}}
            </a>
          </nav>

          <!-- Icons -->
          <div class="flex items-center space-x-2">
            <button class="icon-btn hidden lg:flex" aria-label="Rechercher">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
            </button>
            <a [routerLink]="(isLoggedIn$ | async) ? '/auth/profile' : '/auth/login'" 
               class="icon-btn flex items-center gap-2 group transition-all" aria-label="Profil">
              <ng-container *ngIf="isLoggedIn$ | async; else notLoggedIn">
                <ng-container *ngIf="user$ | async as userObj">
                  <ng-container *ngIf="userObj?.profile?.avatar; else fallbackInitial">
                    <img [src]="userObj.profile.avatar" onerror="this.style.display='none'" class="w-6 h-6 rounded-full border border-gold-400 object-cover shrink-0">
                  </ng-container>
                  <ng-template #fallbackInitial>
                    <div class="w-6 h-6 rounded-full border border-gold-400 bg-primary-50 flex items-center justify-center text-[10px] font-sans font-black text-primary-600 uppercase shrink-0">
                      {{ (userObj?.profile?.firstName || userObj?.profile?.lastName || 'C')[0] }}
                    </div>
                  </ng-template>
                  <span class="hidden lg:inline text-[10px] font-black uppercase tracking-widest text-gold-300">Mon Compte</span>
                </ng-container>
              </ng-container>
              <ng-template #notLoggedIn>
                <svg class="w-5 h-5 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                </svg>
              </ng-template>
            </a>
            <a routerLink="/cart" class="icon-btn relative" aria-label="Panier">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z"/>
              </svg>
              <span *ngIf="(cartCount$ | async) as count" class="absolute -top-1 -right-1 bg-gold-400 text-primary-900 text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {{count}}
              </span>
            </a>
          </div>
        </div>
      </div>

      <!-- Mobile Menu Overlay -->
      <div *ngIf="mobileMenuOpen" class="lg:hidden fixed inset-0 top-16 z-40 bg-black/30" (click)="mobileMenuOpen = false"></div>

      <!-- Mobile Slide Menu -->
      <nav *ngIf="mobileMenuOpen"
           class="lg:hidden fixed left-0 top-16 w-72 h-[calc(100%-4rem)] bg-white z-50 shadow-2xl overflow-y-auto border-r border-gray-100"
           (click)="$event.stopPropagation()">
        <div class="py-4">
          <a *ngFor="let link of navLinks" [routerLink]="link.path"
             routerLinkActive="bg-primary-50 text-primary-700 border-l-4 border-gold-500"
             [routerLinkActiveOptions]="{exact: link.exact}"
             class="block px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
             (click)="mobileMenuOpen = false">
            {{link.label}}
          </a>
          <a routerLink="/auth/profile" [queryParams]="{ tab: 'parrainage' }"
             class="block px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
             (click)="mobileMenuOpen = false">
            Parrainer un proche
          </a>
          <hr class="my-3 border-gray-100">
          <!-- Catalogue categories -->
          <p class="px-6 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Catégories</p>
          <a *ngFor="let cat of catalogCategories" [routerLink]="['/categories', cat.slug]"
             class="block px-8 py-2.5 text-sm text-gray-600 hover:bg-primary-50 hover:text-primary-700 transition-colors"
             (click)="mobileMenuOpen = false">
            {{cat.name}}
          </a>
          <p class="px-6 py-2 mt-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Occasions</p>
          <a *ngFor="let occasion of occasions" [routerLink]="['/occasions', occasion.slug]"
             class="block px-8 py-2.5 text-sm text-gray-600 hover:bg-primary-50 hover:text-primary-700 transition-colors"
             (click)="mobileMenuOpen = false">
            {{occasion.label}}
          </a>
        </div>
      </nav>
    </header>
  `,
  styles: [`
    .nav-link {
      @apply px-4 py-2 text-sm font-medium text-gray-100 rounded-md transition-colors duration-200;
      font-family: 'Montserrat', sans-serif;
      &:hover { @apply text-gold-300 bg-white/10; }
    }
    .active-link {
      @apply text-gold-300 font-semibold;
      position: relative;
      &::after {
        content: '';
        @apply absolute bottom-0 left-2 right-2 h-0.5 bg-gold-400 rounded-full;
      }
    }
    .icon-btn {
      @apply p-2 rounded-full text-gray-100 hover:text-gold-300 hover:bg-white/10 transition-colors items-center justify-center;
    }
  `]
})
export class HeaderComponent implements OnInit {
  mobileMenuOpen = false;
  cartCount$: Observable<number>;
  isLoggedIn$: Observable<boolean>;
  user$: Observable<any>;

  navLinks = [
    { label: 'Accueil', path: '/', exact: true },
    { label: 'Boutique', path: '/products', exact: false },
    { label: 'Coffrets', path: '/categories/coffrets-cadeaux', exact: false },
    { label: 'Personnalisés', path: '/categories/tableaux-personnalises', exact: false },
    { label: 'Inspirations', path: '/gallery', exact: false },
    { label: 'A Propos', path: '/about', exact: false },
    { label: 'Blog', path: '/blog', exact: false },
    { label: 'Contact', path: '/contact', exact: false },
  ];

  readonly occasions = OCCASIONS;
  catalogCategories: Category[] = [];

  constructor(private store: Store, private authService: AuthService, private categoriesService: CategoriesService) {
    this.cartCount$ = this.store.select(selectCartTotalCount);
    this.isLoggedIn$ = this.authService.isLoggedIn$;
    this.user$ = this.authService.user$;
  }

  ngOnInit() {
    this.categoriesService.getAll().subscribe({
      next: (cats) => { this.catalogCategories = cats.filter(c => c.isActive !== false); },
      error: () => { /* le lien Boutique reste disponible */ }
    });
  }

}
