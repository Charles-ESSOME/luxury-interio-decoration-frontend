import { createAction, props } from '@ngrx/store';

export const addToCart = createAction(
    '[Cart] Add Item',
    props<{ product: any, quantity: number }>()
);

export const removeFromCart = createAction(
    '[Cart] Remove Item',
    props<{ productId: string, variant?: string }>()
);

export const updateQuantity = createAction(
    '[Cart] Update Quantity',
    props<{ productId: string, variant?: string, quantity: number }>()
);

export const clearCart = createAction(
    '[Cart] Clear Cart'
);
