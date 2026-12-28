import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Product {
    _id: string;
    name: string;
    slug: string;
    description: string;
    categoryId: { _id: string; name: string; slug: string } | string;
    images: Array<{ url: string; alt?: string; isPrimary: boolean }>;
    variants: Array<{
        sku: string;
        attributes: { color?: string; size?: string; [key: string]: string | undefined };
        price: number;
        stock: number;
    }>;
    price?: number;
    stock?: number;
    seoTitle?: string;
    seoDescription?: string;
    tags: string[];
    occasions?: string[];
    isPersonalizable?: boolean;
    isFeatured: boolean;
    isActive: boolean;
    reviewsCount: number;
    averageRating: number;
    salesCount: number;
    createdAt: string;
    updatedAt: string;
}

export interface PaginatedProducts {
    data: Product[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface ProductQuery {
    page?: number;
    limit?: number;
    category?: string;
    occasion?: string;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
    sort?: string;
    order?: 'asc' | 'desc';
    featured?: boolean;
    isActive?: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class ProductsService {
    private apiUrl = `${environment.apiUrl}/products`;

    constructor(private http: HttpClient) { }

    getAll(query: ProductQuery = {}): Observable<PaginatedProducts> {
        let params = new HttpParams();
        if (query.page) params = params.set('page', query.page.toString());
        if (query.limit) params = params.set('limit', query.limit.toString());
        if (query.category) params = params.set('category', query.category);
        if (query.occasion) params = params.set('occasion', query.occasion);
        if (query.minPrice !== undefined) params = params.set('minPrice', query.minPrice.toString());
        if (query.maxPrice !== undefined) params = params.set('maxPrice', query.maxPrice.toString());
        if (query.search) params = params.set('search', query.search);
        if (query.sort) params = params.set('sort', query.sort);
        if (query.order) params = params.set('order', query.order);
        if (query.featured !== undefined) params = params.set('featured', query.featured.toString());

        return this.http.get<PaginatedProducts>(this.apiUrl, { params });
    }

    getFeatured(): Observable<Product[]> {
        return this.http.get<Product[]>(`${this.apiUrl}/featured`);
    }

    getBySlug(slug: string): Observable<Product> {
        return this.http.get<Product>(`${this.apiUrl}/${slug}`);
    }
}
