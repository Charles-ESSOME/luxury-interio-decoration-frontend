import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of, tap } from 'rxjs';

const cache = new Map<string, { response: HttpResponse<any>; expiry: number }>();
const TTL_MS = 60_000; // 1 minute cache

/**
 * Jamais gardé : l'état d'un paiement change en quelques secondes, et les données d'un client
 * (profil, commandes, code de parrainage) s'afficheraient au client suivant après une reconnexion.
 */
const LIVE_DATA = /\/api\/(payments|auth|users|orders|bookings|referrals)(\/|\?|$)/;

export const httpCacheInterceptor: HttpInterceptorFn = (req, next) => {
    // Only cache GET requests to the API, in the browser (the server process is shared by all visitors)
    if (typeof window === 'undefined' || req.method !== 'GET' || !req.url.includes('/api/')) {
        return next(req);
    }

    if (LIVE_DATA.test(req.url)) return next(req);

    const cached = cache.get(req.urlWithParams);
    if (cached && Date.now() < cached.expiry) {
        return of(cached.response.clone());
    }

    return next(req).pipe(
        tap(event => {
            if (event instanceof HttpResponse) {
                cache.set(req.urlWithParams, {
                    response: event.clone(),
                    expiry: Date.now() + TTL_MS,
                });
            }
        })
    );
};
