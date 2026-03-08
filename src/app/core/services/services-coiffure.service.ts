import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ServiceCoiffure {
    _id: string;
    name: string;
    description: string;
    durationMin: number;
    price: number;
    image?: string;
    isActive: boolean;
    isBookableOnline: boolean;
    sortOrder: number;
}

@Injectable({
    providedIn: 'root'
})
export class ServicesCoiffureService {
    private apiUrl = `${environment.apiUrl}/services`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<ServiceCoiffure[]> {
        return this.http.get<ServiceCoiffure[]>(this.apiUrl);
    }

    getById(id: string): Observable<ServiceCoiffure> {
        return this.http.get<ServiceCoiffure>(`${this.apiUrl}/${id}`);
    }
}
