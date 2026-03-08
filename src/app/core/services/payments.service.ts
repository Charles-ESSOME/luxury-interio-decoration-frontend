import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class PaymentsService {
    private apiUrl = `${environment.apiUrl}/payments`;

    constructor(private http: HttpClient) { }

    createPaymentIntent(amount: number, currency: string = 'xaf'): Observable<{ clientSecret: string; id: string }> {
        return this.http.post<{ clientSecret: string; id: string }>(`${this.apiUrl}/create-intent`, { amount, currency });
    }

    createMobilePayment(amount: number, description: string, orderId: string): Observable<{ token: string; url: string }> {
        return this.http.post<{ token: string; url: string }>(`${this.apiUrl}/create-mobile-payment`, { amount, description, orderId });
    }
}
