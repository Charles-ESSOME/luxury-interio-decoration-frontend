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

// Persistance Helper Functions
const CART_STORAGE_KEY = 'décoration intérieure_cart';

const loadSavedState = (): CartState | undefined => {
    try {
        if (typeof window !== 'undefined' && window.localStorage) {
            const savedState = localStorage.getItem(CART_STORAGE_KEY);
            return savedState ? JSON.parse(savedState) : undefined;
        }
    } catch (e) {
        console.error('Error loading cart from storage', e);
    }
    return undefined;
};

const saveStateToStorage = (state: CartState) => {
    try {
        if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state));
        }
    } catch (e) {
        console.error('Error saving cart to storage', e);
    }
};

export const initialState: CartState = loadSavedState() || {
    items: [],
    total: 0
};

const calculateTotal = (items: CartItem[]): number => {
    return items.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
};

export const cartReducer = createReducer(
    initialState,

    on(CartActions.addToCart, (state, { product, quantity }) => {
        const existingItem = state.items.find(item => 
            item.product.id === product.id && item.product.variant === product.variant
        );
        let newItems;

        if (existingItem) {
            newItems = state.items.map(item =>
                (item.product.id === product.id && item.product.variant === product.variant)
                    ? { ...item, quantity: item.quantity + quantity }
                    : item
            );
        } else {
            newItems = [...state.items, { product, quantity }];
        }

        const newState = {
            ...state,
            items: newItems,
            total: calculateTotal(newItems)
        };
        saveStateToStorage(newState);
        return newState;
    }),

    on(CartActions.removeFromCart, (state, { productId, variant }) => {
        const newItems = state.items.filter(item => 
            !(item.product.id === productId && item.product.variant === variant)
        );
        const newState = {
            ...state,
            items: newItems,
            total: calculateTotal(newItems)
        };
        saveStateToStorage(newState);
        return newState;
    }),

    on(CartActions.updateQuantity, (state, { productId, variant, quantity }) => {
        const newItems = state.items.map(item =>
            (item.product.id === productId && item.product.variant === variant)
                ? { ...item, quantity }
                : item
        );
        const newState = {
            ...state,
            items: newItems,
            total: calculateTotal(newItems)
        };
        saveStateToStorage(newState);
        return newState;
    }),

    on(CartActions.clearCart, () => {
        const newState = { items: [], total: 0 };
        saveStateToStorage(newState);
        return newState;
    })
);
