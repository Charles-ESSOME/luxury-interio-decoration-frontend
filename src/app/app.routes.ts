import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { CartComponent } from './pages/cart/cart.component';
import { CheckoutComponent } from './pages/checkout/checkout.component';
import { RouteSeo } from './core/services/seo.service';

/** Raccourci pour `data.seo`, lu par SeoService à chaque navigation. */
const seo = (title: string, description: string): { seo: RouteSeo } => ({ seo: { title, description } });

/** Pages personnelles : jamais dans les résultats de recherche. */
const privatePage = (title: string): { seo: RouteSeo } => ({
    seo: { title, description: `${title} sur la boutique LUNÉA.`, noindex: true },
});

export const routes: Routes = [
    {
        path: '', component: HomeComponent,
        data: seo(
            'LUNÉA | Décoration d\'intérieur haut de gamme à Douala',
            'Boutique de décoration d\'intérieur à Douala, Cameroun : tableaux, miroirs, horloges murales et accessoires déco à commander en ligne.',
        ),
    },
    {
        path: 'about', loadComponent: () => import('./pages/about/about.component').then(m => m.AboutComponent),
        data: seo(
            'À propos de notre boutique de décoration',
            'Découvrez l\'histoire et les valeurs de LUNÉA, boutique de décoration d\'intérieur à Douala : pièces choisies avec soin, design élégant, livraison soignée.',
        ),
    },
    {
        path: 'blog', loadComponent: () => import('./pages/blog/blog.component').then(m => m.BlogComponent),
        data: seo(
            'Blog : conseils et tendances déco',
            'Conseils, guides et tendances pour décorer votre intérieur : choisir un tableau, placer un miroir, composer un mur décoratif. Le blog de LUNÉA.',
        ),
    },
    { path: 'blog/:slug', loadComponent: () => import('./pages/blog/blog-detail.component').then(m => m.BlogDetailComponent) },
    {
        path: 'contact', loadComponent: () => import('./pages/contact/contact.component').then(m => m.ContactComponent),
        data: seo(
            'Contact : boutique de décoration à Douala',
            'Une question sur un produit, une commande ou un projet déco ? Contactez LUNÉA, boutique de décoration à Bonamoussadi, Douala.',
        ),
    },
    { path: 'products', loadChildren: () => import('./pages/products/products.routes').then(m => m.productRoutes) },
    { path: 'categories/:category', loadComponent: () => import('./pages/products/product-list/product-list.component').then(m => m.ProductListComponent) },
    { path: 'auth', loadChildren: () => import('./pages/auth/auth.routes').then(m => m.authRoutes), data: privatePage('Mon compte') },
    { path: 'cart', component: CartComponent, data: privatePage('Mon panier') },
    { path: 'checkout', component: CheckoutComponent, data: privatePage('Paiement') },
    { path: 'checkout/verify', loadComponent: () => import('./pages/checkout/checkout-verify/checkout-verify.component').then(m => m.CheckoutVerifyComponent), data: privatePage('Vérification du paiement') },
    {
        path: 'gallery', loadComponent: () => import('./pages/gallery/gallery.component').then(m => m.GalleryComponent),
        data: seo(
            'Galerie d\'inspirations déco',
            'Des idées de décoration pour le salon, la chambre et chaque pièce de la maison : photos et mises en situation des pièces LUNÉA.',
        ),
    },
    { path: '**', loadComponent: () => import('./pages/not-found/not-found.component').then(m => m.NotFoundComponent) },
];
