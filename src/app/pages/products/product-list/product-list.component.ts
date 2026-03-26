import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { addToCart } from '../../../core/store/cart/cart.actions';
import { ProductsService, Product, PaginatedProducts } from '../../../core/services/products.service';
import { CategoriesService, Category } from '../../../core/services/categories.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss'
})
export class ProductListComponent implements OnInit {
  viewMode: 'grid' | 'list' = 'grid';
  mobileFiltersOpen = false;

  // Pagination & filters
  currentPage = 1;
  pageSize = 12;
  totalPages = 1;
  totalProducts = 0;
  searchQuery = '';
  selectedCategory = '';
  selectedSort = 'createdAt';

  // Data from API
  products: Product[] = [];
  categories: Category[] = [];
  isLoading = true;
  hasError = false;

  constructor(
    private store: Store,
    private productsService: ProductsService,
    private categoriesService: CategoriesService,
    private toast: ToastService
  ) {}

  ngOnInit() {
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories() {
    this.categoriesService.getAll().subscribe({
      next: (cats) => { this.categories = cats; },
      error: () => {}
    });
  }

  loadProducts() {
    this.isLoading = true;
    this.hasError = false;
    this.productsService.getAll({
      page: this.currentPage,
      limit: this.pageSize,
      category: this.selectedCategory || undefined,
      search: this.searchQuery || undefined,
      sort: this.selectedSort,
      isActive: true,
      order: 'desc'
    }).subscribe({
      next: (res: PaginatedProducts) => {
        this.products = res.data;
        this.totalPages = res.totalPages;
        this.totalProducts = res.total;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.hasError = true;
      }
    });
  }

  onSearch(query: string) {
    this.searchQuery = query;
    this.currentPage = 1;
    this.loadProducts();
  }

  onCategoryChange(catId: string) {
    this.selectedCategory = catId;
    this.currentPage = 1;
    this.loadProducts();
  }

  onSortChange(sort: string) {
    this.selectedSort = sort;
    this.currentPage = 1;
    this.loadProducts();
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadProducts();
      window.scrollTo(0, 0);
    }
  }

  /** Returns primary image URL or fallback */
  getPrimaryImage(product: Product): string {
    const primary = product.images.find(img => img.isPrimary);
    return primary?.url ?? product.images[0]?.url ?? 'assets/design/placeholder.png';
  }

  /** Format price as FCFA */
  formatPrice(p: Product): string {
    const price = p.price ?? p.variants[0]?.price ?? 0;
    return `${price.toLocaleString('fr-FR')} FCFA`;
  }

  addToCart(event: Event, product: Product) {
    event.stopPropagation();
    const cartProduct = {
      id: product._id,
      name: product.name,
      price: product.price ?? product.variants[0]?.price ?? 0,
      image: this.getPrimaryImage(product)
    };
    this.store.dispatch(addToCart({ product: cartProduct, quantity: 1 }));
    this.toast.success('Ajouté au panier', product.name);
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }
}
