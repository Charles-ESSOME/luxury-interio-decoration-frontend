import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface OrderItem {
    productId: string;
    variantId?: string;
    productName: string;
    variantLabel?: string;
    personalization?: string;
    qty: number;
    unitPrice: number;
}

export interface ShippingAddress {
    firstName: string;
    lastName: string;
    street: string;
    city: string;
    country: string;
    zip?: string;
    phone: string;
    email: string;
}

export interface CreateOrderDto {
    items: OrderItem[];
    shippingAddress: ShippingAddress;
    subtotal: number;
    shippingFee: number;
    discount: number;
    totalAmount: number;
    paymentMethod: string;
    couponCode?: string;
    notes?: string;
    referralCode?: string;
    creditToUse?: number;
}

export interface Order {
    _id: string;
    userId?: string;
    items: OrderItem[];
    shippingAddress: ShippingAddress;
    subtotal: number;
    shippingFee: number;
    discount: number;
    totalAmount: number;
    status: string;
    paymentMethod: string;
    paymentRef?: string;
    isPaid: boolean;
    trackingNumber?: string;
    couponCode?: string;
    creditUsed?: number;
    referralCode?: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

@Injectable({
    providedIn: 'root'
})
export class OrdersService {
    private apiUrl = `${environment.apiUrl}/orders`;

    constructor(private http: HttpClient) { }

    create(order: CreateOrderDto): Observable<Order> {
        return this.http.post<Order>(this.apiUrl, order);
    }

    getMyOrders(): Observable<Order[]> {
        return this.http.get<Order[]>(`${this.apiUrl}/me`);
    }

    getById(id: string): Observable<Order> {
        return this.http.get<Order>(`${this.apiUrl}/${id}`);
    }
}
