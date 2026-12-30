import { HttpRequest, HttpResponse } from '@angular/common/http';
import { of } from 'rxjs';
import { httpCacheInterceptor } from './http-cache.interceptor';

describe('httpCacheInterceptor', () => {
  const callTwice = (url: string): number => {
    let calls = 0;
    const next = () => { calls++; return of(new HttpResponse({ status: 200, body: calls })); };
    for (let i = 0; i < 2; i++) httpCacheInterceptor(new HttpRequest('GET', url), next).subscribe();
    return calls;
  };

  it('garde la réponse du catalogue', () => {
    expect(callTwice('/api/products?spec=1')).toBe(1);
  });

  it('relit toujours l\'état d\'un paiement', () => {
    expect(callTwice('/api/payments/saspay/orders/1/status')).toBe(2);
  });

  it('ne garde jamais les données personnelles d\'un client', () => {
    for (const url of ['/api/auth/me', '/api/orders/me', '/api/referrals/me']) expect(callTwice(url)).toBe(2);
  });
});
