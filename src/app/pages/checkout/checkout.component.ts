import { Component, ViewChild, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatStepperModule } from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatRadioModule } from '@angular/material/radio';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { selectCartTotalPrice } from '../../core/store/cart/cart.selectors';
import { Observable, switchMap } from 'rxjs';
import { clearCart } from '../../core/store/cart/cart.actions';
import { StripePaymentElementComponent, StripeService } from 'ngx-stripe';
import { StripeElementsOptions, PaymentIntent } from '@stripe/stripe-js';
import { PaymentsService } from '../../core/services/payments.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatStepperModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatRadioModule,
    MatIconModule,
    FormsModule,
    ReactiveFormsModule,
    StripePaymentElementComponent
  ],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start">
        <!-- Tunnel (Stepper) -->
        <section class="lg:col-span-8 bg-white shadow-sm ring-1 ring-gray-900/5 sm:rounded-xl">
          <mat-stepper [linear]="true" #stepper class="rounded-xl overflow-hidden p-4" (selectionChange)="onStepChange($event)">
            
            <!-- Étape 1 : Coordonnées -->
            <mat-step [stepControl]="shippingForm">
              <form [formGroup]="shippingForm">
                <ng-template matStepLabel>Livraison</ng-template>
                <div class="mt-6">
                  <h2 class="text-xl font-heading font-medium text-gray-900 mb-6">Adresse de livraison</h2>
                  <div class="grid grid-cols-1 gap-y-6 sm:grid-cols-2 sm:gap-x-4">
                    <mat-form-field appearance="outline" class="w-full">
                      <mat-label>Prénom</mat-label>
                      <input matInput formControlName="firstName" required>
                    </mat-form-field>

                    <mat-form-field appearance="outline" class="w-full">
                      <mat-label>Nom</mat-label>
                      <input matInput formControlName="lastName" required>
                    </mat-form-field>

                    <mat-form-field appearance="outline" class="w-full sm:col-span-2">
                      <mat-label>Email</mat-label>
                      <input matInput type="email" formControlName="email" required>
                    </mat-form-field>

                    <mat-form-field appearance="outline" class="w-full sm:col-span-2">
                      <mat-label>Adresse</mat-label>
                      <input matInput formControlName="address" required>
                    </mat-form-field>

                    <mat-form-field appearance="outline" class="w-full">
                      <mat-label>Code postal</mat-label>
                      <input matInput formControlName="postalCode" required>
                    </mat-form-field>

                    <mat-form-field appearance="outline" class="w-full">
                      <mat-label>Ville</mat-label>
                      <input matInput formControlName="city" required>
                    </mat-form-field>
                  </div>
                </div>
                <div class="mt-8 flex justify-end">
                  <button mat-flat-button color="primary" matStepperNext [disabled]="shippingForm.invalid">Continuer vers le paiement</button>
                </div>
              </form>
            </mat-step>

            <!-- Étape 2 : Paiement -->
            <mat-step [stepControl]="paymentForm">
              <form [formGroup]="paymentForm">
                <ng-template matStepLabel>Paiement</ng-template>
                <div class="mt-6">
                  <h2 class="text-xl font-heading font-medium text-gray-900 mb-6">Méthode de paiement</h2>
                  
                  <mat-radio-group formControlName="paymentMethod" class="flex flex-col space-y-4">
                    <mat-radio-button value="card" class="border p-4 rounded-lg bg-gray-50 flex items-center w-full focus-within:ring-2 ring-primary-500">
                       <span class="font-medium">Carte Bancaire (Stripe)</span>
                    </mat-radio-button>
                    <mat-radio-button value="mobile" class="border p-4 rounded-lg bg-gray-50 flex items-center w-full focus-within:ring-2 ring-primary-500">
                       <span class="font-medium">Mobile Money (PayDunya)</span>
                    </mat-radio-button>
                  </mat-radio-group>

                  <!-- Stripe Element -->
                  <div class="mt-8" *ngIf="paymentForm.get('paymentMethod')?.value === 'card'">
                    <div *ngIf="elementsOptions.clientSecret; else loadingSecret">
                      <h3 class="text-sm font-medium text-gray-700 mb-4">Informations de carte</h3>
                      <ngx-stripe-payment [options]="paymentElementOptions"></ngx-stripe-payment>
                    </div>
                    <ng-template #loadingSecret>
                      <div class="mt-8 p-6 text-center text-gray-500 animate-pulse">
                        Initialisation du module de paiement sécurisé...
                      </div>
                    </ng-template>
                  </div>

                  <!-- Mobile Money Info -->
                  <div class="mt-8 p-4 bg-blue-50 text-blue-700 rounded-lg text-sm" *ngIf="paymentForm.get('paymentMethod')?.value === 'mobile'">
                    <mat-icon class="align-middle mr-2">info</mat-icon>
                    Vous allez être redirigé vers l'interface sécurisée de PayDunya pour finaliser votre paiement par Mobile Money (Orange Money, Wave, Free Money, etc.).
                  </div>
                </div>

                <div class="mt-8 flex justify-between">
                  <button mat-button matStepperPrevious>Retour</button>
                  <button mat-flat-button color="primary" matStepperNext [disabled]="paymentForm.invalid || (paymentForm.get('paymentMethod')?.value === 'card' && !elementsOptions.clientSecret)">Vérification de la commande</button>
                </div>
              </form>
            </mat-step>

            <!-- Étape 3 : Confirmation -->
            <mat-step>
              <ng-template matStepLabel>Confirmation</ng-template>
              <div class="mt-6 text-center py-10" *ngIf="!orderPlaced; else successMessage">
                <mat-icon class="text-primary-500 scale-[2] mb-6">shopping_basket</mat-icon>
                <h2 class="text-2xl font-heading font-bold text-gray-900">Vérifiez votre commande</h2>
                <p class="mt-2 text-gray-500">Montant total à régler : <span class="font-bold text-gray-900">{{ totalPrice$ | async }} €</span></p>
                <div class="mt-8 flex justify-center space-x-4">
                  <button mat-button matStepperPrevious>Modifier mes informations</button>
                  <button mat-flat-button color="primary" class="!px-8" (click)="placeOrder()" [disabled]="isProcessing">
                    {{ isProcessing ? 'Traitement en cours...' : 'Confirmer et Payer' }}
                  </button>
                </div>
              </div>
              <ng-template #successMessage>
                <div class="mt-6 text-center py-10">
                  <mat-icon class="text-green-500 scale-[2] mb-6">check_circle</mat-icon>
                  <h2 class="text-2xl font-heading font-bold text-gray-900">Merci pour votre commande !</h2>
                  <p class="mt-2 text-gray-500">Un mail de confirmation vous a été envoyé.</p>
                  <div class="mt-8">
                    <button mat-flat-button color="primary" routerLink="/auth/profile">Voir mes commandes</button>
                  </div>
                </div>
              </ng-template>
            </mat-step>
          </mat-stepper>
        </section>

        <!-- Récapitulatif -->
        <section class="mt-8 lg:mt-0 lg:col-span-4 rounded-xl bg-gray-50 px-4 py-6 sm:p-6 sm:rounded-lg border border-gray-200">
          <h2 class="text-lg font-heading font-medium text-gray-900 mb-4">Récapitulatif de la commande</h2>
          
          <dl class="space-y-4 text-sm text-gray-600">
            <div class="flex justify-between">
              <dt>Sous-total</dt>
              <dd class="text-gray-900 font-medium">{{ totalPrice$ | async }} €</dd>
            </div>
            <div class="flex justify-between border-t border-gray-200 pt-4">
              <dt>Livraison</dt>
              <dd class="text-gray-900 font-medium">Gratuite</dd>
            </div>
            <div class="flex justify-between border-t border-gray-200 pt-4 text-base font-bold text-gray-900">
              <dt>Total à payer</dt>
              <dd>{{ totalPrice$ | async }} €</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  `,
  styles: [`
    ::ng-deep .mat-step-header {
      font-family: 'Outfit', sans-serif;
    }
  `]
})
export class CheckoutComponent implements OnInit {
  @ViewChild(StripePaymentElementComponent) paymentElement!: StripePaymentElementComponent;

  totalPrice$: Observable<number>;
  orderPlaced = false;
  isProcessing = false;
  currentTotalPrice = 0;

  elementsOptions: StripeElementsOptions = {
    locale: 'fr'
  };

  paymentElementOptions = {
    layout: 'tabs' as const
  };

  shippingForm = this._formBuilder.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    address: ['', Validators.required],
    postalCode: ['', Validators.required],
    city: ['', Validators.required],
  });

  paymentForm = this._formBuilder.group({
    paymentMethod: ['card', Validators.required],
  });

  constructor(
    private _formBuilder: FormBuilder,
    private store: Store,
    private stripeService: StripeService,
    private paymentsService: PaymentsService
  ) {
    this.totalPrice$ = this.store.select(selectCartTotalPrice);
  }

  ngOnInit() {
    this.totalPrice$.subscribe(price => this.currentTotalPrice = price);
  }

  onStepChange(event: any) {
    const paymentMethod = this.paymentForm.get('paymentMethod')?.value;
    // When moving to payment step (index 1), fetch client secret only for card
    if (event.selectedIndex === 1 && paymentMethod === 'card' && !this.elementsOptions.clientSecret && this.currentTotalPrice > 0) {
      this.paymentsService.createPaymentIntent(this.currentTotalPrice).subscribe(res => {
        this.elementsOptions.clientSecret = res.clientSecret;
      });
    }
  }

  placeOrder() {
    this.isProcessing = true;
    const paymentMethod = this.paymentForm.get('paymentMethod')?.value;

    if (paymentMethod === 'card') {
      this.stripeService.confirmPayment({
        elements: this.paymentElement.elements,
        confirmParams: {
          payment_method_data: {
            billing_details: {
              name: `${this.shippingForm.value.firstName} ${this.shippingForm.value.lastName}`,
              email: this.shippingForm.value.email || ''
            }
          }
        },
        redirect: 'if_required'
      }).subscribe(result => {
        this.isProcessing = false;
        if (result.error) {
          console.error(result.error.message);
          // Show error to user
        } else if (result.paymentIntent && result.paymentIntent.status === 'succeeded') {
          this.orderPlaced = true;
          this.store.dispatch(clearCart());
        }
      });
    } else if (paymentMethod === 'mobile') {
      this.paymentsService.createMobilePayment(
        this.currentTotalPrice,
        'Commande Dread-Locks-by-CM2',
        'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase()
      ).subscribe({
        next: (res) => {
          this.isProcessing = false;
          window.location.href = res.url;
        },
        error: (err) => {
          this.isProcessing = false;
          console.error('PayDunya Error:', err);
        }
      });
    }
  }
}
