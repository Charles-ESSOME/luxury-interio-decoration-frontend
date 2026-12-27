import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { PaymentsService } from '../../../core/services/payments.service';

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
      <div *ngIf="!isLoading && paymentStatus === 'successful'" class="animate-in zoom-in duration-500">
        <div class="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
          <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>
        </div>
        <h1 class="text-4xl font-black text-black uppercase tracking-tight mb-4">Paiement Confirmé !</h1>
        <p class="text-gray-500 mb-2 font-medium text-lg">Votre paiement de <strong>{{ amount | number:'1.0-0' }} {{ currency }}</strong> a été effectué avec succès.</p>
        <p class="text-gray-400 text-sm mb-10">Référence : {{ txRef }}</p>
        <div class="flex flex-col sm:flex-row justify-center gap-4">
          <a routerLink="/products" class="px-10 py-5 bg-primary-500 text-white font-black rounded-2xl uppercase tracking-widest hover:bg-primary-700 transition-all shadow-xl">
            Continuer mes achats
          </a>
          <a routerLink="/auth/profile" class="px-10 py-5 bg-white text-black border-2 border-black font-black rounded-2xl uppercase tracking-widest hover:bg-gray-50 transition-all">
            Suivre ma commande
          </a>
        </div>
      </div>

      <!-- Failed -->
      <div *ngIf="!isLoading && paymentStatus === 'failed'">
        <div class="w-24 h-24 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
          <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M6 18L18 6M6 6l12 12"/></svg>
        </div>
        <h1 class="text-4xl font-black text-black uppercase tracking-tight mb-4">Paiement Échoué</h1>
        <p class="text-gray-500 mb-10 font-medium text-lg">Le paiement n'a pas pu être traité. Aucun montant n'a été débité.</p>
        <a routerLink="/checkout" class="px-10 py-5 bg-primary-500 text-white font-black rounded-2xl uppercase tracking-widest hover:bg-primary-700 transition-all shadow-xl">
          Réessayer
        </a>
      </div>

      <!-- Pending -->
      <div *ngIf="!isLoading && paymentStatus === 'pending'">
        <div class="w-24 h-24 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
          <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 6v6l4 2"/></svg>
        </div>
        <h1 class="text-3xl font-black text-black uppercase tracking-tight mb-4">Paiement en attente</h1>
        <p class="text-gray-500 mb-10 font-medium">Votre paiement est en cours de traitement. Rafraîchissez cette page dans quelques instants.</p>
        <a routerLink="/auth/profile" class="px-10 py-5 bg-primary-500 text-white font-black rounded-2xl uppercase tracking-widest hover:bg-primary-700 transition-all shadow-xl">
          Suivre ma commande
        </a>
      </div>

      <!-- Cancelled -->
      <div *ngIf="!isLoading && paymentStatus === 'cancelled'">
        <div class="w-24 h-24 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
          <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 9v2m0 4h.01"/></svg>
        </div>
        <h1 class="text-3xl font-black text-black uppercase tracking-tight mb-4">Paiement Annulé</h1>
        <p class="text-gray-500 mb-10 font-medium">Vous avez annulé le paiement. Votre commande est toujours en attente.</p>
        <a routerLink="/checkout" class="px-10 py-5 bg-primary-500 text-white font-black rounded-2xl uppercase tracking-widest hover:bg-primary-700 transition-all shadow-xl">
          Retour au checkout
        </a>
      </div>
    </div>
  `
})
export class CheckoutVerifyComponent implements OnInit {
  isLoading = true;
  paymentStatus: 'successful' | 'failed' | 'pending' | 'cancelled' | '' = '';
  txRef = '';
  amount = 0;
  currency = 'XAF';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private paymentsService: PaymentsService
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      const orderId = params['order_id'];
      const transactionId = params['transaction_id'];
      const status = params['status'];
      const txRef = params['tx_ref'];

      if (status === 'cancelled') {
        this.isLoading = false;
        this.paymentStatus = 'cancelled';
        return;
      }

      if (transactionId && orderId) {
        this.confirmPayment(orderId, transactionId);
      } else if (transactionId) {
        this.verifyPayment(transactionId);
      } else {
        this.isLoading = false;
        this.paymentStatus = 'failed';
      }
    });
  }

  private confirmPayment(orderId: string, transactionId: string) {
    this.paymentsService.confirmFlutterwavePayment(orderId, transactionId).subscribe({
      next: (res) => {
        const result = res?.verification;
        this.isLoading = false;
        this.txRef = result?.txRef || '';
        this.amount = result?.amount || 0;
        this.currency = result?.currency || 'XAF';
        const st = (result?.status || '').toLowerCase();
        if (st === 'successful') this.paymentStatus = 'successful';
        else if (st === 'pending') this.paymentStatus = 'pending';
        else this.paymentStatus = 'failed';
      },
      error: () => {
        this.isLoading = false;
        this.paymentStatus = 'failed';
      }
    });
  }

  private verifyPayment(transactionId: string) {
    this.paymentsService.verifyFlutterwavePayment(transactionId).subscribe({
      next: (result) => {
        this.isLoading = false;
        this.txRef = result.txRef;
        this.amount = result.amount;
        this.currency = result.currency;
        const st = (result.status || '').toLowerCase();
        if (st === 'successful') this.paymentStatus = 'successful';
        else if (st === 'pending') this.paymentStatus = 'pending';
        else this.paymentStatus = 'failed';
      },
      error: () => {
        this.isLoading = false;
        this.paymentStatus = 'failed';
      }
    });
  }
}
