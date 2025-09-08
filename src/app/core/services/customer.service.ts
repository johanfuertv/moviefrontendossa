import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { PaginatedCustomers, ApiResponse } from '../models';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  private readonly http = inject(HttpClient);
  private readonly adminUrl = `${environment.apiBaseUrl}/admin/customers`;

  getCustomers(page = 0, size = 10, q?: string): Observable<PaginatedCustomers> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    
    if (q) {
      params = params.set('q', q);
    }

    console.log('Fetching customers from:', this.adminUrl, 'with params:', params.toString());

    return this.http.get<ApiResponse<PaginatedCustomers>>(this.adminUrl, { params }).pipe(
      tap(response => {
        console.log('Raw response from backend:', response);
      }),
      map(response => {
        // Extraer los datos de la respuesta del backend
        if (response.success && response.data) {
          console.log('Extracted customers data:', response.data);
          return response.data;
        } else {
          console.error('Unexpected response format:', response);
          throw new Error('Invalid response format from backend');
        }
      }),
      catchError(this.handleError)
    );
  }

  disableCustomer(id: number): Observable<void> {
    console.log('Disabling customer with ID:', id);
    return this.http.patch<void>(`${this.adminUrl}/${id}/disable`, {}).pipe(
      tap(() => console.log('Customer disabled successfully')),
      catchError(this.handleError)
    );
  }

  enableCustomer(id: number): Observable<void> {
    console.log('Enabling customer with ID:', id);
    return this.http.patch<void>(`${this.adminUrl}/${id}/enable`, {}).pipe(
      tap(() => console.log('Customer enabled successfully')),
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    console.error('CustomerService error:', error);
    
    let errorMessage = 'Ocurrió un error inesperado';
    
    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Error del lado del servidor
      if (error.status === 401) {
        errorMessage = 'No tienes autorización para realizar esta acción';
      } else if (error.status === 403) {
        errorMessage = 'Acceso denegado';
      } else if (error.status === 404) {
        errorMessage = 'Recurso no encontrado';
      } else if (error.status === 500) {
        errorMessage = 'Error interno del servidor';
      } else if (error.error?.message) {
        errorMessage = error.error.message;
      } else {
        errorMessage = `Error ${error.status}: ${error.statusText}`;
      }
    }
    
    return throwError(() => new Error(errorMessage));
  }
}
