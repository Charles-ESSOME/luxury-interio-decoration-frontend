import { HttpBackend, HttpEvent, HttpRequest, HttpXhrBackend } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, timeout } from 'rxjs';

const API_PREFIX = '/api/';
const API_TIMEOUT_MS = 5000;

/**
 * Dans le navigateur, `/api` passe par Nginx. Pendant le rendu serveur il n'y a pas de
 * Nginx devant : on appelle directement l'API à l'adresse interne API_INTERNAL_URL.
 */
@Injectable()
export class ServerApiBackend implements HttpBackend {
  private readonly apiBase = process.env['API_INTERNAL_URL'] || 'http://backend:3000';

  constructor(private xhr: HttpXhrBackend) {}

  handle(req: HttpRequest<unknown>): Observable<HttpEvent<unknown>> {
    const { pathname } = new URL(req.url, 'http://localhost');
    const target = pathname.startsWith(API_PREFIX)
      ? req.clone({ url: `${this.apiBase}/${pathname.slice(API_PREFIX.length)}` })
      : req;
    // Une API lente ne doit pas bloquer l'affichage de la page.
    return this.xhr.handle(target).pipe(timeout(API_TIMEOUT_MS));
  }
}
