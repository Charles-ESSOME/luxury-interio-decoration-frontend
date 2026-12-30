import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterModule, Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable, take } from 'rxjs';
import { CartItem } from '../../core/store/cart/cart.reducer';
import { selectCartItems, selectCartTotalPrice } from '../../core/store/cart/cart.selectors';
import { clearCart } from '../../core/store/cart/cart.actions';
import { OrdersService, CreateOrderDto } from '../../core/services/orders.service';
import { PaymentChoice, PaymentsService, paymentErrorMessage } from '../../core/services/payments.service';
import { PaymentChoiceComponent } from './payment-choice/payment-choice.component';
import { AuthService } from '../../core/services/auth.service';
import { ReferralsService, ReferralCodeCheck } from '../../core/services/referrals.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    PaymentChoiceComponent
  ],
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.scss']
})
export class CheckoutComponent implements OnInit {
  currentStep = 1; // 1: Info, 2: Payment, 3: Success
  isLoading = false;
  orderError = '';
  isLoggedIn = false;
  currentUser: any = null;
  
  cartItems$: Observable<CartItem[]>;
  totalPrice$: Observable<number>;

  countries: any[] = [];
  filteredCountries: any[] = [];
  cities: string[] = [];
  isCitiesLoading = false;
  isCountryDropdownOpen = false;
  countrySearch = '';

