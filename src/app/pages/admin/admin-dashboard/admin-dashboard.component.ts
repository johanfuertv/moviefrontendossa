import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatGridListModule } from '@angular/material/grid-list';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-dashboard',
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatGridListModule
  ],
  template: `
    <div class="admin-dashboard">
      <h1>Panel de Administración</h1>
      <p class="subtitle">Gestiona películas, clientes y compras</p>

      <div class="dashboard-grid">
        <mat-card class="dashboard-card" (click)="navigateToMovies()">
          <mat-card-header>
            <mat-icon mat-card-avatar>movie</mat-icon>
            <mat-card-title>Gestión de Películas</mat-card-title>
            <mat-card-subtitle>Crear, editar y administrar películas</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p>Administra el catálogo de películas, sube pósters y gestiona la información de cada película.</p>
          </mat-card-content>
          <mat-card-actions>
            <button mat-raised-button color="primary">
              <mat-icon>edit</mat-icon>
              Gestionar Películas
            </button>
          </mat-card-actions>
        </mat-card>

        <mat-card class="dashboard-card" (click)="navigateToCustomers()">
          <mat-card-header>
            <mat-icon mat-card-avatar>people</mat-icon>
            <mat-card-title>Gestión de Clientes</mat-card-title>
            <mat-card-subtitle>Ver y administrar usuarios registrados</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p>Consulta la lista de clientes registrados y gestiona sus cuentas.</p>
          </mat-card-content>
          <mat-card-actions>
            <button mat-raised-button color="primary">
              <mat-icon>group</mat-icon>
              Ver Clientes
            </button>
          </mat-card-actions>
        </mat-card>

        <mat-card class="dashboard-card" (click)="navigateToPurchases()">
          <mat-card-header>
            <mat-icon mat-card-avatar>receipt</mat-icon>
            <mat-card-title>Gestión de Compras</mat-card-title>
            <mat-card-subtitle>Ver historial de compras y ventas</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p>Consulta todas las compras realizadas y su estado.</p>
          </mat-card-content>
          <mat-card-actions>
            <button mat-raised-button color="primary">
              <mat-icon>shopping_cart</mat-icon>
              Ver Compras
            </button>
          </mat-card-actions>
        </mat-card>
      </div>

      <div class="quick-actions">
        <h2>Acciones Rápidas</h2>
        <div class="action-buttons">
          <button mat-raised-button color="accent" (click)="navigateToMovies()">
            <mat-icon>add</mat-icon>
            Nueva Película
          </button>
          <button mat-stroked-button (click)="goToPublicSite()">
            <mat-icon>public</mat-icon>
            Ver Sitio Público
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-dashboard {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }

    h1 {
      text-align: center;
      margin-bottom: 8px;
      color: #333;
    }

    .subtitle {
      text-align: center;
      color: #666;
      margin-bottom: 32px;
    }

    .dashboard-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 24px;
      margin-bottom: 32px;
    }

    .dashboard-card {
      cursor: pointer;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      height: 100%;
    }

    .dashboard-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 12px rgba(0,0,0,0.15);
    }

    .dashboard-card mat-icon[mat-card-avatar] {
      background: #1976d2;
      color: white;
      width: 40px;
      height: 40px;
      font-size: 24px;
      line-height: 40px;
      text-align: center;
    }

    .dashboard-card mat-card-content p {
      margin: 16px 0;
      line-height: 1.5;
      color: #666;
    }

    .dashboard-card mat-card-actions {
      padding: 16px !important;
    }

    .dashboard-card mat-card-actions button {
      width: 100%;
    }

    .quick-actions {
      text-align: center;
    }

    .quick-actions h2 {
      margin-bottom: 16px;
      color: #555;
    }

    .action-buttons {
      display: flex;
      gap: 16px;
      justify-content: center;
    }

    .action-buttons button {
      min-width: 160px;
    }

    @media (max-width: 768px) {
      .dashboard-grid {
        grid-template-columns: 1fr;
      }

      .action-buttons {
        flex-direction: column;
        align-items: center;
      }

      .action-buttons button {
        width: 200px;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminDashboardComponent {
  private readonly router = inject(Router);

  protected navigateToMovies(): void {
    this.router.navigate(['/admin/movies']);
  }

  protected navigateToCustomers(): void {
    this.router.navigate(['/admin/customers']);
  }

  protected navigateToPurchases(): void {
    this.router.navigate(['/admin/purchases']);
  }

  protected goToPublicSite(): void {
    this.router.navigate(['/']);
  }
}
