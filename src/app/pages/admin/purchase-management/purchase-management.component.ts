import { Component, inject, signal, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CommonModule } from '@angular/common';
import { PurchaseService } from '../../../core/services';
import { Purchase, PaginatedPurchases, PurchaseStatus, PaymentMethod } from '../../../core/models';

@Component({
  selector: 'app-purchase-management',
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatPaginatorModule,
    MatChipsModule,
    MatTooltipModule
  ],
  template: `
    <div class="purchase-management">
      <div class="header">
        <h1>Gestión de Compras</h1>
        <button mat-button (click)="loadPurchases()">
          <mat-icon>refresh</mat-icon>
          Actualizar
        </button>
      </div>

      @if (loading()) {
        <div class="loading-container">
          <p>Cargando compras...</p>
        </div>
      } @else {
        <mat-card>
          <mat-card-content>
            <div class="stats-section">
              <div class="stat-card">
                <mat-icon>receipt</mat-icon>
                <div>
                  <h3>{{purchases()?.totalElements || 0}}</h3>
                  <p>Total Compras</p>
                </div>
              </div>
              
              <div class="stat-card">
                <mat-icon>attach_money</mat-icon>
                <div>
                  <h3>\${{calculateTotalRevenue()}}</h3>
                  <p>Ingresos Totales</p>
                </div>
              </div>
            </div>

            <div class="table-container">
              <table mat-table [dataSource]="purchases()?.content || []" class="purchases-table">
                <ng-container matColumnDef="id">
                  <th mat-header-cell *matHeaderCellDef>ID</th>
                  <td mat-cell *matCellDef="let purchase">#{{purchase.id}}</td>
                </ng-container>

                <ng-container matColumnDef="customer">
                  <th mat-header-cell *matHeaderCellDef>Cliente</th>
                  <td mat-cell *matCellDef="let purchase">
                    <div class="customer-info">
                      <div>{{purchase.customer.firstName}} {{purchase.customer.lastName}}</div>
                      <small>{{purchase.customer.email}}</small>
                    </div>
                  </td>
                </ng-container>

                <ng-container matColumnDef="movie">
                  <th mat-header-cell *matHeaderCellDef>Película</th>
                  <td mat-cell *matCellDef="let purchase">
                    <div class="movie-info">
                      <strong>{{purchase.movie.title}}</strong>
                      <small>\${{purchase.movie.price}} c/u</small>
                    </div>
                  </td>
                </ng-container>

                <ng-container matColumnDef="quantity">
                  <th mat-header-cell *matHeaderCellDef>Cantidad</th>
                  <td mat-cell *matCellDef="let purchase">{{purchase.quantity}}</td>
                </ng-container>

                <ng-container matColumnDef="total">
                  <th mat-header-cell *matHeaderCellDef>Total</th>
                  <td mat-cell *matCellDef="let purchase">
                    <strong>\${{purchase.totalAmount}}</strong>
                  </td>
                </ng-container>

                <ng-container matColumnDef="payment">
                  <th mat-header-cell *matHeaderCellDef>Pago</th>
                  <td mat-cell *matCellDef="let purchase">
                    <div class="payment-info">
                      <div>{{getPaymentMethodLabel(purchase.paymentMethod)}}</div>
                                             <small>****{{purchase.paymentDetails.last4}}</small>
                    </div>
                  </td>
                </ng-container>

                <ng-container matColumnDef="status">
                  <th mat-header-cell *matHeaderCellDef>Estado</th>
                  <td mat-cell *matCellDef="let purchase">
                    <mat-chip [class]="getStatusChipClass(purchase.status)">
                      {{getStatusLabel(purchase.status)}}
                    </mat-chip>
                  </td>
                </ng-container>

                <ng-container matColumnDef="date">
                  <th mat-header-cell *matHeaderCellDef>Fecha</th>
                  <td mat-cell *matCellDef="let purchase">
                    {{purchase.createdAt | date:'short'}}
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
              </table>
            </div>
          </mat-card-content>
        </mat-card>

        @if (purchases() && purchases()!.totalPages > 1) {
          <mat-paginator
            [length]="purchases()!.totalElements"
            [pageSize]="pageSize()"
            [pageIndex]="currentPage()"
            [pageSizeOptions]="[10, 25, 50]"
            (page)="onPageChange($event)"
            showFirstLastButtons>
          </mat-paginator>
        }
      }
    </div>
  `,
  styles: [`
    .purchase-management {
      max-width: 1600px;
      margin: 0 auto;
      padding: 20px;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .header h1 {
      margin: 0;
      color: #333;
    }

    .stats-section {
      display: flex;
      gap: 16px;
      margin-bottom: 24px;
    }

    .stat-card {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      background: #f5f5f5;
      border-radius: 8px;
      flex: 1;
    }

    .stat-card mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: #1976d2;
    }

    .stat-card h3 {
      margin: 0;
      font-size: 1.5em;
      color: #333;
    }

    .stat-card p {
      margin: 0;
      color: #666;
      font-size: 0.9em;
    }

    .table-container {
      overflow-x: auto;
    }

    .purchases-table {
      width: 100%;
      min-width: 1100px;
    }

    .customer-info, .movie-info, .payment-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .customer-info small, .movie-info small, .payment-info small {
      color: #666;
      font-size: 0.8em;
    }

    .status-created {
      background-color: #ff9800 !important;
      color: white !important;
    }

    .status-paid {
      background-color: #4caf50 !important;
      color: white !important;
    }

    .status-pending {
      background-color: #ff9800 !important;
      color: white !important;
    }

    .status-confirmed {
      background-color: #2196f3 !important;
      color: white !important;
    }

    .status-completed {
      background-color: #4caf50 !important;
      color: white !important;
    }

    .status-cancelled {
      background-color: #f44336 !important;
      color: white !important;
    }

    .status-refunded {
      background-color: #9e9e9e !important;
      color: white !important;
    }

    .loading-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 200px;
    }

    @media (max-width: 768px) {
      .header {
        flex-direction: column;
        gap: 16px;
        align-items: stretch;
      }

      .stats-section {
        flex-direction: column;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PurchaseManagementComponent implements OnInit {
  private readonly purchaseService = inject(PurchaseService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly loading = signal(false);
  protected readonly purchases = signal<PaginatedPurchases | null>(null);
  protected readonly currentPage = signal(0);
  protected readonly pageSize = signal(10);

  protected readonly displayedColumns = [
    'id', 'customer', 'movie', 'quantity', 'total', 'payment', 'status', 'date'
  ];

  ngOnInit() {
    this.loadPurchases();
  }

  protected loadPurchases(): void {
    this.loading.set(true);
    
    this.purchaseService.getAllPurchases(this.currentPage(), this.pageSize()).subscribe({
      next: (purchases) => {
        this.purchases.set(purchases);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading purchases:', error);
        this.loading.set(false);
        this.snackBar.open('Error al cargar compras', 'Cerrar', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  protected onPageChange(event: PageEvent): void {
    this.currentPage.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.loadPurchases();
  }

  protected calculateTotalRevenue(): number {
    const purchases = this.purchases()?.content || [];
    return purchases
      .filter(p => p.status === PurchaseStatus.COMPLETED)
      .reduce((total, p) => total + p.totalAmount, 0);
  }

  protected getPaymentMethodLabel(method: PaymentMethod): string {
    switch (method) {
      case PaymentMethod.CREDIT_CARD: return 'Tarjeta de Crédito';
      case PaymentMethod.DEBIT_CARD: return 'Tarjeta de Débito';
      case PaymentMethod.PAYPAL: return 'PayPal';
      case PaymentMethod.BANK_TRANSFER: return 'Transferencia Bancaria';
      case PaymentMethod.CASH: return 'Efectivo';
      default: return method;
    }
  }

  protected getStatusLabel(status: PurchaseStatus): string {
    switch (status) {
      case PurchaseStatus.PENDING: return 'Pendiente';
      case PurchaseStatus.CONFIRMED: return 'Confirmada';
      case PurchaseStatus.COMPLETED: return 'Completada';
      case PurchaseStatus.CANCELLED: return 'Cancelada';
      case PurchaseStatus.REFUNDED: return 'Reembolsada';
      default: return status;
    }
  }

  protected getStatusChipClass(status: PurchaseStatus): string {
    switch (status) {
      case PurchaseStatus.PENDING: return 'status-pending';
      case PurchaseStatus.CONFIRMED: return 'status-confirmed';
      case PurchaseStatus.COMPLETED: return 'status-completed';
      case PurchaseStatus.CANCELLED: return 'status-cancelled';
      case PurchaseStatus.REFUNDED: return 'status-refunded';
      default: return '';
    }
  }
}
