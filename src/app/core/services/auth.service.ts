import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        email: string;
        role: string;
        profile: {
            firstName: string;
            lastName: string;
            phone?: string;
            avatar?: string;
        };
    };
}

export interface UserProfile {
    _id: string;
    email: string;
    role: string;
    profile: {
        firstName: string;
        lastName: string;
        phone?: string;
        avatar?: string;
    };
    addresses: Array<{
        label: string;
        street: string;
        city: string;
        country: string;
        zip: string;
        isDefault: boolean;
    }>;
    wishlist: string[];
    isActive: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = `${environment.apiUrl}/auth`;
    private currentUser$ = new BehaviorSubject<AuthTokens['user'] | null>(null);
    private isAuthenticated$ = new BehaviorSubject<boolean>(false);

    user$ = this.currentUser$.asObservable();
    isLoggedIn$ = this.isAuthenticated$.asObservable();

    constructor(private http: HttpClient) {
        this.loadFromStorage();
    }

    register(data: {
        email: string;
        password: string;
        firstName: string;
        lastName: string;
        phone?: string;
        referralCode?: string;
    }): Observable<AuthTokens> {
        return this.http.post<AuthTokens>(`${this.apiUrl}/register`, data).pipe(
            tap(res => this.handleAuth(res))
        );
    }

    login(email: string, password: string): Observable<AuthTokens> {
        return this.http.post<AuthTokens>(`${this.apiUrl}/login`, { email, password }).pipe(
            tap(res => this.handleAuth(res))
        );
    }

    refreshToken(): Observable<AuthTokens> {
        const refreshToken = localStorage.getItem('refreshToken');
        return this.http.post<AuthTokens>(`${this.apiUrl}/refresh`, { refreshToken }).pipe(
            tap(res => this.handleAuth(res))
        );
    }

    setSessionFromTokens(accessToken: string, refreshToken: string): Observable<UserProfile> {
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        
        return this.getProfile().pipe(
            tap(userProfile => {
                const user = {
                    id: userProfile._id,
                    email: userProfile.email,
                    role: userProfile.role,
                    profile: userProfile.profile
                };
                localStorage.setItem('user', JSON.stringify(user));
                this.currentUser$.next(user);
                this.isAuthenticated$.next(true);
            })
        );
    }

    getProfile(): Observable<UserProfile> {
        return this.http.get<UserProfile>(`${this.apiUrl}/me`);
    }

    updateProfile(data: { firstName?: string, lastName?: string, phone?: string, avatar?: string, addresses?: any[] }): Observable<UserProfile> {
        return this.http.patch<UserProfile>(`${environment.apiUrl}/users/me`, data).pipe(
            tap(updatedUser => {
                // Update local storage and BehaviorSubject if current user is updated
                const currentUserTokens = this.currentUser$.value;
                if (currentUserTokens) {
                    const newUserTokens = {
                        ...currentUserTokens,
                        profile: {
                            ...currentUserTokens.profile,
                            firstName: updatedUser.profile.firstName || currentUserTokens.profile.firstName,
                            lastName: updatedUser.profile.lastName || currentUserTokens.profile.lastName,
                            phone: updatedUser.profile.phone || currentUserTokens.profile.phone,
                            avatar: updatedUser.profile.avatar || currentUserTokens.profile.avatar
                        },
                        addresses: updatedUser.addresses // we might need to store addresses on user token object as well, but typical token size limits apply. In this app we just fetch full profile later.
                    };
                    this.currentUser$.next(newUserTokens);
                    localStorage.setItem('user', JSON.stringify(newUserTokens));
                }
            })
        );
    }

    uploadAvatar(file: File): Observable<UserProfile> {
        const formData = new FormData();
        formData.append('file', file);
        return this.http.post<UserProfile>(`${environment.apiUrl}/users/me/avatar`, formData).pipe(
            tap(updatedUser => {
                const currentUserTokens = this.currentUser$.value;
                if (currentUserTokens) {
                    const newUserTokens = {
                        ...currentUserTokens,
                        profile: {
                            ...currentUserTokens.profile,
                            avatar: updatedUser.profile.avatar || currentUserTokens.profile.avatar
                        }
                    };
                    this.currentUser$.next(newUserTokens);
                    localStorage.setItem('user', JSON.stringify(newUserTokens));
                }
            })
        );
    }

    logout() {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        this.currentUser$.next(null);
        this.isAuthenticated$.next(false);
    }

    getToken(): string | null {
        return localStorage.getItem('accessToken');
    }

    forgotPassword(email: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/forgot-password`, { email });
    }

    resetPassword(password: string, token: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/reset-password`, { password, token });
    }

    get currentUser(): AuthTokens['user'] | null {
        return this.currentUser$.value;
    }

    get isLoggedIn(): boolean {
        return this.isAuthenticated$.value;
    }

    private handleAuth(res: AuthTokens) {
        localStorage.setItem('accessToken', res.accessToken);
        localStorage.setItem('refreshToken', res.refreshToken);
        localStorage.setItem('user', JSON.stringify(res.user));
        this.currentUser$.next(res.user);
        this.isAuthenticated$.next(true);
    }

    private loadFromStorage() {
        if (typeof window === 'undefined') return; // rendu serveur
        const token = localStorage.getItem('accessToken');
        const userStr = localStorage.getItem('user');
        if (token && userStr) {
            try {
                const user = JSON.parse(userStr);
                this.currentUser$.next(user);
                this.isAuthenticated$.next(true);
            } catch { }
        }
    }
}
