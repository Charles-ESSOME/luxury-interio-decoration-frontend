import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';

import { Store } from '@ngrx/store';
import { addToCart } from '../../../core/store/cart/cart.actions';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatInputModule,
    MatFormFieldModule,
    FormsModule
  ],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 class="text-3xl font-heading font-bold text-gray-900">Boutique</h1>
          <p class="mt-2 text-sm text-gray-500">Découvrez nos produits naturels pour l'entretien de vos dreadlocks.</p>
        </div>

        <!-- Filtres et Recherche Simples -->
        <div class="mt-4 md:mt-0 flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          <mat-form-field appearance="outline" class="w-full sm:w-64 bg-white">
            <mat-label>Rechercher un produit</mat-label>
            <input matInput placeholder="Shampoing, huile...">
            <mat-icon matPrefix class="text-gray-400">search</mat-icon>
          </mat-form-field>

          <mat-form-field appearance="outline" class="w-full sm:w-48 bg-white">
            <mat-label>Trier par</mat-label>
            <mat-select value="newest">
              <mat-option value="newest">Nouveautés</mat-option>
              <mat-option value="price-asc">Prix Croissant</mat-option>
              <mat-option value="price-desc">Prix Décroissant</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
      </div>

      <!-- Grille Produits -->
      <!-- Placeholder de données en attendant l'intégration de l'API -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        @for (product of dummyProducts; track product.id) {
          <mat-card class="flex flex-col h-full hover:shadow-lg transition-shadow cursor-pointer" [routerLink]="['/products', product.slug]">
            <img mat-card-image [src]="product.image" [alt]="product.name" class="h-48 w-full object-cover">
            <mat-card-content class="flex-grow pt-4">
              <div class="text-xs font-medium text-primary-600 mb-1">{{ product.category }}</div>
              <h2 class="text-lg font-heading font-semibold text-gray-900 mb-2">{{ product.name }}</h2>
              <div class="flex items-center text-sm text-gray-500 mb-2">
                <mat-icon class="text-accent text-sm h-4 w-4 leading-4 mr-1">star</mat-icon>
                <span>4.8 (24 avis)</span>
              </div>
              <p class="text-xl font-bold text-gray-900">{{ product.price }} €</p>
            </mat-card-content>
            <mat-card-actions class="p-4 pt-0 mt-auto">
              <button mat-flat-button color="primary" class="w-full" (click)="addToCart($event, product)">
                Ajouter au panier
              </button>
            </mat-card-actions>
          </mat-card>
        }
      </div>
    </div>
  `,
  styles: [`
    mat-form-field {
      @apply mb-[-1.25em]; /* Ajustement hack css pour Material design fields margin bottom */
    }
  `]
})
export class ProductListComponent {
  // Données factices pour l'UI, seront remplacées par le State NgRx + HTTP Client
  dummyProducts = [
    { id: '1', slug: 'shampoing-clarifiant', name: 'Shampoing Clarifiant', price: 18.99, category: 'Lavage', image: 'https://placehold.co/400x400/fbe4e6/e11d48?text=Shampoing' },
    { id: '2', slug: 'huile-ricin-pure', name: 'Huile de Ricin Pure', price: 14.50, category: 'Soins', image: 'https://placehold.co/400x400/fbe4e6/e11d48?text=Huile' },
    { id: '3', slug: 'spray-hydratant-aloe', name: 'Spray Hydratant Aloé Vera', price: 16.00, category: 'Hydratation', image: 'https://placehold.co/400x400/fbe4e6/e11d48?text=Spray' },
    { id: '4', slug: 'crochet-bambou-0-5', name: 'Crochet Bambou 0.5mm', price: 8.50, category: 'Accessoires', image: 'https://placehold.co/400x400/fbe4e6/e11d48?text=Crochet' },
  ];

  constructor(private store: Store) { }

  addToCart(event: Event, product: any) {
    event.stopPropagation(); // Empêche la navigation vers le détail
    this.store.dispatch(addToCart({ product, quantity: 1 }));
  }
}
