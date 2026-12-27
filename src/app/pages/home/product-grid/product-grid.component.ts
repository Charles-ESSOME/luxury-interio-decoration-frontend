import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { ProductsService, Product, PaginatedProducts } from '../../../core/services/products.service';
import { CategoriesService, Category } from '../../../core/services/categories.service';
import { addToCart } from '../../../core/store/cart/cart.actions';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-product-grid',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section class="max-w-6xl mx-auto px-4 lg:px-8 py-6">

      <!-- Section Title -->
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-xl md:text-2xl font-bold text-secondary-900" style="font-family: 'Cormorant Garamond', serif;">
          Nos <span class="text-primary-500">Produits</span>
        </h2>
        <a routerLink="/products" class="text-xs font-bold text-secondary-400 hover:text-primary-500 transition-colors uppercase tracking-widest flex items-center gap-1" style="font-family: 'Montserrat', sans-serif;">
          Tout voir
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
        </a>
      </div>

      <!-- Category tabs -->
      <div class="flex items-center space-x-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
        <!-- "Tous" tab -->
        <button (click)="filterByCategory(null)"
                class="px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors flex-shrink-0"
                style="font-family: 'Montserrat', sans-serif;"
                [ngClass]="activeCategory === null ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
          Tous
        </button>
        <button *ngFor="let cat of categories"
                (click)="filterByCategory(cat)"
                class="px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors flex-shrink-0"
                style="font-family: 'Montserrat', sans-serif;"
                [ngClass]="activeCategory?._id === cat._id
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'">
          {{cat.name}}
        </button>
      </div>

      <!-- Loading Skeletons -->
      <div *ngIf="isLoading" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
        <div *ngFor="let i of [1,2,3,4,5,6,7,8]" class="animate-pulse">
          <div class="aspect-square bg-gray-200 rounded-xl mb-3"></div>
          <div class="h-3 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div class="h-3 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>

      <!-- Product Grid -->
      <div *ngIf="!isLoading" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
        <div *ngFor="let product of displayedProducts"
             class="group cursor-pointer bg-white rounded-xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300">
          <!-- Image -->
          <a [routerLink]="['/products', product.slug]" class="block">
            <div class="aspect-square overflow-hidden bg-gray-100 relative">
              <img [src]="getPrimaryImage(product)" [alt]="product.name"
                   class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
              <!-- Featured badge -->
              <span *ngIf="product.isFeatured"
                    class="absolute top-2 right-2 bg-primary-500 text-white text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full"
                    style="font-family: 'Montserrat', sans-serif;">
                Vedette
              </span>
            </div>
          </a>

          <!-- Card body -->
           <a [routerLink]="['/products', product.slug]" class="block">
            <div class="p-3">
              <h3 class="text-xs md:text-sm font-semibold text-secondary-900 truncate mb-0.5" style="font-family: 'Montserrat', sans-serif;">{{product.name}}</h3>
              <p class="text-[10px] text-secondary-400 mb-0.5 font-medium" style="font-family: 'Montserrat', sans-serif;">LUNÉA</p>

              <!-- Stars -->
              <div class="flex text-gold-500 text-[10px] mb-1">
                <ng-container *ngFor="let s of [1,2,3,4,5]">
                  <span [class.text-gray-300]="s > product.averageRating">★</span>
                </ng-container>
              </div>

              <p class="text-sm font-bold text-secondary-900 mb-2" style="font-family: 'Montserrat', sans-serif;">{{ formatPrice(product) }}</p>

              <!-- Variant color pills (first 2) -->
              <div class="flex gap-1 flex-wrap mb-2" *ngIf="getColors(product).length > 0">
                <span *ngFor="let c of getColors(product).slice(0, 2)"
                      class="text-[9px] bg-gray-100 text-secondary-600 px-1.5 py-0.5 rounded-full truncate max-w-[80px]" style="font-family: 'Montserrat', sans-serif;">
                  {{c}}
                </span>
                <span *ngIf="getColors(product).length > 2" class="text-[9px] text-gray-400">+{{getColors(product).length - 2}}</span>
              </div>

              <button (click)="onAddToCart($event, product)"
                      class="w-full bg-primary-500 text-white font-semibold py-2 rounded-lg text-xs hover:bg-primary-600 transition-colors"
                      style="font-family: 'Montserrat', sans-serif;">
                Ajouter au panier
              </button>
            </div>
           </a>
        </div>
      </div>

      <!-- Empty state -->
      <div *ngIf="!isLoading && displayedProducts.length === 0" class="text-center py-16 text-gray-400">
        <p class="font-semibold" style="font-family: 'Montserrat', sans-serif;">Aucun produit dans cette catégorie</p>
      </div>

      <!-- Show all toggle -->
      <div class="text-center mt-8">
        <button *ngIf="!showAll && allProducts.length > initialCount"
                (click)="showAll = true"
                class="inline-flex items-center space-x-2 text-sm border-2 border-primary-500 text-primary-500 font-bold px-6 py-2.5 rounded-full hover:bg-primary-500 hover:text-white transition-all"
                style="font-family: 'Montserrat', sans-serif;">
          <span>Afficher plus ({{allProducts.length - initialCount}} produits)</span>
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/>
          </svg>
        </button>
        <a *ngIf="showAll" routerLink="/products"
           class="inline-flex items-center space-x-2 text-sm border-2 border-primary-500 text-primary-500 font-bold px-6 py-2.5 rounded-full hover:bg-primary-500 hover:text-white transition-all"
           style="font-family: 'Montserrat', sans-serif;">
          <span>Voir tout le catalogue</span>
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/>
          </svg>
        </a>
      </div>
    </section>
  `
})
export class ProductGridComponent implements OnInit {
  categories: Category[] = [];
  activeCategory: Category | null = null;
  allProducts: Product[] = [];
  isLoading = true;
  showAll = false;
  readonly initialCount = 8;

  constructor(
    private productsService: ProductsService,
    private categoriesService: CategoriesService,
    private store: Store,
    private toast: ToastService
  ) { }

  ngOnInit() {
    this.categoriesService.getAll().subscribe({
      next: (cats) => { this.categories = cats; },
      error: () => { }
    });
    this.loadProducts();
  }

  loadProducts(categoryId?: string) {
    this.isLoading = true;
    this.productsService.getAll({
      limit: 20,
      page: 1,
      category: categoryId,
      sort: 'salesCount',
      order: 'desc'
    }).subscribe({
      next: (res: PaginatedProducts) => {
        this.allProducts = res.data;
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  filterByCategory(cat: Category | null) {
    this.activeCategory = cat;
    this.showAll = false;
    this.loadProducts(cat?._id);
  }

  get displayedProducts(): Product[] {
    return this.showAll ? this.allProducts : this.allProducts.slice(0, this.initialCount);
  }

  getPrimaryImage(product: Product): string {
    const primary = product.images.find(img => img.isPrimary);
    return primary?.url ?? product.images[0]?.url ?? 'assets/design/placeholder.png';
  }

  getColors(product: Product): string[] {
    return [...new Set(
      product.variants.map(v => v.attributes?.color).filter(Boolean) as string[]
    )];
  }

  formatPrice(product: Product): string {
    if (product.variants.length === 0) {
      return `${(product.price ?? 0).toLocaleString('fr-FR')} FCFA`;
    }
    const min = Math.min(...product.variants.map(v => v.price));
    return `Dès ${min.toLocaleString('fr-FR')} FCFA`;
  }

  onAddToCart(event: Event, product: Product) {
    event.preventDefault();
    event.stopPropagation();
    const firstVariant = product.variants && product.variants.length > 0 ? product.variants[0] : null;
    const variantLabel = firstVariant ? `${firstVariant.attributes?.color}${firstVariant.attributes?.size ? ' - ' + firstVariant.attributes?.size : ''}` : undefined;

    const cartProduct = {
      id: product._id,
      name: product.name,
      price: product.price ?? firstVariant?.price ?? 0,
      image: this.getPrimaryImage(product),
      variant: variantLabel
    };
    this.store.dispatch(addToCart({ product: cartProduct, quantity: 1 }));
    this.toast.success('Ajouté au panier', product.name);
  }
}
