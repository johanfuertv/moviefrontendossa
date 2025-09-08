import { Component, inject, signal, computed, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatStepperModule } from '@angular/material/stepper';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';
import { catchError, of } from 'rxjs';
import { MovieService, PurchaseService } from '../../core/services';
import { Movie, PurchaseRequest, PaymentMethod, PAYMENT_METHODS } from '../../core/models';
import { SpinnerComponent } from '../../shared/components';
import { ImageService } from '../../core/services/image.service';

@Component({
  selector: 'app-checkout',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatStepperModule,
    MatDividerModule,
    MatSnackBarModule,
    SpinnerComponent
  ],
  template: `
    <div class="checkout-container">
      @if (loading()) {
        <app-spinner 
          message="Cargando información..." 
          [overlay]="false">
        </app-spinner>
      } @else if (movie()) {
        <div class="checkout-content">
          <div class="checkout-form">
            <h1>Comprar Entradas</h1>

            <mat-stepper [linear]="true" #stepper>
              <!-- Step 1: Quantity Selection -->
              <mat-step [stepControl]="quantityForm" label="Cantidad">
                <form [formGroup]="quantityForm">
                  <div class="step-content">
                    <h2>Seleccionar Cantidad</h2>
                    
                    <mat-form-field appearance="outline" class="full-width">
                      <mat-label>Número de entradas</mat-label>
                      <mat-select formControlName="quantity">
                        @for (num of [1,2,3,4,5,6,7,8]; track num) {
                          <mat-option [value]="num">{{num}} entrada{{num > 1 ? 's' : ''}}</mat-option>
                        }
                      </mat-select>
                    </mat-form-field>

                    <div class="quantity-summary">
                      <p><strong>Precio por entrada:</strong> \${{movie()!.price}}</p>
                      <p><strong>Cantidad:</strong> {{quantityForm.get('quantity')?.value || 1}}</p>
                      <mat-divider></mat-divider>
                      <p class="total"><strong>Total: \${{totalAmount()}}</strong></p>
                    </div>

                    <div class="step-actions">
                      <button mat-raised-button color="primary" matStepperNext>
                        Continuar
                      </button>
                    </div>
                  </div>
                </form>
              </mat-step>

              <!-- Step 2: Payment Information -->
              <mat-step [stepControl]="paymentForm" label="Pago">
                <form [formGroup]="paymentForm">
                  <div class="step-content">
                    <h2>Información de Pago</h2>
                    <p class="payment-note">
                      <mat-icon>info</mat-icon>
                      Este es un pago simulado. No se procesará ningún cargo real.
                    </p>

                    <mat-form-field appearance="outline" class="full-width">
                      <mat-label>Método de Pago</mat-label>
                      <mat-select formControlName="method">
                        @for (method of paymentMethods; track method.value) {
                          <mat-option [value]="method.value">
                            <mat-icon>{{method.icon}}</mat-icon>
                            {{method.label}}
                          </mat-option>
                        }
                      </mat-select>
                    </mat-form-field>

                    <mat-form-field appearance="outline" class="full-width">
                      <mat-label>Nombre en la tarjeta</mat-label>
                      <input matInput formControlName="name" placeholder="Como aparece en la tarjeta">
                      @if (paymentForm.get('name')?.hasError('required') && paymentForm.get('name')?.touched) {
                        <mat-error>Nombre es requerido</mat-error>
                      }
                    </mat-form-field>

                    <mat-form-field appearance="outline" class="full-width">
                      <mat-label>Últimos 4 dígitos</mat-label>
                      <input matInput formControlName="last4" placeholder="1234" maxlength="4">
                      @if (paymentForm.get('last4')?.hasError('required') && paymentForm.get('last4')?.touched) {
                        <mat-error>Últimos 4 dígitos son requeridos</mat-error>
                      }
                      @if (paymentForm.get('last4')?.hasError('pattern') && paymentForm.get('last4')?.touched) {
                        <mat-error>Debe ser 4 dígitos</mat-error>
                      }
                    </mat-form-field>

                    <div class="step-actions">
                      <button mat-button matStepperPrevious>Volver</button>
                      <button mat-raised-button color="primary" matStepperNext>
                        Continuar
                      </button>
                    </div>
                  </div>
                </form>
              </mat-step>

              <!-- Step 3: Confirmation -->
              <mat-step label="Confirmar">
                <div class="step-content">
                  <h2>Confirmar Compra</h2>
                  
                  <mat-card class="summary-card">
                    <mat-card-header>
                      <mat-card-title>Resumen de Compra</mat-card-title>
                    </mat-card-header>
                    <mat-card-content>
                      <div class="summary-item">
                        <strong>Película:</strong> {{movie()!.title}}
                      </div>
                      <div class="summary-item">
                        <strong>Género:</strong> {{movie()!.genre}}
                      </div>
                      <div class="summary-item">
                        <strong>Duración:</strong> {{movie()!.durationMin}} min
                      </div>
                      <div class="summary-item">
                        <strong>Cantidad:</strong> {{quantityForm.get('quantity')?.value}} entrada(s)
                      </div>
                      <div class="summary-item">
                        <strong>Precio unitario:</strong> \${{movie()!.price}}
                      </div>
                      <mat-divider></mat-divider>
                      <div class="summary-item total-item">
                        <strong>Total a Pagar:</strong>
                        <span class="total-price">\${{totalAmount()}}</span>
                      </div>
                      
                      <mat-divider></mat-divider>
                      
                      <div class="payment-info">
                        <h4>Información de Pago</h4>
                        <div class="summary-item">
                          <strong>Método:</strong> {{getPaymentMethodLabel()}}
                        </div>
                        <div class="summary-item">
                          <strong>Tarjeta:</strong> ****{{paymentForm.get('last4')?.value}}
                        </div>
                      </div>
                    </mat-card-content>
                  </mat-card>

                  <div class="step-actions">
                    <button mat-button matStepperPrevious>Volver</button>
                    <button 
                      mat-raised-button 
                      color="primary" 
                      (click)="completePurchase()"
                      [disabled]="purchasing()"
                      class="purchase-button"
                    >
                      @if (purchasing()) {
                        <app-spinner [size]="20" [overlay]="false"></app-spinner>
                        Procesando...
                      } @else {
                        Confirmar Compra - \${{totalAmount()}}
                      }
                    </button>
                  </div>
                </div>
              </mat-step>
            </mat-stepper>
          </div>

          <!-- Movie Info Sidebar -->
          <div class="movie-sidebar">
            <mat-card>
                             <div class="sidebar-poster">
                 <img [src]="getPosterUrl(movie()!.posterUrl)" [alt]="movie()!.title" />
                 @if (movie()!.classification) {
                   <div class="movie-classification">
                     {{movie()!.classification}}
                   </div>
                 }
               </div>
              <mat-card-content>
                <h3>{{movie()!.title}}</h3>
                <p class="movie-genre">{{movie()!.genre}}</p>
                <p class="movie-duration">{{movie()!.durationMin}} min</p>
                @if (movie()!.synopsis) {
                  <p class="movie-synopsis">{{movie()!.synopsis | slice:0:80}}...</p>
                }
              </mat-card-content>
            </mat-card>
          </div>
        </div>
      } @else {
        <div class="error-container">
          <mat-icon>error</mat-icon>
          <h2>Película no encontrada</h2>
          <p>No se pudo cargar la información de la película.</p>
          <button mat-raised-button color="primary" (click)="goBack()">
            Volver al Catálogo
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .checkout-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }

    .checkout-content {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 32px;
    }

    .checkout-form h1 {
      margin-bottom: 24px;
      color: #333;
      font-family: var(--heading-font);
      font-size: 2rem;
    }

    .step-content {
      padding: 24px 0;
    }

    .step-content h2 {
      margin-bottom: 16px;
      color: #555;
      font-family: var(--heading-font);
    }

    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }

    .quantity-summary {
      background: #f8fafc;
      padding: 20px;
      border-radius: 12px;
      margin: 20px 0;
      border: 1px solid #e2e8f0;
    }

    .quantity-summary p {
      margin: 8px 0;
      font-size: 1rem;
    }

    .quantity-summary .total {
      font-size: 1.3em;
      color: #667eea;
      font-weight: 700;
    }

    .payment-note {
      background: #e3f2fd;
      padding: 16px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 20px;
      color: #1976d2;
      font-size: 0.95rem;
    }

    .summary-card {
      margin-bottom: 24px;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    }

    .summary-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid #f1f5f9;
    }

    .summary-item:last-child {
      border-bottom: none;
    }

    .total-item {
      font-size: 1.2em;
      color: #667eea;
      font-weight: 700;
    }

    .total-price {
      font-size: 1.4em;
      font-weight: 700;
      color: #667eea;
    }

    .payment-info {
      margin-top: 20px;
      padding-top: 20px;
      border-top: 2px solid #e2e8f0;
    }

    .payment-info h4 {
      margin: 0 0 16px 0;
      color: #555;
      font-family: var(--heading-font);
    }

    .step-actions {
      display: flex;
      gap: 16px;
      margin-top: 24px;
    }

    .step-actions button {
      flex: 1;
      height: 48px;
      border-radius: 8px;
      font-weight: 600;
    }

    .purchase-button {
      height: 56px !important;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
      box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
      transition: all 0.3s ease;
    }

    .purchase-button:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 30px rgba(102, 126, 234, 0.6);
    }

    .movie-sidebar {
      position: sticky;
      top: 20px;
    }

    .sidebar-poster {
      height: 300px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      position: relative;
      overflow: hidden;
    }

    .sidebar-poster img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .no-poster {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: rgba(255, 255, 255, 0.7);
    }

    .no-poster mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
    }

    .movie-classification {
      position: absolute;
      top: 12px;
      right: 12px;
      background: rgba(0, 0, 0, 0.9);
      color: white;
      padding: 6px 10px;
      border-radius: 6px;
      font-size: 0.9rem;
      font-weight: 700;
      z-index: 2;
    }

    .movie-sidebar mat-card-content {
      padding: 20px !important;
    }

    .movie-sidebar h3 {
      margin: 0 0 12px 0;
      font-weight: 600;
      font-family: var(--heading-font);
      color: #2d3748;
    }

    .movie-genre, .movie-duration {
      color: #666;
      margin: 8px 0;
      font-size: 0.9rem;
    }

    .movie-synopsis {
      color: #4a5568;
      margin: 12px 0 0 0;
      line-height: 1.5;
      font-size: 0.9rem;
    }

    .error-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 400px;
      text-align: center;
      background: white;
      border-radius: 16px;
      padding: 40px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
    }

    .error-container mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #f44336;
      margin-bottom: 16px;
    }

    .error-container h2 {
      color: #2d3748;
      margin: 0 0 12px 0;
      font-family: var(--heading-font);
      font-size: 1.8rem;
    }

    .error-container p {
      color: #718096;
      margin: 0 0 24px 0;
      font-size: 1.1rem;
    }

    @media (max-width: 768px) {
      .checkout-content {
        grid-template-columns: 1fr;
        gap: 24px;
      }

      .movie-sidebar {
        order: -1;
      }

      .step-actions {
        flex-direction: column;
      }

      .step-actions button {
        width: 100%;
      }
    }

    @media (max-width: 480px) {
      .checkout-container {
        padding: 16px;
      }

      .checkout-form h1 {
        font-size: 1.5rem;
      }

      .quantity-summary {
        padding: 16px;
      }

      .payment-note {
        padding: 12px;
        font-size: 0.9rem;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CheckoutComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly movieService = inject(MovieService);
  private readonly purchaseService = inject(PurchaseService);
  private readonly imageService = inject(ImageService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly loading = signal(false);
  protected readonly purchasing = signal(false);
  protected readonly movie = signal<Movie | null>(null);

  protected readonly quantityForm: FormGroup;
  protected readonly paymentForm: FormGroup;

  protected readonly paymentMethods = PAYMENT_METHODS;

  protected readonly totalAmount = computed(() => {
    const quantity = this.quantityForm.get('quantity')?.value || 1;
    const price = this.movie()?.price || 0;
    return quantity * price;
  });

  constructor() {
    this.quantityForm = this.fb.group({
      quantity: [1, [Validators.required, Validators.min(1), Validators.max(8)]]
    });

    this.paymentForm = this.fb.group({
      method: [PaymentMethod.CREDIT_CARD, Validators.required],
      name: ['', [Validators.required, Validators.minLength(2)]],
      last4: ['', [Validators.required, Validators.pattern(/^\d{4}$/)]]
    });
  }

  ngOnInit() {
    const movieId = this.route.snapshot.paramMap.get('movieId');
    if (movieId) {
      this.loadMovie(movieId);
    } else {
      this.router.navigate(['/']);
    }
  }

  private loadMovie(id: string): void {
    this.loading.set(true);
    
    this.movieService.getMovieById(id).pipe(
      catchError(error => {
        console.error('Error loading movie:', error);
        return of(null);
      })
    ).subscribe(movie => {
      this.movie.set(movie);
      this.loading.set(false);
      
      if (!movie) {
        this.router.navigate(['/']);
      }
    });
  }

  protected getPaymentMethodLabel(): string {
    const method = this.paymentForm.get('method')?.value;
    const paymentMethod = this.paymentMethods.find(pm => pm.value === method);
    return paymentMethod?.label || method;
  }

  protected completePurchase(): void {
    if (this.quantityForm.invalid || this.paymentForm.invalid) {
      return;
    }

    const movie = this.movie();
    if (!movie) return;

    this.purchasing.set(true);

    const purchaseData: PurchaseRequest = {
      movieId: movie.id,
      quantity: this.quantityForm.get('quantity')?.value,
      payment: {
        method: this.paymentForm.get('method')?.value,
        name: this.paymentForm.get('name')?.value,
        last4: this.paymentForm.get('last4')?.value
      }
    };

    this.purchaseService.createPurchase(purchaseData).subscribe({
      next: (purchase) => {
        this.purchasing.set(false);
        
        console.log('✅ Purchase created successfully:', purchase);
        console.log('✅ Purchase object:', JSON.stringify(purchase, null, 2));
        console.log('✅ Purchase type:', typeof purchase);
        console.log('✅ Purchase keys:', Object.keys(purchase));
        console.log('✅ Purchase ID:', purchase?.id);
        console.log('✅ Purchase ID type:', typeof purchase?.id);
        
        // Verificar que el ID exista antes de enviar el email
        if (purchase && purchase.id) {
          console.log('📧 Sending confirmation email for purchase ID:', purchase.id);
          this.purchaseService.sendPurchaseConfirmationEmail(purchase.id).subscribe({
            next: (emailResponse) => {
              console.log('✅ Email sent successfully:', emailResponse);
              this.snackBar.open(
                'Compra realizada exitosamente. Email de confirmación enviado.',
                'Cerrar',
                {
                  duration: 5000,
                  panelClass: ['success-snackbar']
                }
              );
            },
            error: (emailError) => {
              console.error('❌ Error sending confirmation email:', emailError);
              this.snackBar.open(
                'Compra realizada exitosamente, pero hubo un problema enviando el email de confirmación.',
                'Cerrar',
                {
                  duration: 5000,
                  panelClass: ['warning-snackbar']
                }
              );
            }
          });
        } else {
          console.error('❌ Purchase ID is undefined:', purchase);
          this.snackBar.open(
            'Compra realizada exitosamente',
            'Cerrar',
            {
              duration: 5000,
              panelClass: ['warning-snackbar']
            }
          );
        }
        
        this.router.navigate(['/']);
      },
      error: (error) => {
        this.purchasing.set(false);
        this.snackBar.open(
          error.error?.message || 'Error al procesar la compra. Intenta nuevamente.',
          'Cerrar',
          {
            duration: 5000,
            panelClass: ['error-snackbar']
          }
        );
      }
    });
  }

  protected goBack(): void {
    this.router.navigate(['/']);
  }

  protected getPosterUrl(posterUrl: string | null | undefined): string {
    return this.imageService.getPosterUrl(posterUrl);
  }
}
