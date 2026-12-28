import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export type PaymentState = 'paid' | 'pending' | 'failed' | 'expired' | 'none';

export interface CheckoutStart {
    status: PaymentState;
    /** Page de paiement SasPay ; absente si la commande est déjà payée. */
    checkoutUrl?: string;
}

export interface OrderPaymentStatus {
    orderId: string;
    status: PaymentState;
    amount: number;
    currency: string;
    reference?: string;
}

@Injectable({
    providedIn: 'root'
})
export class PaymentsService {
    private apiUrl = `${environment.apiUrl}/payments/saspay/orders`;

    constructor(private http: HttpClient) {}

    /** Ouvre la page de paiement d'une commande, ou retrouve celle déjà ouverte. */
    startCheckout(orderId: string): Observable<CheckoutStart> {
        return this.http.post<CheckoutStart>(`${this.apiUrl}/${encodeURIComponent(orderId)}/checkout`, {});
    }

    /** État réel du paiement, relu par le serveur auprès de SasPay. */
    getStatus(orderId: string): Observable<OrderPaymentStatus> {
        return this.http.get<OrderPaymentStatus>(`${this.apiUrl}/${encodeURIComponent(orderId)}/status`);
    }
}
