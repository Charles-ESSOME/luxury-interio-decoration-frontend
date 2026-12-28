import { Product } from '../../services/products.service';
import { addToCart, removeFromCart } from './cart.actions';
import { needsOptions, toCartProduct } from './cart-product';
import { cartReducer } from './cart.reducer';

const tableau = {
  _id: 'p1', slug: 'tableau', name: 'Tableau', price: 18000, images: [], isPersonalizable: true,
  variants: [{ sku: 'T-30', attributes: { size: '30 × 40 cm' }, price: 18000, stock: 3 }, { sku: 'T-70', attributes: { size: '70 × 100 cm' }, price: 42000, stock: 2 }],
} as unknown as Product;

describe('articles du panier', () => {
  it('reprend le prix et la référence de la variante choisie', () => {
    const item = toCartProduct(tableau, tableau.variants[1], ' Awa & Paul ');
    expect(item.price).toBe(42000);
    expect(item.variant).toBe('70 × 100 cm');
    expect(item.variantId).toBe('T-70');
    expect(item.personalization).toBe('Awa & Paul');
  });

  it('demande de passer par la fiche quand il y a un choix à faire', () => {
    expect(needsOptions(tableau)).toBeTrue();
    expect(needsOptions({ ...tableau, variants: [], isPersonalizable: false })).toBeFalse();
  });

  it('garde sur deux lignes le même article avec deux textes différents', () => {
    let state = { items: [], total: 0 } as Parameters<typeof cartReducer>[0];
    for (const text of ['Awa', 'Paul', 'Paul']) {
      state = cartReducer(state, addToCart({ product: toCartProduct(tableau, tableau.variants[0], text), quantity: 1 }));
    }
    expect(state!.items.map((i) => i.quantity)).toEqual([1, 2]);
    state = cartReducer(state, removeFromCart({ product: state!.items[0].product }));
    expect(state!.items.map((i) => i.product.personalization)).toEqual(['Paul']);
  });
});
