import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { CartItem } from '../../core/store/cart/cart.reducer';
import { selectCartItems, selectCartTotalPrice, selectCartTotalCount } from '../../core/store/cart/cart.selectors';
import { removeFromCart, updateQuantity, clearCart } from '../../core/store/cart/cart.actions';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss'
})
export class CartComponent {
  cartItems$: Observable<CartItem[]>;
  totalPrice$: Observable<number>;
  cartItemCount$: Observable<number>;

  constructor(private store: Store) {
    this.cartItems$ = this.store.select(selectCartItems);
    this.totalPrice$ = this.store.select(selectCartTotalPrice);
    this.cartItemCount$ = this.store.select(selectCartTotalCount);
  }

  increaseQuantity(item: CartItem) {
    this.store.dispatch(updateQuantity({ 
      productId: item.product.id, 
      variant: item.product.variant,
      quantity: item.quantity + 1 
    }));
  }

  decreaseQuantity(item: CartItem) {
    if (item.quantity > 1) {
      this.store.dispatch(updateQuantity({ 
        productId: item.product.id, 
        variant: item.product.variant,
        quantity: item.quantity - 1 
      }));
    }
  }

  removeItem(productId: string, variant?: string) {
    this.store.dispatch(removeFromCart({ productId, variant }));
  }

  clearAll() {
    this.store.dispatch(clearCart());
  }
}
