import { Component, DestroyRef, OnInit, inject, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { addToCart } from '../../../core/store/cart/cart.actions';
import { primaryImage, toCartProduct } from '../../../core/store/cart/cart-product';
import { OCCASIONS, Occasion } from '../../../core/config/occasions';
import { ProductsService, Product } from '../../../core/services/products.service';
import { ReviewsService, Review } from '../../../core/services/reviews.service';
import { SeoService } from '../../../core/services/seo.service';
import { breadcrumbLd, productLd } from '../../../core/services/structured-data';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.scss'
})
export class ProductDetailComponent implements OnInit {
  @Input() slug: string | null = null;
  @Output() closeModal = new EventEmitter<void>();
  // Product data
  product: Product | null = null;
  isLoading = true;
  hasError = false;

  // Image gallery
  selectedImageIndex = 0;
  isImageTransitioning = false;

  // Variants
  selectedColor = '';
  selectedSize = '';
  quantity = 1;

  /** Texte à faire figurer sur l'article, obligatoire s'il est personnalisable. */
  personalization = '';
  personalizationMissing = false;

  // Reviews
  reviews: Review[] = [];
  reviewsTotal = 0;
  reviewsPage = 1;
  isLoadingReviews = false;

  // Review form
  reviewForm = { email: '', comment: '', rating: 0 };
  isSubmittingReview = false;
  reviewSuccess = false;

