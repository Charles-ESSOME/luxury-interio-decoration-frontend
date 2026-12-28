import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subscription, catchError, exhaustMap, of, take, takeWhile, timer } from 'rxjs';
import { clearCart } from '../../../core/store/cart/cart.actions';
import { OrderPaymentStatus, PaymentsService } from '../../../core/services/payments.service';

const POLL_INTERVAL_MS = 3000;
const POLL_ATTEMPTS = 15;

@Component({
  selector: 'app-checkout-verify',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center">

      <!-- Loading -->
      <div *ngIf="isLoading" class="animate-pulse">
        <div class="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
        <h2 class="text-2xl font-black text-black uppercase tracking-tight mb-2">Vérification du paiement...</h2>
        <p class="text-gray-500 font-medium">Veuillez patienter pendant que nous confirmons votre transaction.</p>
      </div>

      <!-- Success -->
      <div *ngIf="!isLoading && paymentStatus === 'paid'" class="animate-in zoom-in duration-500">
        <div class="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
          <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>
        </div>
        <h1 class="text-4xl font-black text-black uppercase tracking-tight mb-4">Paiement Confirmé !</h1>
        <p class="text-gray-500 mb-2 font-medium text-lg">Votre paiement de <strong>{{ amount.toLocaleString('fr-FR') }} FCFA</strong> a été effectué avec succès.</p>
        <p class="text-gray-400 text-sm mb-10 break-all">Commande #{{ orderLabel }}<span *ngIf="reference"> · Référence : {{ reference }}</span></p>
        <div class="flex flex-col sm:flex-row justify-center gap-4">
          <a routerLink="/products" class="px-10 py-5 bg-primary-500 text-white font-black rounded-2xl uppercase tracking-widest hover:bg-primary-700 transition-all shadow-xl">
            Continuer mes achats
          </a>
          <a routerLink="/auth/profile" class="px-10 py-5 bg-white text-black border-2 border-black font-black rounded-2xl uppercase tracking-widest hover:bg-gray-50 transition-all">
            Suivre ma commande
          </a>
        </div>
      </div>

      <!-- Failed / expired / not started -->
      <div *ngIf="!isLoading && paymentStatus === 'failed'">
        <div class="w-24 h-24 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
          <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M6 18L18 6M6 6l12 12"/></svg>
        </div>
        <h1 class="text-4xl font-black text-black uppercase tracking-tight mb-4">Paiement non abouti</h1>
        <p class="text-gray-500 mb-10 font-medium text-lg">Votre commande #{{ orderLabel }} est enregistrée et vous attend. Vous pouvez reprendre le paiement.</p>
        <button type="button" (click)="retry()" [disabled]="isRetrying" class="px-10 py-5 bg-primary-500 text-white font-black rounded-2xl uppercase tracking-widest hover:bg-primary-700 transition-all shadow-xl disabled:bg-gray-300">
          {{ isRetrying ? 'Ouverture...' : 'Reprendre le paiement' }}
        </button>
      </div>

      <!-- Pending -->
      <div *ngIf="!isLoading && paymentStatus === 'pending'">
        <div class="w-24 h-24 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
          <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 6v6l4 2"/></svg>
        </div>
        <h1 class="text-3xl font-black text-black uppercase tracking-tight mb-4">Paiement en attente</h1>
        <p class="text-gray-500 mb-10 font-medium max-w-lg mx-auto">Nous n'avons pas encore reçu la confirmation de votre opérateur. Si vous avez déjà validé, inutile de payer à nouveau : vous recevrez un e-mail dès que le paiement sera confirmé.</p>
        <div class="flex flex-col sm:flex-row justify-center gap-4">
          <button type="button" (click)="startPolling()" class="px-10 py-5 bg-primary-500 text-white font-black rounded-2xl uppercase tracking-widest hover:bg-primary-700 transition-all shadow-xl">
            Vérifier à nouveau
          </button>
          <button type="button" (click)="retry()" [disabled]="isRetrying" class="px-10 py-5 bg-white text-black border-2 border-black font-black rounded-2xl uppercase tracking-widest hover:bg-gray-50 transition-all disabled:opacity-50">
            Revenir à la page de paiement
          </button>
        </div>
      </div>

      <!-- Status unavailable -->
      <div *ngIf="!isLoading && paymentStatus === 'unknown'">
        <h1 class="text-3xl font-black text-black uppercase tracking-tight mb-4">Vérification impossible</h1>
        <p class="text-gray-500 mb-10 font-medium max-w-lg mx-auto">Nous n'arrivons pas à lire l'état de ce paiement pour le moment. S'il a été validé, il sera pris en compte et vous recevrez un e-mail de confirmation.</p>
        <button *ngIf="orderId" type="button" (click)="startPolling()" class="px-10 py-5 bg-primary-500 text-white font-black rounded-2xl uppercase tracking-widest hover:bg-primary-700 transition-all shadow-xl">
          Vérifier à nouveau
        </button>
        <a *ngIf="!orderId" routerLink="/products" class="px-10 py-5 bg-primary-500 text-white font-black rounded-2xl uppercase tracking-widest hover:bg-primary-700 transition-all shadow-xl">
          Retour à la boutique
        </a>
      </div>

      <p *ngIf="retryError" class="mt-6 text-sm font-bold text-red-600">{{ retryError }}</p>
    </div>
  `
})
export class CheckoutVerifyComponent implements OnInit, OnDestroy {
  isLoading = true;
  isRetrying = false;
  retryError = '';
  paymentStatus: 'paid' | 'pending' | 'failed' | 'unknown' = 'unknown';
  orderId = '';
  reference = '';
  amount = 0;

  private polling?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private store: Store,
    private paymentsService: PaymentsService
  ) {}

  get orderLabel(): string {
    return this.orderId.slice(-6).toUpperCase();
  }

  ngOnInit() {
    this.orderId = this.route.snapshot.queryParamMap.get('order_id') || '';
    this.startPolling();
  }

  ngOnDestroy() {
    this.polling?.unsubscribe();
  }

  /** Interroge le serveur jusqu'à une réponse définitive, puis laisse la main après environ 45 secondes. */
  startPolling() {
    this.polling?.unsubscribe();
    this.retryError = '';
    this.paymentStatus = 'unknown';
    this.isLoading = !!this.orderId;
    if (!this.orderId) return;

    this.polling = timer(0, POLL_INTERVAL_MS).pipe(
      take(POLL_ATTEMPTS),
      exhaustMap(() => this.paymentsService.getStatus(this.orderId).pipe(catchError(() => of(null)))),
      takeWhile(res => !res || res.status === 'pending', true)
    ).subscribe({
      next: res => { if (res) this.apply(res); },
      complete: () => (this.isLoading = false)
    });
  }

  retry() {
    this.isRetrying = true;
    this.retryError = '';
    this.paymentsService.startCheckout(this.orderId).subscribe({
      next: res => {
        if (res.checkoutUrl && res.status !== 'paid') {
          window.location.href = res.checkoutUrl;
        } else {
          this.isRetrying = false;
          this.startPolling();
        }
      },
      error: () => {
        this.isRetrying = false;
        this.retryError = "La page de paiement ne s'est pas ouverte. Réessayez dans un instant.";
      }
    });
  }

  /** Retour arrière depuis SasPay : la page peut réapparaître telle qu'elle était. */
  @HostListener('window:pageshow', ['$event'])
  onPageShow(event: PageTransitionEvent) {
    if (!event.persisted) return;
    this.isRetrying = false;
    this.startPolling();
  }

  private apply(res: OrderPaymentStatus) {
    this.amount = res.amount;
    this.reference = res.reference || '';
    this.paymentStatus = res.status === 'paid' || res.status === 'pending' ? res.status : 'failed';
    if (res.status === 'paid') this.store.dispatch(clearCart());
  }
}
