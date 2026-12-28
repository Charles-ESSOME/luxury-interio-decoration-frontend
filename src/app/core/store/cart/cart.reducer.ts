import { createReducer, on } from '@ngrx/store';
import * as CartActions from './cart.actions';
import { CartProduct } from './cart-product';

export interface CartItem {
    product: CartProduct;
    quantity: number;
}

export interface CartState {
    items: CartItem[];
    total: number;
}

/** Une ligne du panier : même article, même variante et même texte personnalisé. */
const sameLine = (a: CartProduct, b: CartProduct): boolean =>
    a.id === b.id && a.variant === b.variant && a.personalization === b.personalization;

// Persistance Helper Functions
// Nouvelle clé : les paniers d'avant la boutique cadeaux contiennent des articles retirés.
const CART_STORAGE_KEY = 'lunea_cart';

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
        const existingItem = state.items.find(item => sameLine(item.product, product));
        let newItems;

        if (existingItem) {
            newItems = state.items.map(item =>
                sameLine(item.product, product)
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

    on(CartActions.removeFromCart, (state, { product }) => {
        const newItems = state.items.filter(item => !sameLine(item.product, product));
        const newState = {
            ...state,
            items: newItems,
            total: calculateTotal(newItems)
        };
        saveStateToStorage(newState);
        return newState;
    }),

    on(CartActions.updateQuantity, (state, { product, quantity }) => {
        const newItems = state.items.map(item =>
            sameLine(item.product, product)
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
