import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, catchError, finalize, of, shareReplay, switchMap } from 'rxjs';
import { AuthService } from '../services/auth.service';

/** Renouvellement en cours : partagé par les requêtes lancées en même temps. */
let refreshing: Observable<unknown> | null = null;

/** Vrai si le jeton est expiré ou expire dans les 10 secondes. */
export function isExpired(token: string, now = Date.now()): boolean {
    try {
        const { exp } = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
        return typeof exp === 'number' && exp * 1000 < now + 10_000;
    } catch {
        return false;
    }
}

const withToken = (req: HttpRequest<unknown>) => {
    const token = localStorage.getItem('accessToken');
    return token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
};

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    // Rendu serveur : pas de session, les pages publiques sont anonymes.
    if (typeof window === 'undefined') return next(req);
    if (req.url.endsWith('/auth/refresh')) return next(req);

    const token = localStorage.getItem('accessToken');
    if (!token || !localStorage.getItem('refreshToken') || !isExpired(token)) return next(withToken(req));

    // Le jeton d'accès ne dure que quelques minutes. Sans renouvellement, le client paraît
    // connecté mais l'API le traite en anonyme : ni espace parrainage, ni rattachement au parrain.
    if (!refreshing) {
        const auth = inject(AuthService);
        refreshing = auth.refreshToken().pipe(
            catchError((err: HttpErrorResponse) => {
                if (err.status === 401) auth.logout();
                return of(null);
            }),
            finalize(() => (refreshing = null)),
            shareReplay(1),
        );
    }
    return refreshing.pipe(switchMap(() => next(withToken(req))));
};
