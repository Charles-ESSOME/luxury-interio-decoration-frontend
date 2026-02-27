import { createReducer, on } from '@ngrx/store';
import * as CartActions from './cart.actions';

export interface CartItem {
    product: any;
    quantity: number;
}

export interface CartState {
    items: CartItem[];
    total: number;
}

export const initialState: CartState = {
    items: [],
    total: 0
};

const calculateTotal = (items: CartItem[]): number => {
    return items.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
};

export const cartReducer = createReducer(
    initialState,

    on(CartActions.addToCart, (state, { product, quantity }) => {
        const existingItem = state.items.find(item => item.product.id === product.id);
        let newItems;

        if (existingItem) {
            newItems = state.items.map(item =>
                item.product.id === product.id
                    ? { ...item, quantity: item.quantity + quantity }
                    : item
            );
        } else {
            newItems = [...state.items, { product, quantity }];
        }

        return {
            ...state,
            items: newItems,
            total: calculateTotal(newItems)
        };
    }),

    on(CartActions.removeFromCart, (state, { productId }) => {
        const newItems = state.items.filter(item => item.product.id !== productId);
        return {
            ...state,
            items: newItems,
            total: calculateTotal(newItems)
        };
    }),

    on(CartActions.updateQuantity, (state, { productId, quantity }) => {
        const newItems = state.items.map(item =>
            item.product.id === productId
                ? { ...item, quantity }
                : item
        );
        return {
            ...state,
            items: newItems,
            total: calculateTotal(newItems)
        };
    }),

    on(CartActions.clearCart, () => initialState)
);
