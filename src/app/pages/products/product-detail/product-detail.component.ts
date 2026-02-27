import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { Store } from '@ngrx/store';
import { addToCart } from '../../../core/store/cart/cart.actions';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatTabsModule],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <!-- Fil d'ariane / Bouton retour -->
      <div class="mb-8">
        <a routerLink="/products" class="inline-flex items-center text-sm font-medium text-gray-500 hover:text-primary-600 transition-colors">
          <mat-icon class="mr-1 text-sm h-5 w-5 leading-5">arrow_back</mat-icon>
          Retour à la boutique
        </a>
      </div>

      <div class="lg:grid lg:grid-cols-2 lg:gap-x-8 xl:gap-x-12">
        <!-- Image Produit -->
        <div class="flex flex-col">
          <div class="aspect-w-1 aspect-h-1 rounded-2xl overflow-hidden bg-gray-100">
            <img [src]="dummyProduct.image" [alt]="dummyProduct.name" class="w-full h-full object-center object-cover">
          </div>
          <!-- Miniature (Placeholder) -->
          <div class="mt-4 grid grid-cols-4 gap-4">
            <div class="aspect-w-1 aspect-h-1 rounded-lg overflow-hidden bg-gray-100 ring-2 ring-primary-500">
               <img [src]="dummyProduct.image" alt="" class="w-full h-full object-center object-cover cursor-pointer">
            </div>
          </div>
        </div>

        <!-- Infos Produit -->
        <div class="mt-10 px-4 sm:px-0 lg:mt-0">
          <h1 class="text-3xl font-heading font-extrabold tracking-tight text-gray-900">{{ dummyProduct.name }}</h1>
          
          <div class="mt-3 flex items-end">
            <p class="text-3xl font-bold text-gray-900">{{ dummyProduct.price }} €</p>
          </div>

          <!-- Avis -->
          <div class="mt-3 flex items-center">
            <div class="flex items-center text-accent">
              <mat-icon>star</mat-icon>
              <mat-icon>star</mat-icon>
              <mat-icon>star</mat-icon>
              <mat-icon>star</mat-icon>
              <mat-icon>star_half</mat-icon>
            </div>
            <p class="ml-2 text-sm text-gray-500">4.8 sur 5 étoiles (24 avis)</p>
          </div>

          <div class="mt-6">
            <p class="text-base text-gray-700 leading-relaxed">{{ dummyProduct.shortDescription }}</p>
          </div>

          <!-- Actions -->
          <div class="mt-8 flex items-center">
            <button mat-flat-button color="primary" class="!px-8 !py-6 w-full sm:w-auto text-lg" (click)="addToCart()">
              <mat-icon class="mr-2">shopping_cart</mat-icon>
              Ajouter au panier
            </button>
            <button mat-icon-button color="warn" class="ml-4 w-12 h-12 flex-shrink-0 border border-gray-300 rounded-md">
              <mat-icon>favorite_border</mat-icon>
            </button>
          </div>
          
          <div class="mt-4 text-sm text-green-600 flex items-center">
            <mat-icon class="mr-2 text-sm h-5 w-5 leading-5">check_circle</mat-icon>
            En stock et prêt à être expédié
          </div>

          <!-- Tabs Description/Conseils -->
          <div class="mt-12">
             <mat-tab-group>
              <mat-tab label="Description Complète">
                <div class="py-4 text-gray-700 leading-loose prose max-w-none" [innerHTML]="dummyProduct.description"></div>
              </mat-tab>
              <mat-tab label="Conseils d'utilisation">
                <div class="py-4 text-gray-700 leading-loose prose max-w-none" [innerHTML]="dummyProduct.usage"></div>
              </mat-tab>
            </mat-tab-group>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    ::ng-deep .mat-mdc-tab-labels {
      font-family: 'Outfit', sans-serif;
      font-weight: 500;
    }
  `]
})
export class ProductDetailComponent {
  slug: string | null = null;

  // Fake data
  dummyProduct = {
    name: 'Shampoing Clarifiant',
    price: 18.99,
    image: 'https://placehold.co/800x800/fbe4e6/e11d48?text=Shampoing+Clarifiant',
    shortDescription: 'Un shampoing naturel spécialement formulé pour nettoyer en profondeur vos dreadlocks sans laisser de résidus. Essentiel pour maintenir des dreads saines et propres.',
    description: '<p>Notre Shampoing Clarifiant est conçu pour éliminer l\'accumulation de produits, la pollution et les impuretés du quotidien. Contrairement aux shampoings classiques, il ne contient pas d\'agents adoucissants ou démêlants qui risqueraient de ramollir vos dreadlocks.</p><ul><li>100% Naturel</li><li>Sans résidus garantis</li><li>Parfum frais de menthe poivrée et d\'arbre à thé</li></ul>',
    usage: '<p>1. Mouillez abondamment vos dreadlocks avec de l\'eau tiède.<br>2. Appliquez une petite quantité de shampoing directement sur le cuir chevelu.<br>3. Massez doucement pour faire mousser.<br>4. Laissez la mousse couler le long des dreads sans trop les frotter ensemble.<br>5. <strong>Rincez abondamment</strong> jusqu\'à ce que l\'eau soit claire.</p>'
  };

  constructor(private route: ActivatedRoute, private store: Store) {
    this.route.paramMap.subscribe(params => {
      this.slug = params.get('slug');
      // Plus tard on fera this.store.dispatch(loadProduct({slug: this.slug}))
    });
  }

  addToCart() {
    this.store.dispatch(addToCart({ product: this.dummyProduct, quantity: 1 }));
  }
}
