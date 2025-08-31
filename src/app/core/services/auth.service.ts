import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse, AuthUser, UserRole, CustomerRegisterRequest } from '../models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  
  private readonly TOKEN_KEY = 'movie_booking_token';
  private readonly USER_KEY = 'movie_booking_user';
  
  // Signals simples y directos
  private readonly _isLoggedIn = signal<boolean>(false);
  private readonly _currentUser = signal<AuthUser | null>(null);
  
  // Signals públicos
  public readonly isLoggedIn = this._isLoggedIn.asReadonly();
  public readonly currentUser = this._currentUser.asReadonly();
  
  // Computed signals
  public readonly isAuthenticated = computed(() => this._isLoggedIn());
  public readonly isAdmin = computed(() => 
    this._currentUser()?.roles.includes(UserRole.ADMIN) ?? false
  );

  constructor() {
    console.log('AuthService initialized');
    this.checkAuthState();
  }

  login(credentials: LoginRequest): Observable<any> {
    console.log('Login attempt with credentials:', credentials);
    return this.http.post<any>(`${environment.apiBaseUrl}/auth/login`, credentials)
      .pipe(
        tap(response => {
          console.log('Login response received:', response);
          this.handleLoginSuccess(response);
        })
      );
  }

  register(userData: CustomerRegisterRequest): Observable<any> {
    return this.http.post(`${environment.apiBaseUrl}/auth/register`, userData);
  }

  logout(): void {
    console.log('Logging out user');
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    
    // Actualizar signals
    this._isLoggedIn.set(false);
    this._currentUser.set(null);
    
    console.log('Signals updated after logout:', {
      isLoggedIn: this._isLoggedIn(),
      currentUser: this._currentUser()
    });
    
    this.router.navigate(['/']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  // Método para verificar el estado de autenticación
  checkAuthState(): void {
    const token = localStorage.getItem(this.TOKEN_KEY);
    const userStr = localStorage.getItem(this.USER_KEY);
    
    console.log('Checking auth state:', { hasToken: !!token, hasUser: !!userStr });
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        if (!this.isTokenExpired(token)) {
          console.log('Valid user found, setting logged in state');
          this._currentUser.set(user);
          this._isLoggedIn.set(true);
          
          console.log('Signals set after check:', {
            isLoggedIn: this._isLoggedIn(),
            currentUser: this._currentUser()
          });
        } else {
          console.log('Token expired, clearing state');
          this.clearAuthState();
        }
      } catch (error) {
        console.error('Error parsing user data:', error);
        this.clearAuthState();
      }
    } else {
      console.log('No auth data found, setting logged out state');
      this.clearAuthState();
    }
  }

  private handleLoginSuccess(response: any): void {
    console.log('Handling login success:', response);
    
    // Extraer el token de la respuesta correcta
    const token = response.data?.token;
    
    if (!token) {
      console.error('No token found in response:', response);
      return;
    }
    
    // Guardar token
    localStorage.setItem(this.TOKEN_KEY, token);
    
    // Decodificar token y crear usuario
    const user = this.decodeToken(token);
    if (user) {
      // Los roles vienen en response.data.roles
      user.roles = response.data?.roles || [];
      
      // Guardar usuario en localStorage
      localStorage.setItem(this.USER_KEY, JSON.stringify(user));
      
      // Actualizar signals
      this._currentUser.set(user);
      this._isLoggedIn.set(true);
      
      console.log('Login successful, signals updated:', {
        isLoggedIn: this._isLoggedIn(),
        currentUser: this._currentUser(),
        isAuthenticated: this.isAuthenticated(),
        isAdmin: this.isAdmin()
      });
    } else {
      console.error('Failed to decode token');
    }
  }

  private decodeToken(token: string): AuthUser | null {
    try {
      const payload = token.split('.')[1];
      const decoded = JSON.parse(atob(payload));
      
      return {
        id: decoded.sub,
        email: decoded.email || decoded.username,
        firstName: decoded.firstName || '',
        lastName: decoded.lastName || '',
        roles: [] // Will be set from LoginResponse
      };
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payload = token.split('.')[1];
      const decoded = JSON.parse(atob(payload));
      const exp = decoded.exp * 1000; // Convert to milliseconds
      const now = Date.now();
      const isExpired = now >= exp;
      
      console.log('Token expiration check:', {
        now: new Date(now),
        expires: new Date(exp),
        isExpired
      });
      
      return isExpired;
    } catch (error) {
      console.error('Error checking token expiration:', error);
      return true;
    }
  }

  private clearAuthState(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this._isLoggedIn.set(false);
    this._currentUser.set(null);
  }
}