  shippingForm = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    street: ['', Validators.required],
    city: ['', Validators.required],
    country: ['', Validators.required],
    zip: [''],
    notes: ['']
  });

  // Parrainage et avoir
  referralCode = '';
  referralCheck: ReferralCodeCheck | null = null;
  isCheckingReferral = false;
  /** Parrain déjà rattaché au compte : rien à saisir, le serveur l'applique à la commande. */
  myReferrer: { firstName: string; code: string } | null = null;
  creditBalance = 0;
  useCredit = false;
  cartTotal = 0;

  /** Avoir réellement déduit : plafonné au solde et au total (le serveur recalcule). */
  get creditApplied(): number {
    return this.useCredit ? Math.max(0, Math.min(this.creditBalance, this.cartTotal)) : 0;
  }

  get payable(): number {
    return this.cartTotal - this.creditApplied;
  }

  @ViewChild(PaymentChoiceComponent) private paymentChoice?: PaymentChoiceComponent;

  /** Commande déjà enregistrée mais pas encore réglée : on la reprend telle quelle. */
  private pendingOrderId: string | null = null;

  constructor(
    private store: Store,
    private fb: FormBuilder,
    private http: HttpClient,
    private ordersService: OrdersService,
    private paymentsService: PaymentsService,
    private authService: AuthService,
    private referralsService: ReferralsService,
    private router: Router
  ) {
    this.cartItems$ = this.store.select(selectCartItems);
    this.totalPrice$ = this.store.select(selectCartTotalPrice);
  }

  ngOnInit() {
    window.scrollTo(0, 0);
    
    this.isLoggedIn = this.authService.isLoggedIn;
    this.currentUser = this.authService.currentUser;

    // Cart Check
    this.cartItems$.pipe(take(1)).subscribe(items => {
      if (!items || items.length === 0) {
        this.router.navigate(['/cart']);
      }
    });

    // Prefill if user profile exists
    if (this.currentUser) {
      this.shippingForm.patchValue({
        firstName: this.currentUser.profile?.firstName || '',
        lastName: this.currentUser.profile?.lastName || '',
        email: this.currentUser.email || '',
        phone: this.currentUser.profile?.phone || ''
      });
    }

    this.totalPrice$.pipe(take(1)).subscribe(total => (this.cartTotal = total));

    // Code de parrainage mémorisé (lien ?ref=) : on le vérifie tout de suite.
    const stored = this.referralsService.storedCode();
    if (stored) {
      this.referralCode = stored;
      this.checkReferralCode();
    }

    // Solde d'avoir du client connecté.
    if (this.isLoggedIn) {
      this.referralsService.getMySpace().subscribe({
        next: (space) => {
          this.creditBalance = space.creditBalance || 0;
          this.myReferrer = space.referrer ?? null;
        },
        error: () => (this.creditBalance = 0)
      });
    }

    this.fetchCountries();
  }

  checkReferralCode() {
    const code = this.referralCode.trim();
    this.referralCheck = null;
    if (!code) return;
    this.isCheckingReferral = true;
    this.referralsService.validate(code).subscribe({
      next: (res) => {
        this.referralCheck = res;
        this.isCheckingReferral = false;
        if (res.valid) this.referralsService.store(code, res.trackingDays);
      },
      error: () => {
        this.referralCheck = { valid: false, message: 'Vérification impossible pour le moment. Votre commande reste possible.' };
        this.isCheckingReferral = false;
      }
    });
  }

  clearReferralCode() {
    this.referralCode = '';
    this.referralCheck = null;
    this.referralsService.clearStored();
  }

  fetchCountries() {
    this.http.get<any>('https://countriesnow.space/api/v0.1/countries/flag/images').subscribe({
      next: (res: any) => {
        this.countries = res.data.map((c: any) => ({
          name: c.name,
          flag: c.flag
        })).sort((a: any, b: any) => a.name.localeCompare(b.name));
        this.filteredCountries = [...this.countries];
        
        // If current country is empty, pre-select Cameroun if in list
        if (!this.shippingForm.value.country) {
           const cam = this.countries.find(c => c.name === 'Cameroon' || c.name === 'Cameroun');
           if (cam) this.selectCountry(cam);
        }
      },
      error: (err: any) => console.error('Error fetching countries:', err)
    });
  }

  toggleCountryDropdown() {
    this.isCountryDropdownOpen = !this.isCountryDropdownOpen;
    if (this.isCountryDropdownOpen) {
      this.countrySearch = '';
      this.filteredCountries = [...this.countries];
    }
  }

  filterCountries(event: any) {
    const term = event.target.value.toLowerCase();
    this.filteredCountries = this.countries.filter(c => 
      c.name.toLowerCase().includes(term)
    );
  }

  selectCountry(country: any) {
    this.shippingForm.patchValue({ country: country.name });
    this.isCountryDropdownOpen = false;
    this.onCountryChange(country.name);
  }

  getSelectedCountryFlag(): string {
    const countryName = this.shippingForm.value.country;
    const country = this.countries.find(c => c.name === countryName);
    return country ? country.flag : '';
  }

  onCountryChange(country: string | null) {
    if (!country) return;
    this.isCitiesLoading = true;
    this.cities = [];
    this.shippingForm.patchValue({ city: '' });
    
    this.http.post<any>('https://countriesnow.space/api/v0.1/countries/cities', { country }).subscribe({
      next: (res: any) => {
        this.cities = res.data.sort();
        this.isCitiesLoading = false;
      },
      error: (err: any) => {
        this.isCitiesLoading = false;
        console.error('Error fetching cities:', err);
      }
    });
  }

  nextStep() {
    if (this.currentStep === 1 && this.shippingForm.valid) {
      this.currentStep = 2;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  prevStep() {
    if (this.currentStep > 1) {
      // L'adresse peut changer : la prochaine validation créera une nouvelle commande.
      this.pendingOrderId = null;
      this.currentStep--;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  /** Retour arrière depuis SasPay : le navigateur peut rendre la page figée sur « Traitement... ». */
  @HostListener('window:pageshow', ['$event'])
  onPageShow(event: PageTransitionEvent) {
    if (event.persisted) this.isLoading = false;
  }

  validateOrder() {
    if (this.shippingForm.invalid || this.isLoading) return;

    // Pas de moyen de paiement à choisir quand l'avoir couvre tout.
    const choice = this.paymentChoice?.submit() ?? null;
    if (!choice && this.payable > 0) return;

    if (this.pendingOrderId && choice) {
      this.pay(this.pendingOrderId, choice);
      return;
    }

    this.isLoading = true;
    this.orderError = '';

    this.cartItems$.pipe(take(1)).subscribe(items => {
      this.totalPrice$.pipe(take(1)).subscribe(total => {
        
        const orderData: CreateOrderDto = {
          items: items.map(item => ({
            productId: item.product.id,
            productName: item.product.name,
            variantId: item.product.variantId,
            variantLabel: item.product.variant,
            personalization: item.product.personalization,
            qty: item.quantity,
            unitPrice: item.product.price
          })),
          shippingAddress: {
            firstName: this.shippingForm.value.firstName!,
            lastName: this.shippingForm.value.lastName!,
            street: this.shippingForm.value.street!,
            city: this.shippingForm.value.city!,
            country: this.shippingForm.value.country!,
            zip: this.shippingForm.value.zip || '',
            phone: this.shippingForm.value.phone!,
            email: this.shippingForm.value.email!
          },
          subtotal: total,
          shippingFee: 0,
          discount: 0,
          totalAmount: total,
          paymentMethod: 'saspay',
          notes: this.shippingForm.value.notes || undefined,
          referralCode: this.referralCheck?.valid ? this.referralCode.trim() : undefined,
          creditToUse: this.creditApplied || undefined
        };

        // Step 1: Create the order in our backend
        this.ordersService.create(orderData).subscribe({
          next: (order) => {
            this.referralsService.clearStored();

            // Le serveur recalcule le montant : on se fie à order.totalAmount.
            const amountToPay = order.totalAmount;

            // Commande entièrement réglée avec l'avoir : pas de paiement en ligne.
            if (amountToPay <= 0) {
              this.store.dispatch(clearCart());
              this.isLoading = false;
              this.currentStep = 3;
              window.scrollTo({ top: 0, behavior: 'smooth' });
              return;
            }

            this.pendingOrderId = order._id;
            if (choice) {
              this.pay(order._id, choice);
            } else {
              // L'avoir a baissé entre-temps : il reste un montant à régler.
              this.useCredit = false;
              this.isLoading = false;
              this.orderError = 'Votre avoir ne couvre plus toute la commande. Choisissez un moyen de paiement pour le reste.';
            }
          },
          error: (err) => {
            this.isLoading = false;
            this.orderError = "Une erreur est survenue lors de la création de votre commande. Veuillez réessayer.";
            console.error('Order Error:', err);
          }
        });
      });
    });
  }

  /** Lance le paiement, puis attend la confirmation sur /checkout/verify. */
  private pay(orderId: string, choice: PaymentChoice) {
    this.isLoading = true;
    this.orderError = '';
    this.paymentsService.start(orderId, choice).subscribe({
      next: (res) => {
        if (res.checkoutUrl && res.status !== 'paid') {
          window.location.href = res.checkoutUrl;
        } else if (res.status === 'failed') {
          this.isLoading = false;
          this.orderError = 'Le paiement a été refusé. Vérifiez le numéro, l\'opérateur et le solde, puis réessayez.';
        } else {
          this.router.navigate(['/checkout/verify'], {
            queryParams: { order_id: orderId },
            state: { phone: choice.method === 'other' ? '' : choice.phone }
          });
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.orderError = paymentErrorMessage(err);
      }
    });
  }
}
