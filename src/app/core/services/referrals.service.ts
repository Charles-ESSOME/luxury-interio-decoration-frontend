import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ReferralCodeCheck {
  valid: boolean;
  message?: string;
  referrerFirstName?: string;
  bonusPercent?: number;
  trackingDays?: number;
  /** Vrai si le compte connecté est rattaché au parrain côté serveur. */
  linked?: boolean;
}

export interface ReferralSpace {
  /** Parrain du client : appliqué automatiquement à ses commandes. */
  referrer?: { firstName: string; code: string } | null;
  code: string;
  active: boolean;
  settings: { enabled: boolean; bonusPercent: number; trackingDays: number };
  creditBalance: number;
  totals: { referees: number; orders: number; pending: number; validated: number };
  linkedAccounts?: { id: string; name: string; date: string; hasOrdered: boolean }[];
  referrals: { id: string; date: string; refereeName: string; orderAmount: number; bonusAmount: number; status: 'pending' | 'validated' | 'cancelled' }[];
  transactions: { id: string; date: string; type: string; amount: number; balanceAfter: number; note?: string }[];
}

const STORAGE_KEY = 'referral';

@Injectable({ providedIn: 'root' })
export class ReferralsService {
  private apiUrl = `${environment.apiUrl}/referrals`;

  constructor(private http: HttpClient, @Inject(PLATFORM_ID) private platformId: object) {}

  // ── Mémorisation du lien (?ref=CODE) ─────────────────────────────────────────
  /** Lit ?ref= dans l'adresse et mémorise le code pour la durée de suivi. */
  captureFromUrl(trackingDays = 30): string | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    const code = new URLSearchParams(window.location.search).get('ref')?.trim().toUpperCase();
    if (!code) return null;
    this.store(code, trackingDays);
    return code;
  }

  store(code: string, trackingDays = 30) {
    if (!isPlatformBrowser(this.platformId)) return;
    const expiresAt = Date.now() + trackingDays * 24 * 3600 * 1000;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ code: code.trim().toUpperCase(), expiresAt }));
  }

  storedCode(): string | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const { code, expiresAt } = JSON.parse(raw);
      if (!code || Date.now() > expiresAt) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return code;
    } catch {
      return null;
    }
  }

  clearStored() {
    if (isPlatformBrowser(this.platformId)) localStorage.removeItem(STORAGE_KEY);
  }

  /** Départ vers Google : le code suit, car Google peut ramener le client sur une autre adresse du site. */
  googleAuthUrl(): string {
    const code = this.storedCode();
    return `${environment.apiUrl}/auth/google${code ? `?ref=${encodeURIComponent(code)}` : ''}`;
  }

  shareLink(code: string): string {
    const origin = isPlatformBrowser(this.platformId) ? window.location.origin : '';
    return `${origin}/?ref=${encodeURIComponent(code)}`;
  }

  // ── API ──────────────────────────────────────────────────────────────────────
  getSettings(): Observable<{ enabled: boolean; bonusPercent: number; trackingDays: number }> {
    return this.http.get<{ enabled: boolean; bonusPercent: number; trackingDays: number }>(`${this.apiUrl}/settings`);
  }

  validate(code: string): Observable<ReferralCodeCheck> {
    return this.http.post<ReferralCodeCheck>(`${this.apiUrl}/validate`, { code });
  }

  getMySpace(): Observable<ReferralSpace> {
    return this.http.get<ReferralSpace>(`${this.apiUrl}/me`);
  }
}
