import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { authInterceptor } from './auth.interceptor';

const jwt = (exp: number) => `h.${btoa(JSON.stringify({ exp }))}.s`;
const nowSec = () => Math.floor(Date.now() / 1000);

describe('authInterceptor', () => {
  let client: HttpClient;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()],
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => { http.verify(); localStorage.clear(); });

  it('envoie tel quel un jeton encore valable', () => {
    const token = jwt(nowSec() + 600);
    localStorage.setItem('accessToken', token);
    localStorage.setItem('refreshToken', 'r');
    client.get('/x').subscribe();
    expect(http.expectOne('/x').request.headers.get('Authorization')).toBe(`Bearer ${token}`);
  });

  it('renouvelle une seule fois un jeton expiré pour deux requêtes', () => {
    localStorage.setItem('accessToken', jwt(nowSec() - 60));
    localStorage.setItem('refreshToken', 'r');
    client.get('/x').subscribe();
    client.get('/y').subscribe();
    const fresh = jwt(nowSec() + 600);
    http.expectOne((r) => r.url.endsWith('/auth/refresh')).flush({ accessToken: fresh, refreshToken: 'r2', user: {} });
    for (const url of ['/x', '/y']) {
      expect(http.expectOne(url).request.headers.get('Authorization')).toBe(`Bearer ${fresh}`);
    }
  });

  it('déconnecte le client si la session est terminée', () => {
    localStorage.setItem('accessToken', jwt(nowSec() - 60));
    localStorage.setItem('refreshToken', 'r');
    client.get('/x').subscribe();
    http.expectOne((r) => r.url.endsWith('/auth/refresh')).flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(http.expectOne('/x').request.headers.has('Authorization')).toBeFalse();
    expect(localStorage.getItem('accessToken')).toBeNull();
  });
});
