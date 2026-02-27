import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatBadgeModule } from '@angular/material/badge';
import { Store } from '@ngrx/store';
import { selectCartTotalCount } from '../../core/store/cart/cart.selectors';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule, MatButtonModule, MatBadgeModule],
  template: `
    <header class="bg-white shadow-sm sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <!-- Logo -->
          <div class="flex-shrink-0 flex items-center cursor-pointer" routerLink="/">
            <h1 class="text-2xl font-heading font-bold text-primary-600 tracking-tight">Dread-Locks</h1>
          </div>

          <!-- Navigation Links (Desktop) -->
          <nav class="hidden md:flex space-x-8">
            <a routerLink="/" class="text-gray-700 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors">Accueil</a>
            <a routerLink="/products" class="text-gray-700 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors">Boutique</a>
            <a routerLink="/services" class="text-gray-700 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors">Services</a>
          </nav>

          <!-- Icons -->
          <div class="flex items-center space-x-4">
            <button mat-icon-button class="text-gray-600 hover:text-primary-600">
              <mat-icon>search</mat-icon>
            </button>
            <button mat-icon-button class="text-gray-600 hover:text-primary-600" routerLink="/auth/login">
              <mat-icon>person_outline</mat-icon>
            </button>
            <button mat-icon-button class="text-gray-600 hover:text-primary-600" routerLink="/cart">
              <mat-icon [matBadge]="cartItemCount$ | async" matBadgeColor="warn" [matBadgeHidden]="(cartItemCount$ | async) === 0">shopping_cart</mat-icon>
            </button>
          </div>
        </div>
      </div>
    </header>
  `,
  styles: []
})
export class HeaderComponent {
  cartItemCount$: Observable<number>;

  constructor(private store: Store) {
    this.cartItemCount$ = this.store.select(selectCartTotalCount);
  }
}
