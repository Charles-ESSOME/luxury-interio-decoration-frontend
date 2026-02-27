import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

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
    private apiUrl = 'http://localhost:3000/api/bookings';

    constructor(private http: HttpClient) { }

    getAvailableSlots(date: string, serviceId: string): Observable<string[]> {
        return this.http.get<string[]>(`${this.apiUrl}/available-slots`, {
            params: { date, serviceId }
        });
    }

    createBooking(booking: CreateBookingDto): Observable<any> {
        return this.http.post<any>(this.apiUrl, booking);
    }
}
