import { Routes } from '@angular/router';

export const adminRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
  },
  {
    path: 'movies',
    loadComponent: () => import('./movie-management/movie-management.component').then(m => m.MovieManagementComponent)
  },
  {
    path: 'customers',
    loadComponent: () => import('./customer-management/customer-management.component').then(m => m.CustomerManagementComponent)
  },
  {
    path: 'purchases',
    loadComponent: () => import('./purchase-management/purchase-management.component').then(m => m.PurchaseManagementComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
