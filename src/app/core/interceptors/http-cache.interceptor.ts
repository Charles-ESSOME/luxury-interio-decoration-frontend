import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of, tap } from 'rxjs';

const cache = new Map<string, { response: HttpResponse<any>; expiry: number }>();
const TTL_MS = 60_000; // 1 minute cache

export const httpCacheInterceptor: HttpInterceptorFn = (req, next) => {
    // Only cache GET requests to the API, in the browser (the server process is shared by all visitors)
    if (typeof window === 'undefined' || req.method !== 'GET' || !req.url.includes('/api/')) {
        return next(req);
    }

    // L'état d'un paiement se relit toutes les quelques secondes : une réponse gardée masquerait la confirmation.
    if (req.url.includes('/payments/')) {
        return next(req);
    }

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
