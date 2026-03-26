import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { ProductsService, Product } from '../../../core/services/products.service';
import { addToCart } from '../../../core/store/cart/cart.actions';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-featured-product',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section class="max-w-6xl mx-auto px-4 lg:px-8 py-10">
      <!-- Loading skeleton -->
      <div *ngIf="isLoading" class="animate-pulse bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="flex flex-col md:flex-row">
          <div class="md:w-1/2 h-80 bg-gray-200"></div>
          <div class="md:w-1/2 p-8 space-y-4">
            <div class="h-6 bg-gray-200 rounded w-3/4"></div>
            <div class="h-4 bg-gray-200 rounded w-1/2"></div>
            <div class="h-8 bg-gray-200 rounded w-1/3"></div>
            <div class="h-4 bg-gray-200 rounded w-full"></div>
            <div class="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>

      <!-- Product Card -->
      <div *ngIf="!isLoading && product"
           class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow duration-300">
           <div class="flex flex-col md:flex-row">
          <!-- Product Images -->
          <div class="md:w-1/2 relative">
            <a [routerLink]="['/products', product.slug]">
              <img [src]="mainImage" [alt]="product.name"
                   class="w-full h-72 md:h-96 object-cover transition-opacity duration-300">
            <!-- Badge Vedette -->
            <span class="absolute top-4 left-4 bg-[#E1B20F] text-black text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full shadow">
              Coup de cœur
            </span>
            </a>
            <!-- Thumbnails -->
            <div class="flex space-x-2 p-3 overflow-x-auto">
              <button *ngFor="let img of product.images; let i = index"
                      (click)="mainImage = img.url; selectedImgIdx = i"
                      class="w-16 h-16 rounded-lg overflow-hidden border-2 flex-shrink-0 transition-colors"
                      [ngClass]="selectedImgIdx === i ? 'border-[#E1B20F]' : 'border-transparent opacity-70 hover:opacity-100'">
                <img [src]="img.url" [alt]="img.alt || product.name" class="w-full h-full object-cover">
              </button>
            </div>
          </div>

          <!-- Product Info -->
          <div class="md:w-1/2 p-6 md:p-8 flex flex-col justify-center">
            <p class="text-xs font-bold text-[#E1B20F] uppercase tracking-widest mb-2">Dreadlocks by CM²</p>
            <h2 class="text-xl md:text-2xl font-bold text-black mb-1 leading-tight">
              <a [routerLink]="['/products', product.slug]" class="hover:text-[#E1B20F] transition-colors">
                {{product.name}}
              </a>
            </h2>

            <!-- Stars -->
            <div class="flex items-center space-x-1 mb-3">
              <ng-container *ngFor="let s of [1,2,3,4,5]">
                <span class="text-lg" [ngClass]="s <= product.averageRating ? 'text-[#E1B20F]' : 'text-gray-300'">★</span>
              </ng-container>
              <span class="text-xs text-gray-500 ml-1">({{product.reviewsCount}} avis)</span>
            </div>

            <p class="text-2xl font-extrabold text-black mb-4">
              À partir de {{ formatPrice(product) }}
            </p>

            <p class="text-sm text-gray-600 mb-6 leading-relaxed line-clamp-4">
              {{product.description}}
            </p>

            <!-- Variant colors preview -->
            <div *ngIf="uniqueColors.length > 0" class="mb-5">
              <p class="text-xs font-bold text-gray-500 uppercase mb-2">Couleurs disponibles :</p>
              <div class="flex flex-wrap gap-2">
                <span *ngFor="let c of uniqueColors.slice(0, 4)"
                      class="text-[11px] bg-gray-100 text-gray-700 px-2 py-1 rounded-full font-medium">
                  {{c}}
                </span>
                <span *ngIf="uniqueColors.length > 4" class="text-[11px] text-gray-400">+{{uniqueColors.length - 4}} autres</span>
              </div>
            </div>

            <div class="flex flex-wrap gap-3">
              <button (click)="addToCart()"
                class="flex-1 min-w-[140px] border-2 border-black text-black font-semibold px-6 py-2.5 rounded-md hover:bg-black hover:text-white transition-all text-sm">
                Ajouter au panier
              </button>
              <a [routerLink]="['/products', product.slug]"
                class="flex-1 min-w-[140px] bg-black text-[#E1B20F] font-semibold px-6 py-2.5 rounded-md hover:bg-gray-900 transition-colors text-sm text-center">
                Commander
              </a>
            </div>
          </div>
           </div>
      </div>
    </section>
  `
})
export class FeaturedProductComponent implements OnInit {
  product: Product | null = null;
  mainImage = '';
  selectedImgIdx = 0;
  isLoading = true;

  constructor(
    private productsService: ProductsService,
    private store: Store,
    private toast: ToastService
  ) { }

  ngOnInit() {
    this.productsService.getFeatured().subscribe({
      next: (products) => {
        if (products.length > 0) {
          this.product = products[0];
          const primary = this.product.images.find(img => img.isPrimary);
          this.mainImage = primary?.url ?? this.product.images[0]?.url ?? '';
        }
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  get uniqueColors(): string[] {
    if (!this.product) return [];
    return [...new Set(
      this.product.variants.map(v => v.attributes?.color).filter(Boolean) as string[]
    )];
  }

  formatPrice(product: Product): string {
    const prices = product.variants.length > 0
      ? product.variants.map(v => v.price)
      : [product.price ?? 0];
    const min = Math.min(...prices);
    return `${min.toLocaleString('fr-FR')} FCFA`;
  }

  addToCart() {
    if (!this.product) return;
    const cartProduct = {
      id: this.product._id,
      name: this.product.name,
      price: this.product.price ?? this.product.variants[0]?.price ?? 0,
      image: this.mainImage
    };
    this.store.dispatch(addToCart({ product: cartProduct, quantity: 1 }));
    this.toast.success('Ajouté au panier', this.product.name);
  }
}
