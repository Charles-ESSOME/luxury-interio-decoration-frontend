import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Category {
    _id: string;
    name: string;
    slug: string;
    parentId?: string;
    image?: string;
    description?: string;
    sortOrder: number;
    isActive: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class CategoriesService {
    private apiUrl = `${environment.apiUrl}/categories`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<Category[]> {
        return this.http.get<Category[]>(this.apiUrl, {params: { isActive: true }});
    }

    getBySlug(slug: string): Observable<Category> {
        return this.http.get<Category>(`${this.apiUrl}/${slug}`);
    }
}
