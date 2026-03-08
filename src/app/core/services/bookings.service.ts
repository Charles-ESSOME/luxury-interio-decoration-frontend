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

    createBooking(booking: CreateBookingDto): Observable<any> {
        return this.http.post<any>(this.apiUrl, booking);
    }

    getMyBookings(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/me`);
    }
}

