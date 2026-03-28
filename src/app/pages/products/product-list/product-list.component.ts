import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { addToCart } from '../../../core/store/cart/cart.actions';
import { ProductsService, Product, PaginatedProducts } from '../../../core/services/products.service';
import { CategoriesService, Category } from '../../../core/services/categories.service';
import { ToastService } from '../../../core/services/toast.service';
import { ProductDetailComponent } from '../product-detail/product-detail.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ProductDetailComponent],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss'
})
export class ProductListComponent implements OnInit {
  viewMode: 'grid' | 'list' = 'grid';
  mobileFiltersOpen = false;
  selectedProductSlug: string | null = null;

  // Pagination & filters
  currentPage = 1;
  pageSize = 12;
  totalPages = 1;
  totalProducts = 0;
  searchQuery = '';
  selectedCategory = '';
  selectedSort = 'createdAt';

  // Advanced filters
  selectedStyle = '';
  selectedMaterial = '';
  selectedColor = '';

  styles = ['Moderne', 'Luxe', 'Minimaliste', 'Industriel', 'Scandinave'];
  materials = ['Bois', 'Métal', 'Verre', 'Toile', 'Céramique', 'Résine'];
  colors = ['Noir', 'Blanc', 'Or', 'Bleu', 'Gris', 'Bois', 'Multicolore'];

  // Data from API
  products: Product[] = [];
  categories: Category[] = [];
  isLoading = true;
  hasError = false;

  constructor(
    private store: Store,
    private productsService: ProductsService,
    private categoriesService: CategoriesService,
    private toast: ToastService,
    private route: ActivatedRoute,
    private location: Location
  ) {}

  ngOnInit() {
    this.loadCategories();
    this.loadProducts();

    this.route.paramMap.subscribe(params => {
      const slug = params.get('slug');
      if (slug) {
        this.selectedProductSlug = slug;
      }
    });
  }

  openProduct(slug: string, event?: Event) {
    if (event) event.preventDefault();
    this.selectedProductSlug = slug;
    this.location.go(`/products/${slug}`);
  }

  closeProductModal() {
    this.selectedProductSlug = null;
    this.location.go('/products');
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

  toggleStyle(style: string) {
    this.selectedStyle = this.selectedStyle === style ? '' : style;
    this.currentPage = 1;
    this.loadProducts();
  }

  toggleMaterial(mat: string) {
    this.selectedMaterial = this.selectedMaterial === mat ? '' : mat;
    this.currentPage = 1;
    this.loadProducts();
  }

  toggleColor(color: string) {
    this.selectedColor = this.selectedColor === color ? '' : color;
    this.currentPage = 1;
    this.loadProducts();
  }

  resetFilters() {
    this.selectedCategory = '';
    this.selectedStyle = '';
    this.selectedMaterial = '';
    this.selectedColor = '';
    this.searchQuery = '';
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

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }
}
