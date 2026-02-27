import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class PaymentsService {
    private apiUrl = 'http://localhost:3000/api/payments'; // Adjust based on environment

    constructor(private http: HttpClient) { }

    createPaymentIntent(amount: number, currency: string = 'eur'): Observable<{ clientSecret: string; id: string }> {
        return this.http.post<{ clientSecret: string; id: string }>(`${this.apiUrl}/create-intent`, { amount, currency });
    }

    createMobilePayment(amount: number, description: string, orderId: string): Observable<{ token: string; url: string }> {
        return this.http.post<{ token: string; url: string }>(`${this.apiUrl}/create-mobile-payment`, { amount, description, orderId });
    }
}
