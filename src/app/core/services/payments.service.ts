import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface FlutterwaveInitRequest {
    orderId: string;
    amount: number;
    currency?: string;
    customerEmail: string;
    customerName: string;
    customerPhone: string;
    paymentMethod: string;
    momoProvider?: string;
    description?: string;
}

export interface FlutterwaveInitResponse {
    status: string;
    paymentLink: string;
    txRef: string;
}

export interface FlutterwaveVerifyResponse {
    status: string;
    txRef: string;
    amount: number;
    currency: string;
    paymentType: string;
    orderId: string;
    customerEmail: string;
}

export interface FlutterwaveConfirmResponse {
    verification: FlutterwaveVerifyResponse;
    order: any;
}

@Injectable({
    providedIn: 'root'
})
export class PaymentsService {
    private apiUrl = `${environment.apiUrl}/payments`;

    constructor(private http: HttpClient) {}

    // ── Flutterwave ─────────────────────────────────────────────────────────────

    initializeFlutterwavePayment(data: FlutterwaveInitRequest): Observable<FlutterwaveInitResponse> {
        return this.http.post<FlutterwaveInitResponse>(`${this.apiUrl}/flutterwave/initialize`, data);
    }

    verifyFlutterwavePayment(transactionId: string): Observable<FlutterwaveVerifyResponse> {
        return this.http.get<FlutterwaveVerifyResponse>(`${this.apiUrl}/flutterwave/verify/${transactionId}`);
    }

    confirmFlutterwavePayment(orderId: string, transactionId: string): Observable<FlutterwaveConfirmResponse> {
        return this.http.post<FlutterwaveConfirmResponse>(`${this.apiUrl}/flutterwave/confirm`, { orderId, transactionId });
    }

    // ── Legacy (kept for compatibility) ─────────────────────────────────────────

    createPaymentIntent(amount: number, currency: string = 'xaf'): Observable<{ clientSecret: string; id: string }> {
        return this.http.post<{ clientSecret: string; id: string }>(`${this.apiUrl}/create-intent`, { amount, currency });
    }

    createMobilePayment(amount: number, description: string, orderId: string): Observable<{ token: string; url: string }> {
        return this.http.post<{ token: string; url: string }>(`${this.apiUrl}/create-mobile-payment`, { amount, description, orderId });
    }
}
