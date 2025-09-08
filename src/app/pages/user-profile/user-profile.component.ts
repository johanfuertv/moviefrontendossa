import { Component, inject, signal, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatTabsModule } from '@angular/material/tabs';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { AuthService, PurchaseService, ImageService } from '../../core/services';
import { Purchase, PurchaseStatus, PaginatedPurchases } from '../../core/models';
import { SpinnerComponent } from '../../shared/components';

@Component({
  selector: 'app-user-profile',
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatTabsModule,
    MatMenuModule,
    SpinnerComponent
  ],
  template: `
    <div class="profile-container">
      @if (loading()) {
        <app-spinner 
          message="Cargando perfil..." 
          [overlay]="false">
        </app-spinner>
      } @else {
        <div class="profile-content">
          <!-- User Info Section -->
          <mat-card class="user-info-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>account_circle</mat-icon>
                Mi Perfil
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="user-details">
                <div class="user-avatar">
                  <mat-icon>person</mat-icon>
                </div>
                <div class="user-info">
                  <h2>{{currentUser()?.firstName}} {{currentUser()?.lastName}}</h2>
                  <p class="user-email">{{currentUser()?.email}}</p>
                  <p class="user-role">
                    <mat-icon>verified_user</mat-icon>
                    Usuario Registrado
                  </p>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <!-- Purchase History Section -->
          <mat-card class="purchases-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>confirmation_number</mat-icon>
                Historial de Compras
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              @if (purchases().length === 0) {
                <div class="no-purchases">
                  <mat-icon>shopping_cart</mat-icon>
                  <h3>No tienes compras aún</h3>
                  <p>¡Explora nuestra cartelera y compra tus primeras entradas!</p>
                  <button mat-raised-button color="primary" (click)="navigateToHome()">
                    <mat-icon>movie</mat-icon>
                    Ver Películas
                  </button>
                </div>
              } @else {
                <div class="purchases-table">
                  <table mat-table [dataSource]="purchases()" class="purchases-table">
                    <!-- Movie Column -->
                    <ng-container matColumnDef="movie">
                      <th mat-header-cell *matHeaderCellDef>Película</th>
                      <td mat-cell *matCellDef="let purchase">
                        <div class="movie-info">
                          <div class="movie-poster">
                            <img [src]="getPosterUrl(purchase.movie.posterUrl)" [alt]="purchase.movie.title" />
                          </div>
                          <div class="movie-details">
                            <h4>{{purchase.movie.title}}</h4>
                            <p class="movie-price">\${{purchase.movie.price}} por entrada</p>
                          </div>
                        </div>
                      </td>
                    </ng-container>

                    <!-- Quantity Column -->
                    <ng-container matColumnDef="quantity">
                      <th mat-header-cell *matHeaderCellDef>Cantidad</th>
                      <td mat-cell *matCellDef="let purchase">
                        {{purchase.quantity}} entrada{{purchase.quantity > 1 ? 's' : ''}}
                      </td>
                    </ng-container>

                    <!-- Total Column -->
                    <ng-container matColumnDef="total">
                      <th mat-header-cell *matHeaderCellDef>Total</th>
                      <td mat-cell *matCellDef="let purchase">
                        <span class="total-amount">\${{purchase.totalAmount}}</span>
                      </td>
                    </ng-container>

                    <!-- Status Column -->
                    <ng-container matColumnDef="status">
                      <th mat-header-cell *matHeaderCellDef>Estado</th>
                      <td mat-cell *matCellDef="let purchase">
                        <mat-chip [class]="getStatusChipClass(purchase.status)">
                          {{getStatusLabel(purchase.status)}}
                        </mat-chip>
                      </td>
                    </ng-container>

                    <!-- Date Column -->
                    <ng-container matColumnDef="date">
                      <th mat-header-cell *matHeaderCellDef>Fecha</th>
                      <td mat-cell *matCellDef="let purchase">
                        {{purchase.purchaseDate | date:'short'}}
                      </td>
                    </ng-container>

                    <!-- Actions Column -->
                    <ng-container matColumnDef="actions">
                      <th mat-header-cell *matHeaderCellDef>Acciones</th>
                      <td mat-cell *matCellDef="let purchase">
                        <button mat-icon-button [matMenuTriggerFor]="actionMenu">
                          <mat-icon>more_vert</mat-icon>
                        </button>
                        <mat-menu #actionMenu="matMenu">
                          <button mat-menu-item (click)="viewTicketDetails(purchase)">
                            <mat-icon>visibility</mat-icon>
                            <span>Ver Detalles</span>
                          </button>
                          @if (purchase.status === 'COMPLETED') {
                            <button mat-menu-item (click)="downloadTicket(purchase)">
                              <mat-icon>download</mat-icon>
                              <span>Descargar Ticket</span>
                            </button>
                          }
                        </mat-menu>
                      </td>
                    </ng-container>

                    <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                    <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
                  </table>
                </div>
              }
            </mat-card-content>
          </mat-card>
        </div>
      }
    </div>
  `,
  styles: [`
    .profile-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }

    .profile-content {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .user-info-card {
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
    }

    .user-details {
      display: flex;
      align-items: center;
      gap: 24px;
      padding: 20px 0;
    }

    .user-avatar {
      width: 80px;
      height: 80px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
    }

    .user-avatar mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
    }

    .user-info h2 {
      margin: 0 0 8px 0;
      color: #2d3748;
      font-family: var(--heading-font);
      font-size: 1.8rem;
    }

    .user-email {
      margin: 0 0 8px 0;
      color: #718096;
      font-size: 1.1rem;
    }

    .user-role {
      margin: 0;
      color: #667eea;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .purchases-card {
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
    }

    .no-purchases {
      text-align: center;
      padding: 40px;
      color: #718096;
    }

    .no-purchases mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #cbd5e0;
      margin-bottom: 16px;
    }

    .no-purchases h3 {
      margin: 0 0 12px 0;
      color: #2d3748;
      font-family: var(--heading-font);
    }

    .no-purchases p {
      margin: 0 0 24px 0;
      font-size: 1.1rem;
    }

    .purchases-table {
      overflow-x: auto;
    }

    .purchases-table table {
      width: 100%;
      min-width: 800px;
    }

    .movie-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .movie-poster {
      width: 50px;
      height: 75px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 8px;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .movie-poster img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .movie-poster mat-icon {
      color: rgba(255, 255, 255, 0.7);
      font-size: 24px;
      width: 24px;
      height: 24px;
    }

    .movie-details h4 {
      margin: 0 0 4px 0;
      color: #2d3748;
      font-size: 1rem;
    }

    .movie-price {
      margin: 0;
      color: #718096;
      font-size: 0.9rem;
    }

    .total-amount {
      font-weight: 700;
      color: #667eea;
      font-size: 1.1rem;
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

    @media (max-width: 768px) {
      .profile-container {
        padding: 16px;
      }

      .user-details {
        flex-direction: column;
        text-align: center;
        gap: 16px;
      }

      .purchases-table {
        margin: 0 -16px;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserProfileComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly purchaseService = inject(PurchaseService);
  private readonly imageService = inject(ImageService);
  private readonly router = inject(Router);

  protected readonly loading = signal(false);
  protected readonly purchases = signal<Purchase[]>([]);
  protected readonly currentUser = this.authService.currentUser;

  protected readonly displayedColumns = ['movie', 'quantity', 'total', 'status', 'date', 'actions'];

  ngOnInit() {
    this.loadUserPurchases();
  }

  private loadUserPurchases(): void {
    this.loading.set(true);
    console.log('🔄 Loading user purchases...');
    this.purchaseService.getUserPurchases().subscribe({
      next: (purchases) => {
        console.log('✅ Purchases:', purchases);
        this.purchases.set(purchases || []);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('❌ Error loading user purchases:', error);
        if (error?.status === 401 || error?.status === 403) {
          this.purchases.set([]);
        }
        this.loading.set(false);
      }
    });
  }

  protected getStatusLabel(status: PurchaseStatus): string {
    const labels = {
      [PurchaseStatus.PENDING]: 'Pendiente',
      [PurchaseStatus.CONFIRMED]: 'Confirmado',
      [PurchaseStatus.COMPLETED]: 'Completado',
      [PurchaseStatus.CANCELLED]: 'Cancelado',
      [PurchaseStatus.REFUNDED]: 'Reembolsado'
    };
    return labels[status] || status;
  }

  protected getStatusChipClass(status: PurchaseStatus): string {
    const classes = {
      [PurchaseStatus.PENDING]: 'status-pending',
      [PurchaseStatus.CONFIRMED]: 'status-confirmed',
      [PurchaseStatus.COMPLETED]: 'status-completed',
      [PurchaseStatus.CANCELLED]: 'status-cancelled',
      [PurchaseStatus.REFUNDED]: 'status-refunded'
    };
    return classes[status] || '';
  }

  protected viewTicketDetails(purchase: Purchase): void {
    // TODO: Implement ticket details view
    console.log('Viewing ticket details for purchase:', purchase);
  }

  protected downloadTicket(purchase: Purchase): void {
    // TODO: Implement ticket download
    console.log('Downloading ticket for purchase:', purchase);
  }

  protected navigateToHome(): void {
    this.router.navigate(['/']);
  }

  protected getPosterUrl(posterUrl: string | null | undefined): string {
    return this.imageService.getPosterUrl(posterUrl);
  }
}
