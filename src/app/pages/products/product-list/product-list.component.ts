import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { addToCart } from '../../../core/store/cart/cart.actions';
import { ProductsService, Product, PaginatedProducts } from '../../../core/services/products.service';
import { CategoriesService, Category } from '../../../core/services/categories.service';
import { SeoService } from '../../../core/services/seo.service';
import { breadcrumbLd } from '../../../core/services/structured-data';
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
  /** Catégorie de l'adresse /categories/:category ; null sur /products. */
  category: Category | null = null;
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
    private location: Location,
    private seo: SeoService
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const page = Number(this.route.snapshot.queryParamMap.get('page'));
      this.currentPage = Number.isInteger(page) && page > 1 ? page : 1;
      this.selectedProductSlug = params.get('slug');
      this.category = null;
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
    return this.category ? `/categories/${this.category.slug}` : '/products';
  }

  pageLink(page: number): string {
    return page > 1 ? `${this.listPath}?page=${page}` : this.listPath;
  }

  /** La fiche produit ouverte par-dessus la liste gère son propre SEO. */
  private updateSeo() {
    if (this.selectedProductSlug) return;
    const page = this.currentPage > 1 ? ` (page ${this.currentPage})` : '';
    const name = this.category?.name;
    this.seo.setPage({
      title: name ? `${name} : achat en ligne à Douala${page}` : `Catalogue de décoration d'intérieur${page}`,
      description: this.category?.description
        || (name
          ? `${name} : découvrez la sélection LUNÉA et commandez en ligne. Boutique de décoration d'intérieur à Douala, livraison au Cameroun.`
          : 'Tout le catalogue LUNÉA : tableaux, miroirs, horloges murales et accessoires de décoration. Commande en ligne et livraison au Cameroun.'),
      path: this.pageLink(this.currentPage),
      image: this.category?.image,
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
    this.selectedStyle = '';
    this.selectedMaterial = '';
    this.selectedColor = '';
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
