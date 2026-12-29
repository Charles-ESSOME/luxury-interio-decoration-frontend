import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DirectNetwork, PaymentChoice, PaymentsService } from '../../../core/services/payments.service';

/** Numéro mobile camerounais à 9 chiffres, sans indicatif, ou chaîne vide s'il n'est pas valable. */
export function cameroonLocalNumber(phone: string | null | undefined): string {
  const digits = (phone || '').replace(/\D/g, '').replace(/^00/, '');
  const local = digits.length === 12 && digits.startsWith('237') ? digits.slice(3) : digits;
  return /^6\d{8}$/.test(local) ? local : '';
}

interface MethodOption {
  id: DirectNetwork | 'other';
  label: string;
  logo: string;
  hint: string;
  fee?: number;
}

/** Choix du moyen de paiement. Le bouton « Payer » reste au parent, qui lit `submit()`. */
@Component({
  selector: 'app-payment-choice',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <fieldset class="text-left">
      <legend class="sr-only">Moyen de paiement</legend>
      <div class="space-y-3">
        <label *ngFor="let option of options" class="flex items-center gap-4 p-4 sm:p-5 border-2 rounded-2xl cursor-pointer transition-colors bg-white focus-within:ring-2 focus-within:ring-primary-500"
               [ngClass]="method === option.id ? 'border-primary-500 bg-primary-500/5' : 'border-gray-200 hover:border-primary-500/50'">
          <input type="radio" name="payment-method" [value]="option.id" [(ngModel)]="method" (ngModelChange)="error = ''" class="w-5 h-5 accent-primary-500 shrink-0">
          <span class="w-20 h-10 flex items-center justify-center shrink-0">
            <img [src]="option.logo" alt="" class="max-h-10 max-w-full object-contain rounded-lg">
          </span>
          <span class="min-w-0">
            <span class="block font-bold text-black">{{ option.label }}</span>
            <span class="block text-sm text-gray-600">{{ option.hint }}</span>
          </span>
        </label>
      </div>
    </fieldset>

    <div *ngIf="method !== 'other'" class="mt-6 text-left">
      <label for="momo-phone" class="block text-sm font-bold text-black mb-2">Numéro {{ method === 'mtn_cm' ? 'MTN MoMo' : 'Orange Money' }}</label>
      <div class="flex items-center bg-white border-2 rounded-2xl focus-within:border-primary-500" [ngClass]="error ? 'border-red-500' : 'border-gray-200'">
        <span class="pl-5 pr-3 text-gray-500 font-bold">+237</span>
        <input id="momo-phone" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="6 XX XX XX XX"
               [(ngModel)]="phone" (ngModelChange)="error = ''" [attr.aria-invalid]="!!error" aria-describedby="momo-help"
               class="flex-1 min-w-0 bg-transparent border-none py-4 pr-5 text-base text-black focus:outline-none focus:ring-0">
      </div>
      <p id="momo-help" class="mt-2 text-sm" [ngClass]="error ? 'text-red-600 font-bold' : 'text-gray-600'">
        {{ error || 'Vous recevrez une demande sur ce téléphone, à valider avec votre code secret.' }}
      </p>
    </div>
  `
})
export class PaymentChoiceComponent implements OnChanges {
  @Input() amount = 0;
  @Input() defaultPhone: string | null | undefined = '';

  method: DirectNetwork | 'other' = 'mtn_cm';
  phone = '';
  error = '';
  options: MethodOption[] = this.buildOptions();

  constructor(private payments: PaymentsService) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['defaultPhone'] && !this.phone) this.phone = cameroonLocalNumber(this.defaultPhone);
    if (changes['amount'] && this.amount > 0) {
      this.payments.getMethods(this.amount).subscribe({
        next: methods => {
          this.options = this.buildOptions()
            .filter(o => methods.find(m => m.network === o.id)?.available !== false)
            .map(o => {
              const fee = methods.find(m => m.network === o.id)?.fee;
              return fee ? { ...o, hint: `+ ${fee.toLocaleString('fr-FR')} FCFA de frais environ` } : o;
            });
          if (!this.options.some(o => o.id === this.method)) this.method = this.options[0].id;
        },
        error: () => undefined // Les moyens restent proposés, sans le montant des frais.
      });
    }
  }

  /** Choix du client, ou null (avec un message sous le champ) si le numéro n'est pas valable. */
  submit(): PaymentChoice | null {
    if (this.method === 'other') return { method: 'other' };
    const phone = cameroonLocalNumber(this.phone);
    if (!phone) {
      this.error = 'Indiquez un numéro à 9 chiffres, commençant par 6.';
      return null;
    }
    return { method: this.method, phone };
  }

  private buildOptions(): MethodOption[] {
    const momoHint = "Selon l'opérateur, des frais peuvent s'ajouter";
    return [
      { id: 'mtn_cm', label: 'MTN MoMo', logo: 'assets/design/momo_logo.png', hint: momoHint },
      { id: 'orange_cm', label: 'Orange Money', logo: 'assets/design/om_logo.png', hint: momoHint },
      { id: 'other', label: 'Carte bancaire ou autre moyen', logo: 'assets/design/visa-master_logo.png', hint: 'Sur la page sécurisée de SasPay' },
    ];
  }
}
