import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { CartComponent } from './pages/cart/cart.component';
import { CheckoutComponent } from './pages/checkout/checkout.component';
import { BookingComponent } from './pages/services/booking/booking.component';

export const routes: Routes = [
    { path: '', component: HomeComponent },
    { path: 'products', loadChildren: () => import('./pages/products/products.routes').then(m => m.productRoutes) },
    { path: 'services', component: BookingComponent },
    { path: 'auth', loadChildren: () => import('./pages/auth/auth.routes').then(m => m.authRoutes) },
    { path: 'cart', component: CartComponent },
    { path: 'checkout', component: CheckoutComponent }
];