  private destroyRef = inject(DestroyRef);
  private seo = inject(SeoService);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private store: Store,
    private productsService: ProductsService,
    private reviewsService: ReviewsService,
    private authService: AuthService,
    private toast: ToastService
  ) {}

  ngOnInit() {
    if (this.slug) {
      this.loadProduct();
    } else {
      this.route.paramMap.subscribe(params => {
        const routeSlug = params.get('slug');
        if (routeSlug) {
          this.slug = routeSlug;
          this.loadProduct();
        }
      });
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['slug'] && !changes['slug'].isFirstChange() && this.slug) {
      this.loadProduct();
    }
  }

  doClose() {
    this.closeModal.emit();
  }

  loadProduct() {
    this.isLoading = true;
    this.hasError = false;
    this.productsService.getBySlug(this.slug!).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (product) => {
        this.product = product;
        this.personalization = '';
        this.personalizationMissing = false;
        this.updateSeo(product);
        this.isLoading = false;
        
        // Auto-select first available variant's attributes
        if (product.variants && product.variants.length > 0) {
          const first = product.variants[0];
          this.selectedColor = first.attributes?.color ?? '';
          this.selectedSize = first.attributes?.size ?? '';
        }
        this.loadReviews();
      },
      error: (err) => {
        this.isLoading = false;
        this.hasError = true;
        if (err.status === 404) this.seo.setNotFound('Produit introuvable', `/products/${this.slug}`);
        else this.seo.setUnavailable();
      }
    });
  }

  private updateSeo(product: Product) {
    const path = `/products/${product.slug}`;
    const category = typeof product.categoryId === 'object' ? product.categoryId : null;
    this.seo.setPage({
      title: product.seoTitle || product.name,
      description: product.seoDescription || product.description,
      path,
      image: product.images.length ? this.getPrimaryImage() : undefined,
      type: 'product',
      jsonLd: [
        productLd(product),
        breadcrumbLd([
          { name: 'Accueil', path: '/' },
          { name: 'Catalogue', path: '/products' },
          ...(category ? [{ name: category.name, path: `/categories/${category.slug}` }] : []),
          { name: product.name, path },
        ]),
      ],
    });
  }

  loadReviews() {
    if (!this.product) return;
    this.isLoadingReviews = true;
    this.reviewsService.getByProduct(this.product._id, this.reviewsPage).subscribe({
      next: (res) => {
        this.reviews = res.data;
        this.reviewsTotal = res.total;
        this.isLoadingReviews = false;
      },
      error: () => { this.isLoadingReviews = false; }
    });
  }

  getPrimaryImage(): string {
    return this.product ? primaryImage(this.product) : '';
  }

  getDisplayImage(): string {
    if (!this.product) return '';
    return this.product.images[this.selectedImageIndex]?.url ?? this.getPrimaryImage();
  }

  changeImage(index: number) {
    if (this.selectedImageIndex === index) return;
    this.isImageTransitioning = true;
    setTimeout(() => {
      this.selectedImageIndex = index;
      this.isImageTransitioning = false;
    }, 150); // wait for fade out
  }

  /** Variante correspondant à la sélection en cours. */
  private get selectedVariant(): Product['variants'][number] | undefined {
    return this.product?.variants?.find(v =>
      (this.uniqueColors.length === 0 || v.attributes?.color === this.selectedColor) &&
      (this.uniqueSizes.length === 0 || v.attributes?.size === this.selectedSize)
    );
  }

  get currentPrice(): string {
    if (!this.product) return '';
    const variants = this.product.variants ?? [];
    if (variants.length === 0) return `${(this.product.price ?? 0).toLocaleString('fr-FR')} FCFA`;
    if (this.selectedVariant) return `${this.selectedVariant.price.toLocaleString('fr-FR')} FCFA`;

    // Combinaison inexistante : afficher la fourchette de prix
    const min = Math.min(...variants.map(v => v.price));
    const max = Math.max(...variants.map(v => v.price));
    return min === max
      ? `${min.toLocaleString('fr-FR')} FCFA`
      : `${min.toLocaleString('fr-FR')} - ${max.toLocaleString('fr-FR')} FCFA`;
  }

  get currentStock(): number {
    if (!this.product) return 0;
    if (!this.product.variants?.length) return this.product.stock || 0;
    return this.selectedVariant?.stock || 0;
  }

  /** « Pointure », « Contenance » ou « Format » selon les valeurs proposées. */
  get sizeLabel(): string {
    const sizes = this.uniqueSizes;
    if (sizes.every(s => /^\d+$/.test(s))) return 'Pointure';
    if (sizes.every(s => /\d\s*ml$/i.test(s))) return 'Contenance';
    if (sizes.every(s => /cm$/i.test(s))) return 'Format';
    return 'Taille';
  }

  get productOccasions(): Occasion[] {
    return OCCASIONS.filter(o => this.product?.occasions?.includes(o.slug));
  }

  setQuantity(diff: number) {
    const max = this.currentStock > 0 ? this.currentStock : 99;
    this.quantity = Math.max(1, Math.min(max, this.quantity + diff));
  }

  setRating(stars: number) {
    this.reviewForm.rating = stars;
  }

  /** Renvoie false si le texte à personnaliser manque encore. */
  addToCart(event?: Event): boolean {
    if (event) event.stopPropagation();
    if (!this.product) return false;

    this.personalizationMissing = !!this.product.isPersonalizable && !this.personalization.trim();
    if (this.personalizationMissing) return false;

    this.store.dispatch(addToCart({
      product: toCartProduct(this.product, this.selectedVariant, this.product.isPersonalizable ? this.personalization : undefined),
      quantity: this.quantity,
    }));
    this.toast.success('Ajouté au panier', `${this.quantity}x ${this.product.name}`);
    return true;
  }

  buyNow(event?: Event) {
    if (this.addToCart(event)) this.router.navigate(['/cart']);
  }

  submitReview() {
    if (!this.product || !this.authService.isLoggedIn) return;
    if (this.reviewForm.rating === 0) return;
    
    this.isSubmittingReview = true;
    this.reviewsService.create(this.product._id, this.reviewForm.rating, this.reviewForm.comment).subscribe({
      next: () => {
        this.isSubmittingReview = false;
        this.reviewSuccess = true;
        this.reviewForm = { email: '', comment: '', rating: 0 };
        this.toast.success('Avis publié !', 'Merci pour votre retour.');
        this.loadReviews();
        setTimeout(() => this.reviewSuccess = false, 5000);
      },
      error: () => { this.isSubmittingReview = false; }
    });
  }

  get uniqueColors(): string[] {
    if (!this.product || !this.product.variants) return [];
    return [...new Set(this.product.variants.map(v => v.attributes?.color).filter(Boolean) as string[])];
  }

  get uniqueSizes(): string[] {
    if (!this.product || !this.product.variants) return [];
    return [...new Set(this.product.variants.map(v => v.attributes?.size).filter(Boolean) as string[])];
  }

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn;
  }
}
