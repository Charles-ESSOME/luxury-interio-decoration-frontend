import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { CartItem } from '../../core/store/cart/cart.reducer';
import { selectCartItems, selectCartTotalPrice, selectCartTotalCount } from '../../core/store/cart/cart.selectors';
import { removeFromCart, updateQuantity, clearCart } from '../../core/store/cart/cart.actions';

@Component({
    selector: 'app-cart',
    standalone: true,
    imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatDividerModule],
    template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 class="text-3xl font-heading font-extrabold tracking-tight text-gray-900 mb-8">Votre Panier</h1>

      <div class="mt-8 lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start" *ngIf="(cartItems$ | async)?.length; else emptyCart">
        
        <!-- Cart Items -->
        <section aria-labelledby="cart-heading" class="lg:col-span-7">
          <ul role="list" class="border-t border-b border-gray-200 divide-y divide-gray-200">
            <li class="flex py-6 sm:py-10" *ngFor="let item of cartItems$ | async">
              <div class="flex-shrink-0">
                <img [src]="item.product.image" [alt]="item.product.name" class="w-24 h-24 rounded-md object-center object-cover sm:w-32 sm:h-32">
              </div>

              <div class="ml-4 flex-1 flex flex-col justify-between sm:ml-6">
                <div class="relative pr-9 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:pr-0">
                  <div>
                    <div class="flex justify-between">
                      <h3 class="text-sm">
                        <a [routerLink]="['/products', item.product.slug]" class="font-medium text-gray-700 hover:text-gray-800">
                          {{ item.product.name }}
                        </a>
                      </h3>
                    </div>
                    <div class="mt-1 flex text-sm">
                      <p class="text-gray-500">{{ item.product.category }}</p>
                    </div>
                    <p class="mt-1 text-sm font-medium text-gray-900">{{ item.product.price }} €</p>
                  </div>

                  <div class="mt-4 sm:mt-0 sm:pr-9 flex items-center">
                    <button mat-icon-button (click)="decreaseQuantity(item)" [disabled]="item.quantity <= 1">
                      <mat-icon>remove</mat-icon>
                    </button>
                    <span class="mx-2 text-gray-700 font-medium">{{ item.quantity }}</span>
                    <button mat-icon-button (click)="increaseQuantity(item)">
                      <mat-icon>add</mat-icon>
                    </button>

                    <div class="absolute top-0 right-0">
                      <button type="button" class="-m-2 p-2 inline-flex text-gray-400 hover:text-gray-500" (click)="removeItem(item.product.id)">
                        <span class="sr-only">Supprimer</span>
                        <mat-icon>close</mat-icon>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </section>

        <!-- Order summary -->
        <section aria-labelledby="summary-heading" class="mt-16 bg-gray-50 rounded-lg px-4 py-6 sm:p-6 lg:p-8 lg:mt-0 lg:col-span-5 border border-gray-200">
          <h2 id="summary-heading" class="text-lg font-medium text-gray-900">Résumé de la commande</h2>

          <dl class="mt-6 space-y-4">
            <div class="flex items-center justify-between">
              <dt class="text-sm text-gray-600">Sous-total ({{ cartItemCount$ | async }} articles)</dt>
              <dd class="text-sm font-medium text-gray-900">{{ totalPrice$ | async | number:'1.2-2' }} €</dd>
            </div>
            <div class="flex items-center justify-between border-t border-gray-200 pt-4">
              <dt class="flex items-center text-sm text-gray-600">
                <span>Frais de livraison</span>
              </dt>
              <dd class="text-sm font-medium text-gray-900">Gratuit</dd>
            </div>
            <div class="flex items-center justify-between border-t border-gray-200 pt-4">
              <dt class="text-base font-medium text-gray-900">Total TTC</dt>
              <dd class="text-base font-bold text-gray-900">{{ totalPrice$ | async | number:'1.2-2' }} €</dd>
            </div>
          </dl>

          <div class="mt-6">
            <button mat-flat-button color="primary" class="w-full !py-6" routerLink="/checkout">
              Procéder au paiement
            </button>
          </div>
        </section>
      </div>

      <!-- Empty Cart State -->
      <ng-template #emptyCart>
        <div class="text-center py-16 bg-white rounded-lg border border-dashed border-gray-300">
          <mat-icon class="mx-auto h-12 w-12 text-gray-400 scale-[2]">shopping_cart</mat-icon>
          <h3 class="mt-4 text-sm font-medium text-gray-900">Votre panier est vide</h3>
          <p class="mt-1 text-sm text-gray-500">Commencez par ajouter des produits depuis notre boutique.</p>
          <div class="mt-6">
            <button mat-flat-button color="primary" routerLink="/products">
              Découvrir la boutique
            </button>
          </div>
        </div>
      </ng-template>
    </div>
  `,
    styles: []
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
        this.store.dispatch(updateQuantity({ productId: item.product.id, quantity: item.quantity + 1 }));
    }

    decreaseQuantity(item: CartItem) {
        if (item.quantity > 1) {
            this.store.dispatch(updateQuantity({ productId: item.product.id, quantity: item.quantity - 1 }));
        }
    }

    removeItem(productId: string) {
        this.store.dispatch(removeFromCart({ productId }));
    }
}
