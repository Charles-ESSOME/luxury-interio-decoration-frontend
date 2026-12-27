import { Component, DestroyRef, OnInit, inject, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { addToCart } from '../../../core/store/cart/cart.actions';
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
    if (!this.product) return 'assets/design/placeholder.png';
    const primary = this.product.images.find(img => img.isPrimary);
    return primary?.url ?? this.product.images[0]?.url ?? 'assets/design/placeholder.png';
  }

  getDisplayImage(): string {
    if (!this.product || this.product.images.length === 0) return 'assets/design/placeholder.png';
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

  get currentPrice(): string {
    if (!this.product) return '';
    
    // S'il y a des variantes, essayer de trouver la correspondance exacte
    if (this.product.variants && this.product.variants.length > 0) {
      const match = this.product.variants.find(v => 
        (this.uniqueColors.length === 0 || v.attributes?.color === this.selectedColor) &&
        (this.uniqueSizes.length === 0 || v.attributes?.size === this.selectedSize)
      );
      
      if (match) {
        return `${match.price.toLocaleString('fr-FR')} FCFA`;
      }
      
      // Sinon, afficher la fourchette de prix
      const MathMin = Math.min(...this.product.variants.map(v => v.price));
      const MathMax = Math.max(...this.product.variants.map(v => v.price));
      
      if (MathMin === MathMax) {
        return `${MathMin.toLocaleString('fr-FR')} FCFA`;
      }
      return `${MathMin.toLocaleString('fr-FR')} - ${MathMax.toLocaleString('fr-FR')} FCFA`;
    }
    
    // Pas de variantes
    return `${(this.product.price ?? 0).toLocaleString('fr-FR')} FCFA`;
  }

  get currentStock(): number {
    if (!this.product) return 0;
    if (!this.product.variants || this.product.variants.length === 0) return this.product.stock || 0;
    
    const match = this.product.variants.find(v => 
        (this.uniqueColors.length === 0 || v.attributes?.color === this.selectedColor) &&
        (this.uniqueSizes.length === 0 || v.attributes?.size === this.selectedSize)
    );
    return match ? (match.stock || 0) : 0;
  }

  setQuantity(diff: number) {
    const max = this.currentStock > 0 ? this.currentStock : 99;
    this.quantity = Math.max(1, Math.min(max, this.quantity + diff));
  }

  setRating(stars: number) {
    this.reviewForm.rating = stars;
  }

  addToCart(event?: Event) {
    if (event) event.stopPropagation();
    if (!this.product) return;
    
    let price = this.product.price ?? 0;
    let variantDetails = '';
    
    if (this.product.variants && this.product.variants.length > 0) {
      const match = this.product.variants.find(v => 
        (this.uniqueColors.length === 0 || v.attributes?.color === this.selectedColor) &&
        (this.uniqueSizes.length === 0 || v.attributes?.size === this.selectedSize)
      );
      
      if (match) {
        price = match.price;
        variantDetails = `${this.selectedColor}${this.selectedSize ? ' - ' + this.selectedSize : ''}`;
      } else {
        price = this.product.variants[0].price; // fallback
      }
    }

    const cartProduct = {
      id: this.product._id,
      name: this.product.name,
      price: price,
      image: this.getPrimaryImage(),
      variant: variantDetails || undefined
    };
    this.store.dispatch(addToCart({ product: cartProduct, quantity: this.quantity }));
    this.toast.success('Ajouté au panier', `${this.quantity}x ${this.product.name}`);
  }

  buyNow(event?: Event) {
    if (event) event.stopPropagation();
    this.addToCart(event);
    this.router.navigate(['/cart']);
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
