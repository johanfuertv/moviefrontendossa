import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PaginatedCustomers } from '../models';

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

    return this.http.get<PaginatedCustomers>(this.adminUrl, { params });
  }

  disableCustomer(id: number): Observable<void> {
    return this.http.patch<void>(`${this.adminUrl}/${id}/disable`, {});
  }
}
