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
import { AuthService } from '../../core/services/auth.service';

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

  paymentMethod = 'om_momo'; // 'om_momo' or 'card'
  momoProvider = 'orange'; // 'orange' or 'mtn'

  constructor(
    private store: Store,
    private fb: FormBuilder,
    private ordersService: OrdersService,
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

        this.ordersService.create(orderData).subscribe({
          next: (order) => {
            this.isLoading = false;
            this.currentStep = 3;
            this.store.dispatch(clearCart());
            window.scrollTo({ top: 0, behavior: 'smooth' });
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
