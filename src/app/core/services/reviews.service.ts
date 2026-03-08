import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Review {
    _id: string;
    userId: {
        profile: { firstName: string; lastName: string; avatar?: string };
    };
    productId: string;
    rating: number;
    comment: string;
    isApproved: boolean;
    createdAt: string;
}

export interface ReviewsResponse {
    data: Review[];
    total: number;
    page: number;
    limit: number;
}

@Injectable({
    providedIn: 'root'
})
export class ReviewsService {
    private apiUrl = `${environment.apiUrl}/reviews`;

    constructor(private http: HttpClient) { }

    getByProduct(productId: string, page = 1, limit = 10): Observable<ReviewsResponse> {
        return this.http.get<ReviewsResponse>(`${this.apiUrl}/product/${productId}`, {
            params: { page: page.toString(), limit: limit.toString() }
        });
    }

    create(productId: string, rating: number, comment: string): Observable<Review> {
        return this.http.post<Review>(this.apiUrl, { productId, rating, comment });
    }
}
