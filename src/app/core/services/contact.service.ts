import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class ContactService {
    private apiUrl = `${environment.apiUrl}/contact`;

    constructor(private http: HttpClient) { }

    sendMessage(data: {
        name: string;
        email: string;
        subject: string;
        message: string;
    }): Observable<{ success: boolean; message: string }> {
        return this.http.post<{ success: boolean; message: string }>(this.apiUrl, data);
    }
}
