import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { addToCart } from '../../../core/store/cart/cart.actions';
import { needsOptions, primaryImage, toCartProduct } from '../../../core/store/cart/cart-product';
import { OCCASIONS, Occasion, findOccasion } from '../../../core/config/occasions';
import { ProductsService, Product, PaginatedProducts } from '../../../core/services/products.service';
import { CategoriesService, Category } from '../../../core/services/categories.service';
import { SeoService } from '../../../core/services/seo.service';
import { breadcrumbLd } from '../../../core/services/structured-data';
import { ToastService } from '../../../core/services/toast.service';
import { ProductDetailComponent } from '../product-detail/product-detail.component';

interface Budget {
  label: string;
  min?: number;
  max?: number;
}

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
  /** Catégorie de l'adresse /categories/:category ; null sur /products. */
  category: Category | null = null;
  /** Occasion de l'adresse /occasions/:occasion ; null ailleurs. */
  occasion: Occasion | null = null;
  selectedSort = 'createdAt';

  readonly budgets: Budget[] = [
    { label: 'Moins de 15 000 FCFA', max: 14999 },
    { label: '15 000 à 30 000 FCFA', min: 15000, max: 30000 },
    { label: 'Plus de 30 000 FCFA', min: 30001 },
  ];
  selectedBudget: Budget | null = null;

  // Data from API
  products: Product[] = [];
  categories: Category[] = [];
  isLoading = true;
  hasError = false;

  readonly occasions = OCCASIONS;
  readonly getPrimaryImage = primaryImage;
  readonly needsOptions = needsOptions;

  constructor(
    private store: Store,
    private productsService: ProductsService,
    private categoriesService: CategoriesService,
    private toast: ToastService,
    private route: ActivatedRoute,
    private location: Location,
    private seo: SeoService
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const page = Number(this.route.snapshot.queryParamMap.get('page'));
      this.currentPage = Number.isInteger(page) && page > 1 ? page : 1;
      this.selectedProductSlug = params.get('slug');
      this.category = null;
      const occasionSlug = params.get('occasion');
      this.occasion = findOccasion(occasionSlug);
      if (occasionSlug && !this.occasion) {
        this.isLoading = false;
        this.seo.setNotFound('Occasion introuvable', `/occasions/${occasionSlug}`);
        return;
      }
      this.loadCategories(params.get('category'));
    });
  }

  openProduct(slug: string, event?: Event) {
    if (event) {
      // Ctrl/Cmd/Maj + clic : le navigateur ouvre le lien dans un nouvel onglet.
      if (event instanceof MouseEvent && (event.ctrlKey || event.metaKey || event.shiftKey)) return;
      event.preventDefault();
      event.stopPropagation();
    }
    this.selectedProductSlug = slug;
    this.location.go(`/products/${slug}`);
  }

  closeProductModal() {
    this.selectedProductSlug = null;
    this.location.go(this.pageLink(this.currentPage));
    this.updateSeo();
  }

  get listPath(): string {
    if (this.occasion) return `/occasions/${this.occasion.slug}`;
    return this.category ? `/categories/${this.category.slug}` : '/products';
  }

  pageLink(page: number): string {
    return page > 1 ? `${this.listPath}?page=${page}` : this.listPath;
  }

  /** La fiche produit ouverte par-dessus la liste gère son propre SEO. */
  private updateSeo() {
    if (this.selectedProductSlug) return;
    const page = this.currentPage > 1 ? ` (page ${this.currentPage})` : '';
    const name = this.occasion?.title ?? this.category?.name;
    this.seo.setPage({
      title: name ? `${name} : achat en ligne à Douala${page}` : `Boutique de cadeaux en ligne${page}`,
      description: this.occasion?.description
        || this.category?.description
        || (name
          ? `${name} : découvrez la sélection LUNÉA et commandez en ligne. Boutique de cadeaux à Douala, livraison au Cameroun.`
          : 'Tous les cadeaux LUNÉA : coffrets, combos, parfums, tableaux personnalisés, babouches, chaussures et friandises. Commande en ligne, livraison au Cameroun.'),
      path: this.pageLink(this.currentPage),
      image: this.occasion?.image ?? this.category?.image,
      jsonLd: [
        breadcrumbLd([
          { name: 'Accueil', path: '/' },
          { name: 'Catalogue', path: '/products' },
          ...(name ? [{ name, path: this.listPath }] : []),
        ]),
      ],
    });
  }

  /** Charge les catégories, puis les produits de celle demandée dans l'adresse (toutes sinon). */
  private loadCategories(categorySlug: string | null) {
    if (!categorySlug) {
      this.updateSeo();
      this.loadProducts();
    }
    this.categoriesService.getAll().subscribe({
      next: (cats) => {
        this.categories = cats.filter(c => c.isActive !== false);
        if (!categorySlug) return;
        this.category = this.categories.find(c => c.slug === categorySlug) ?? null;
        if (this.category) {
          this.updateSeo();
          this.loadProducts();
        } else {
          this.isLoading = false;
          this.seo.setNotFound('Catégorie introuvable', `/categories/${categorySlug}`);
        }
      },
      error: () => {
        if (!categorySlug) return;
        this.isLoading = false;
        this.hasError = true;
        this.seo.setUnavailable();
      }
    });
  }

  loadProducts() {
    this.isLoading = true;
    this.hasError = false;
    this.productsService.getAll({
      page: this.currentPage,
      limit: this.pageSize,
      category: this.category?._id,
      occasion: this.occasion?.slug,
      minPrice: this.selectedBudget?.min,
      maxPrice: this.selectedBudget?.max,
      search: this.searchQuery || undefined,
      sort: this.selectedSort,
      isActive: true,
      order: this.selectedSort === 'price' ? 'asc' : 'desc'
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
        this.seo.setUnavailable();
      }
    });
  }

  onSearch(query: string) {
    this.searchQuery = query;
    this.currentPage = 1;
    this.loadProducts();
  }

  onSortChange(sort: string) {
    this.selectedSort = sort;
    this.currentPage = 1;
    this.loadProducts();
  }

  toggleBudget(budget: Budget) {
    this.selectedBudget = this.selectedBudget === budget ? null : budget;
    this.currentPage = 1;
    this.loadProducts();
  }

  resetFilters() {
    this.selectedBudget = null;
    this.searchQuery = '';
    this.currentPage = 1;
    this.loadProducts();
  }

  goToPage(page: number, event?: Event) {
    event?.preventDefault();
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.location.go(this.pageLink(page));
      this.updateSeo();
      this.loadProducts();
      window.scrollTo(0, 0);
    }
  }

  /** Prix en FCFA, « Dès » quand il dépend de la variante. */
  formatPrice(p: Product): string {
    const prices = p.variants.length ? p.variants.map(v => v.price) : [p.price ?? 0];
    const min = Math.min(...prices);
    return `${Math.max(...prices) > min ? 'Dès ' : ''}${min.toLocaleString('fr-FR')} FCFA`;
  }

  addToCart(event: Event, product: Product) {
    if (needsOptions(product)) {
      this.openProduct(product.slug, event);
      return;
    }
    event.stopPropagation();
    this.store.dispatch(addToCart({ product: toCartProduct(product), quantity: 1 }));
    this.toast.success('Ajouté au panier', product.name);
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }
}
