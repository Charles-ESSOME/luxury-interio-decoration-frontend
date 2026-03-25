import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable, take } from 'rxjs';
import { CartItem } from '../../core/store/cart/cart.reducer';
import { selectCartItems, selectCartTotalPrice } from '../../core/store/cart/cart.selectors';
import { clearCart } from '../../core/store/cart/cart.actions';
import { OrdersService, CreateOrderDto } from '../../core/services/orders.service';
import { PaymentsService } from '../../core/services/payments.service';
import { AuthService } from '../../core/services/auth.service';
import { environment } from '../../../environments/environment';

declare var FlutterwaveCheckout: any;

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule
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

  shippingForm = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    street: ['', Validators.required],
    city: ['', Validators.required],
    country: ['Cameroun', Validators.required],
    zip: [''],
    notes: ['']
  });

  paymentMethod = 'om_momo'; // 'om_momo' | 'card' | 'paypal'
  momoProvider = 'orange'; // 'orange' | 'mtn'

  constructor(
    private store: Store,
    private fb: FormBuilder,
    private ordersService: OrdersService,
    private paymentsService: PaymentsService,
    private authService: AuthService,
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
  }

  nextStep() {
    if (this.currentStep === 1 && this.shippingForm.valid) {
      this.currentStep = 2;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  validateOrder() {
    if (this.shippingForm.invalid) return;
    
    this.isLoading = true;
    this.orderError = '';

    this.cartItems$.pipe(take(1)).subscribe(items => {
      this.totalPrice$.pipe(take(1)).subscribe(total => {
        
        const orderData: CreateOrderDto = {
          items: items.map(item => ({
            productId: item.product.id,
            productName: item.product.name,
            variantLabel: item.product.variant,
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
            phone: this.shippingForm.value.phone!
          },
          subtotal: total,
          shippingFee: 0,
          discount: 0,
          totalAmount: total,
          paymentMethod: this.paymentMethod,
          notes: this.shippingForm.value.notes || undefined
        };

        // Step 1: Create the order in our backend
        this.ordersService.create(orderData).subscribe({
          next: (order) => {
            // Step 2: Open Flutterwave Inline Modal
            const paymentOptions = this.paymentMethod === 'om_momo' ? 'mobilemoneyfranco' : this.paymentMethod === 'paypal' ? 'paypal' : 'card';
            
            FlutterwaveCheckout({
              public_key: environment?.flutterwavePublicKey,
              tx_ref: `DL-${order._id}-${Date.now()}`,
              amount: total,
              currency: 'XAF',
              payment_options: paymentOptions,
              customer: {
                email: this.shippingForm.value.email!,
                phone_number: this.shippingForm.value.phone!,
                name: `${this.shippingForm.value.firstName} ${this.shippingForm.value.lastName}`,
              },
              customizations: {
                title: 'Dread Locks by CM²',
                description: `Paiement - Commande #${order._id.slice(-6)}`,
                logo: 'https://dreadlocks-by-cm2.com/assets/logo.png',
              },
              callback: (response: any) => {
                // Verify transaction after successful payment
                const txId = response.transaction_id || response.id;
                this.paymentsService.verifyFlutterwavePayment(txId).subscribe({
                  next: (res) => {
                    this.store.dispatch(clearCart());
                    this.router.navigate(['/checkout/verify'], { queryParams: { transaction_id: txId, status: res.status } });
                  },
                  error: () => {
                    this.isLoading = false;
                    this.orderError = "Erreur lors de la vérification du paiement. Contactez le support avec votre ID de commande.";
                  }
                });
              },
              onclose: () => {
                this.isLoading = false;
                // Just close the modal, allow the user to try again
              }
            });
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
}
