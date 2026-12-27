import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    // Rendu serveur : pas de session, les pages publiques sont anonymes.
    if (typeof window === 'undefined') return next(req);

    const token = localStorage.getItem('accessToken');

    if (token) {
        const cloned = req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`,
            },
        });
        return next(cloned);
    }

    return next(req);
};
