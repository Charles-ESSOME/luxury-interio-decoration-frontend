import { createAction, props } from '@ngrx/store';
import { CartProduct } from './cart-product';

export const addToCart = createAction(
    '[Cart] Add Item',
    props<{ product: CartProduct, quantity: number }>()
);

export const removeFromCart = createAction(
    '[Cart] Remove Item',
    props<{ product: CartProduct }>()
);

export const updateQuantity = createAction(
    '[Cart] Update Quantity',
    props<{ product: CartProduct, quantity: number }>()
);

export const clearCart = createAction(
    '[Cart] Clear Cart'
);
