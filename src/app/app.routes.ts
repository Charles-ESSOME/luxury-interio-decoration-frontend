import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { CartComponent } from './pages/cart/cart.component';
import { CheckoutComponent } from './pages/checkout/checkout.component';
import { BookingComponent } from './pages/services/booking/booking.component';

export const routes: Routes = [
    { path: '', component: HomeComponent },
    { path: 'about', loadComponent: () => import('./pages/about/about.component').then(m => m.AboutComponent) },
    { path: 'blog', loadComponent: () => import('./pages/blog/blog.component').then(m => m.BlogComponent) },
    { path: 'blog/:slug', loadComponent: () => import('./pages/blog/blog-detail.component').then(m => m.BlogDetailComponent) },
    { path: 'contact', loadComponent: () => import('./pages/contact/contact.component').then(m => m.ContactComponent) },
    { path: 'products', loadChildren: () => import('./pages/products/products.routes').then(m => m.productRoutes) },
    { path: 'services', component: BookingComponent },
    { path: 'auth', loadChildren: () => import('./pages/auth/auth.routes').then(m => m.authRoutes) },
    { path: 'cart', component: CartComponent },
    { path: 'checkout', component: CheckoutComponent },
    { path: 'checkout/verify', loadComponent: () => import('./pages/checkout/checkout-verify/checkout-verify.component').then(m => m.CheckoutVerifyComponent) },
    { path: 'gallery', loadComponent: () => import('./pages/gallery/gallery.component').then(m => m.GalleryComponent) }
];
