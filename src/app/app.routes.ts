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
            'LUNÉA | Coffrets et cadeaux personnalisés à Douala',
            'Boutique de cadeaux à Douala, Cameroun : coffrets, parfums, tableaux personnalisés, babouches, chaussures et friandises pour chaque occasion.',
        ),
    },
    {
        path: 'about', loadComponent: () => import('./pages/about/about.component').then(m => m.AboutComponent),
        data: seo(
            'À propos de notre boutique de cadeaux',
            'LUNÉA, boutique de cadeaux à Douala : coffrets, articles personnalisés et attentions choisies avec soin pour les moments qui comptent.',
        ),
    },
    {
        path: 'blog', loadComponent: () => import('./pages/blog/blog.component').then(m => m.BlogComponent),
        data: seo(
            'Blog : conseils et idées cadeaux',
            'Idées cadeaux et conseils pour la Saint-Valentin, un anniversaire, un mariage ou une naissance, selon la personne et le budget. Le blog de LUNÉA.',
        ),
    },
    { path: 'blog/:slug', loadComponent: () => import('./pages/blog/blog-detail.component').then(m => m.BlogDetailComponent) },
    {
        path: 'contact', loadComponent: () => import('./pages/contact/contact.component').then(m => m.ContactComponent),
        data: seo(
            'Contact : boutique de cadeaux à Douala',
            'Besoin d\'une idée cadeau, d\'un article personnalisé ou d\'aide sur une commande ? Contactez LUNÉA, boutique de cadeaux à Bonamoussadi, Douala.',
        ),
    },
    { path: 'products', loadChildren: () => import('./pages/products/products.routes').then(m => m.productRoutes) },
    { path: 'categories/:category', loadComponent: () => import('./pages/products/product-list/product-list.component').then(m => m.ProductListComponent) },
    { path: 'occasions/:occasion', loadComponent: () => import('./pages/products/product-list/product-list.component').then(m => m.ProductListComponent) },
    { path: 'auth', loadChildren: () => import('./pages/auth/auth.routes').then(m => m.authRoutes), data: privatePage('Mon compte') },
    { path: 'cart', component: CartComponent, data: privatePage('Mon panier') },
    { path: 'checkout', component: CheckoutComponent, data: privatePage('Paiement') },
    { path: 'checkout/verify', loadComponent: () => import('./pages/checkout/checkout-verify/checkout-verify.component').then(m => m.CheckoutVerifyComponent), data: privatePage('Vérification du paiement') },
    {
        path: 'gallery', loadComponent: () => import('./pages/gallery/gallery.component').then(m => m.GalleryComponent),
        data: seo(
            'Galerie d\'inspirations cadeaux',
            'Emballages, bouquets et mises en scène : des idées en images pour offrir à la Saint-Valentin, à un anniversaire, un mariage ou une naissance.',
        ),
    },
    { path: '**', loadComponent: () => import('./pages/not-found/not-found.component').then(m => m.NotFoundComponent) },
];
