import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withPreloading, PreloadAllModules, withViewTransitions } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideClientHydration } from '@angular/platform-browser';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideNgxStripe } from 'ngx-stripe';

import { routes } from './app.routes';
import { cartReducer } from './core/store/cart/cart.reducer';
import { httpCacheInterceptor } from './core/interceptors/http-cache.interceptor';
import { authInterceptor } from './core/interceptors/auth.interceptor';

// Les dates du blog sont affichées en français.
registerLocaleData(localeFr);

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withPreloading(PreloadAllModules), withViewTransitions()),
    provideHttpClient(withInterceptors([authInterceptor, httpCacheInterceptor])),
    provideClientHydration(),
    provideAnimationsAsync(),
    provideStore({ cart: cartReducer }),
    provideEffects([]),
    provideNgxStripe('pk_test_placeholder_key') // Replace with real key in production
  ]
};
