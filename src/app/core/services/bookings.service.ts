import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface CreateBookingDto {
    serviceId: string;
    slotDate: string;
    slotTime: string;
    clientName: string;
    clientPhone: string;
    clientEmail?: string;
    notes?: string;
    paymentType: 'deposit' | 'full';
}

export interface BookingResponse {
    booking: any;
    amountToPay: number;
    servicePrice: number;
    paymentType: string;
}

@Injectable({
    providedIn: 'root'
})
export class BookingsService {
    private apiUrl = `${environment.apiUrl}/bookings`;

    constructor(private http: HttpClient) { }

    getAvailableSlots(date: string, serviceId: string): Observable<string[]> {
        return this.http.get<string[]>(`${this.apiUrl}/available-slots`, {
            params: { date, serviceId }
        });
    }

    createBooking(booking: CreateBookingDto): Observable<BookingResponse> {
        return this.http.post<BookingResponse>(this.apiUrl, booking);
    }

    confirmBookingPayment(bookingId: string, transactionId: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/${bookingId}/confirm-payment`, { transactionId });
    }

    rescheduleBooking(bookingId: string, slotDate: string, slotTime: string): Observable<any> {
        return this.http.patch<any>(`${this.apiUrl}/${bookingId}/reschedule`, { slotDate, slotTime });
    }

    getMyBookings(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/me`);
    }

    requestCancel(bookingId: string, reason: string): Observable<any> {
        return this.http.patch<any>(`${this.apiUrl}/${bookingId}/request-cancel`, { reason });
    }
}
