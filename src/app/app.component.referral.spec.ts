import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideStore } from '@ngrx/store';
import { AppComponent } from './app.component';
import { AuthService } from './core/services/auth.service';
import { ReferralsService } from './core/services/referrals.service';
import { cartReducer } from './core/store/cart/cart.reducer';

describe('AppComponent : rattachement au parrain', () => {
  let http: HttpTestingController;
  let referrals: ReferralsService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([]), provideHttpClient(), provideHttpClientTesting(),
        provideNoopAnimations(), provideStore({ cart: cartReducer }),
      ],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    referrals = TestBed.inject(ReferralsService);
  });
  afterEach(() => localStorage.clear());

  const validateCall = () => http.expectOne((r) => r.url.endsWith('/referrals/validate'));
  const valid = { valid: true, referrerFirstName: 'Marie', trackingDays: 10 };

  function open() {
    spyOn(referrals, 'captureFromUrl').and.callFake(() => { referrals.store('MARIE-7K2P'); return 'MARIE-7K2P'; });
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('garde le code du visiteur anonyme et annonce l\'invitation', () => {
    const fixture = open();
    validateCall().flush(valid);
    expect(fixture.componentInstance.referralBannerOpen).toBeTrue();
    expect(fixture.componentInstance.referralLinked).toBeFalse();
    expect(referrals.storedCode()).toBe('MARIE-7K2P');
    const { expiresAt } = JSON.parse(localStorage.getItem('referral')!);
    expect(expiresAt).toBeLessThan(Date.now() + 11 * 24 * 3600 * 1000);
  });

  it('rattache le compte dès la connexion, puis oublie le code', () => {
    const fixture = open();
    validateCall().flush(valid);
    TestBed.inject(AuthService).login('paul@example.com', 'x').subscribe();
    http.expectOne((r) => r.url.endsWith('/auth/login')).flush({ accessToken: 'a', refreshToken: 'r', user: { id: '1' } });
    validateCall().flush({ ...valid, linked: true });
    expect(fixture.componentInstance.referralLinked).toBeTrue();
    expect(referrals.storedCode()).toBeNull();
  });

  it('oublie un code refusé', () => {
    const fixture = open();
    validateCall().flush({ valid: false });
    expect(fixture.componentInstance.referralBannerOpen).toBeFalse();
    expect(referrals.storedCode()).toBeNull();
  });
});
