import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export type PaymentState = 'paid' | 'pending' | 'failed' | 'expired' | 'none';

/** Opérateurs payables sans quitter le site. */
export type DirectNetwork = 'mtn_cm' | 'orange_cm';

export type PaymentChoice =
    | { method: DirectNetwork; phone: string }
    /** Carte et autres moyens, sur la page SasPay. */
    | { method: 'other' };

export interface DirectMethod {
    network: DirectNetwork;
    available: boolean;
    fee?: number;
}

export interface PaymentStart {
    status: PaymentState;
    /** Page où envoyer le client ; absente si la demande est partie sur son téléphone. */
    checkoutUrl?: string;
}

export interface OrderPaymentStatus {
    orderId: string;
    status: PaymentState;
    amount: number;
    currency: string;
    reference?: string;
    network?: DirectNetwork;
}

/** Message du serveur quand il explique quoi faire, sinon une formule générale. */
export function paymentErrorMessage(err: any): string {
    const message = err?.error?.message;
    return [400, 409, 429, 503].includes(err?.status) && typeof message === 'string'
        ? message
        : "Votre commande est enregistrée, mais le paiement n'a pas pu démarrer. Réessayez dans un instant.";
}

@Injectable({
    providedIn: 'root'
})
export class PaymentsService {
    private apiUrl = `${environment.apiUrl}/payments/saspay`;

    constructor(private http: HttpClient) {}

    /** Moyens Mobile Money disponibles, avec leurs frais pour ce montant. */
    getMethods(amount: number): Observable<DirectMethod[]> {
        return this.http.get<DirectMethod[]>(`${this.apiUrl}/methods`, { params: { amount } });
    }

    /** Envoie la demande sur le téléphone du client, ou ouvre la page SasPay pour les autres moyens. */
    start(orderId: string, choice: PaymentChoice): Observable<PaymentStart> {
        const url = `${this.apiUrl}/orders/${encodeURIComponent(orderId)}`;
        return choice.method === 'other'
            ? this.http.post<PaymentStart>(`${url}/checkout`, {})
            : this.http.post<PaymentStart>(`${url}/pay`, { network: choice.method, phone: choice.phone });
    }

    /** État réel du paiement, relu par le serveur auprès de SasPay. */
    getStatus(orderId: string): Observable<OrderPaymentStatus> {
        return this.http.get<OrderPaymentStatus>(`${this.apiUrl}/orders/${encodeURIComponent(orderId)}/status`);
    }
}
