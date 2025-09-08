import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Purchase, PurchaseRequest, PaginatedPurchases } from '../models';

@Injectable({
  providedIn: 'root'
})
export class PurchaseService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/purchases`;
  private readonly adminUrl = `${environment.apiBaseUrl}/admin/purchases`;

  // User endpoints
  createPurchase(purchaseData: PurchaseRequest): Observable<Purchase> {
    return this.http.post<Purchase>(this.baseUrl, purchaseData);
  }

  getUserPurchases(): Observable<Purchase[]> {
    return this.http
      .get<any>(`${environment.apiBaseUrl}/purchases/my-purchases`)
      .pipe(
        map(response => {
          // Backend returns ApiResponse<List<PurchaseResponse>>
          if (response && response.data) {
            return response.data as Purchase[];
          }
          return [] as Purchase[];
        }),
        catchError(error => {
          if (error?.status === 401 || error?.status === 403) {
            return of([] as Purchase[]);
          }
          return throwError(() => error);
        })
      );
  }

  getPurchaseById(id: number): Observable<Purchase> {
    return this.http.get<Purchase>(`${this.baseUrl}/${id}`);
  }

  cancelUserPurchase(id: number): Observable<void> {
    return this.http.patch<void>(`${environment.apiBaseUrl}/purchases/${id}/cancel`, {});
  }

  // Admin endpoints
  getAllPurchases(page: number = 0, size: number = 20): Observable<PaginatedPurchases> {
    const params = { page: page.toString(), size: size.toString() };
    return this.http.get<PaginatedPurchases>(this.adminUrl, { params });
  }

  updatePurchaseStatus(id: number, status: string): Observable<Purchase> {
    return this.http.patch<Purchase>(`${this.adminUrl}/${id}/status`, { status });
  }

  // Email confirmation
  sendPurchaseConfirmationEmail(purchaseId: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/${purchaseId}/send-email`, {});
  }

  // Ticket download
  downloadTicket(purchaseId: number): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/${purchaseId}/ticket`, { responseType: 'blob' });
  }

  // Analytics
  getPurchaseAnalytics(): Observable<any> {
    return this.http.get(`${this.adminUrl}/analytics`);
  }

  getRevenueByPeriod(startDate: string, endDate: string): Observable<any> {
    const params = { startDate, endDate };
    return this.http.get(`${this.adminUrl}/revenue`, { params });
  }
}
