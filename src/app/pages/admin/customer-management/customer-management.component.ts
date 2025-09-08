import { Component, inject, signal, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { debounceTime, distinctUntilChanged, startWith } from 'rxjs/operators';
import { CustomerService } from '../../../core/services';
import { Customer, PaginatedCustomers } from '../../../core/models';

@Component({
  selector: 'app-customer-management',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
    MatSnackBarModule,
    MatPaginatorModule,
    MatChipsModule
  ],
  template: `
    <div class="customer-management">
      <div class="header">
        <h1>Gestión de Clientes</h1>
        
        <mat-form-field appearance="outline" class="search-field">
          <mat-label>Buscar clientes...</mat-label>
          <input matInput [formControl]="searchControl" placeholder="Nombre, email...">
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
      </div>

      @if (loading()) {
        <div class="loading-container">
          <p>Cargando clientes...</p>
        </div>
      } @else {
        <mat-card>
          <mat-card-content>
            <div class="table-container">
              <table mat-table [dataSource]="customers()?.content || []" class="customers-table">
                <ng-container matColumnDef="name">
                  <th mat-header-cell *matHeaderCellDef>Nombre</th>
                  <td mat-cell *matCellDef="let customer">
                    {{customer.firstName}} {{customer.lastName}}
                  </td>
                </ng-container>

                <ng-container matColumnDef="email">
                  <th mat-header-cell *matHeaderCellDef>Email</th>
                  <td mat-cell *matCellDef="let customer">{{customer.email}}</td>
                </ng-container>

                <ng-container matColumnDef="phone">
                  <th mat-header-cell *matHeaderCellDef>Teléfono</th>
                  <td mat-cell *matCellDef="let customer">{{customer.phone}}</td>
                </ng-container>

                <ng-container matColumnDef="roles">
                  <th mat-header-cell *matHeaderCellDef>Roles</th>
                  <td mat-cell *matCellDef="let customer">
                    <mat-chip-set>
                      @for (role of customer.roles; track role) {
                        <mat-chip [class]="role === 'ADMIN' ? 'admin-role' : 'user-role'">
                          {{role}}
                        </mat-chip>
                      }
                    </mat-chip-set>
                  </td>
                </ng-container>

                <ng-container matColumnDef="status">
                  <th mat-header-cell *matHeaderCellDef>Estado</th>
                  <td mat-cell *matCellDef="let customer">
                    <mat-chip [class]="customer.active ? 'active-chip' : 'inactive-chip'">
                      {{customer.active ? 'Activo' : 'Inactivo'}}
                    </mat-chip>
                  </td>
                </ng-container>

                <ng-container matColumnDef="createdAt">
                  <th mat-header-cell *matHeaderCellDef>Fecha de Registro</th>
                  <td mat-cell *matCellDef="let customer">
                    {{customer.createdAt | date:'short'}}
                  </td>
                </ng-container>

                <ng-container matColumnDef="actions">
                  <th mat-header-cell *matHeaderCellDef>Acciones</th>
                  <td mat-cell *matCellDef="let customer" class="actions-cell">
                    @if (customer.active) {
                      <button 
                        mat-icon-button 
                        color="warn" 
                        (click)="disableCustomer(customer)" 
                        title="Deshabilitar cliente"
                      >
                        <mat-icon>block</mat-icon>
                      </button>
                    } @else {
                      <button 
                        mat-icon-button 
                        color="primary" 
                        (click)="enableCustomer(customer)" 
                        title="Habilitar cliente"
                      >
                        <mat-icon>check_circle</mat-icon>
                      </button>
                    }
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
              </table>
            </div>
          </mat-card-content>
        </mat-card>

        @if (customers() && customers()!.totalPages > 1) {
          <mat-paginator
            [length]="customers()!.totalElements"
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
    .customer-management {
      max-width: 1400px;
      margin: 0 auto;
      padding: 20px;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      gap: 16px;
    }

    .header h1 {
      margin: 0;
      color: #333;
      flex: 1;
    }

    .search-field {
      min-width: 300px;
    }

    .table-container {
      overflow-x: auto;
    }

    .customers-table {
      width: 100%;
      min-width: 900px;
    }

    .admin-role {
      background-color: #ff9800 !important;
      color: white !important;
    }

    .user-role {
      background-color: #2196f3 !important;
      color: white !important;
    }

    .active-chip {
      background-color: #4caf50 !important;
      color: white !important;
    }

    .inactive-chip {
      background-color: #f44336 !important;
      color: white !important;
    }

    .actions-cell {
      display: flex;
      gap: 8px;
      justify-content: center;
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
        align-items: stretch;
      }

      .search-field {
        min-width: auto;
        width: 100%;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomerManagementComponent implements OnInit {
  private readonly customerService = inject(CustomerService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly searchControl = new FormControl('');
  protected readonly loading = signal(false);
  protected readonly customers = signal<PaginatedCustomers | null>(null);
  protected readonly currentPage = signal(0);
  protected readonly pageSize = signal(10);

  protected readonly displayedColumns = [
    'name', 'email', 'phone', 'roles', 'status', 'createdAt', 'actions'
  ];

  ngOnInit() {
    this.setupSearchSubscription();
    this.loadCustomers();
  }

  private setupSearchSubscription(): void {
    this.searchControl.valueChanges.pipe(
      startWith(''),
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(() => {
      this.currentPage.set(0);
      this.loadCustomers();
    });
  }

  private loadCustomers(): void {
    this.loading.set(true);
    
    this.customerService.getCustomers(
      this.currentPage(),
      this.pageSize(),
      this.searchControl.value || undefined
    ).subscribe({
      next: (customers) => {
        console.log('Customers loaded successfully:', customers);
        this.customers.set(customers);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading customers:', error);
        this.loading.set(false);
        this.snackBar.open(
          error.message || 'Error al cargar clientes. Verifica la consola para más detalles.',
          'Cerrar',
          { duration: 5000, panelClass: ['error-snackbar'] }
        );
      }
    });
  }

  protected onPageChange(event: PageEvent): void {
    this.currentPage.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.loadCustomers();
  }

  protected disableCustomer(customer: Customer): void {
    if (confirm(`¿Estás seguro de que deseas deshabilitar al cliente "${customer.firstName} ${customer.lastName}"?`)) {
      this.customerService.disableCustomer(customer.id).subscribe({
        next: () => {
          this.snackBar.open('Cliente deshabilitado exitosamente', 'Cerrar', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.loadCustomers();
        },
        error: (error) => {
          this.snackBar.open(
            error.message || 'Error al deshabilitar el cliente',
            'Cerrar',
            { duration: 5000, panelClass: ['error-snackbar'] }
          );
        }
      });
    }
  }

  protected enableCustomer(customer: Customer): void {
    if (confirm(`¿Estás seguro de que deseas habilitar al cliente "${customer.firstName} ${customer.lastName}"?`)) {
      this.customerService.enableCustomer(customer.id).subscribe({
        next: () => {
          this.snackBar.open('Cliente habilitado exitosamente', 'Cerrar', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.loadCustomers();
        },
        error: (error) => {
          this.snackBar.open(
            error.message || 'Error al habilitar el cliente',
            'Cerrar',
            { duration: 5000, panelClass: ['error-snackbar'] }
          );
        }
      });
    }
  }
}
