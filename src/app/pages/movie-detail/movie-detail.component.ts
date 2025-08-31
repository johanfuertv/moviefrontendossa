import { Component, inject, signal, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location, CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { catchError, of } from 'rxjs';
import { MovieService, AuthService } from '../../core/services';
import { Movie, MovieClassification } from '../../core/models';
import { SpinnerComponent } from '../../shared/components';
import { ImageService } from '../../core/services/image.service';

@Component({
  selector: 'app-movie-detail',
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    SpinnerComponent
  ],
  template: `
    <div class="movie-detail-container">
      @if (loading()) {
        <app-spinner 
          message="Cargando película..." 
          [overlay]="false">
        </app-spinner>
      } @else if (movie()) {
        <div class="movie-detail">
          <button mat-icon-button (click)="goBack()" class="back-button">
            <mat-icon>arrow_back</mat-icon>
          </button>

          <div class="movie-content">
                         <div class="movie-poster-section">
               <img [src]="getPosterUrl(movie()!.posterUrl)" [alt]="movie()!.title" class="movie-poster-large" />
              @if (movie()!.classification) {
                <div class="movie-classification-badge">
                  {{movie()!.classification}}
                </div>
              }
            </div>

            <div class="movie-info-section">
              <mat-card class="info-card">
                <mat-card-header>
                  <mat-card-title>{{movie()!.title}}</mat-card-title>
                  <mat-card-subtitle>
                    <mat-chip-set>
                      <mat-chip>{{movie()!.genre}}</mat-chip>
                      <mat-chip>{{movie()!.durationMin}} min</mat-chip>
                      @if (movie()!.classification) {
                        <mat-chip class="classification-chip">{{movie()!.classification}}</mat-chip>
                      }
                    </mat-chip-set>
                  </mat-card-subtitle>
                </mat-card-header>

                <mat-card-content>
                  @if (movie()!.synopsis) {
                    <h3>Sinopsis</h3>
                    <p class="movie-synopsis">{{movie()!.synopsis}}</p>
                  }
                  
                  <mat-divider></mat-divider>
                  
                  <h3>Descripción</h3>
                  <p class="movie-description">{{movie()!.description}}</p>
                  
                  <mat-divider></mat-divider>
                  
                  <div class="movie-details">
                    <div class="detail-item">
                      <strong>Duración:</strong> {{movie()!.durationMin}} minutos
                    </div>
                    <div class="detail-item">
                      <strong>Género:</strong> {{movie()!.genre}}
                    </div>
                    <div class="detail-item">
                      <strong>Clasificación:</strong> 
                      <span class="classification-text">{{getClassificationLabel(movie()!.classification || undefined)}}</span>
                    </div>
                    <div class="detail-item">
                      <strong>Precio:</strong> 
                      <span class="price">\${{movie()!.price}}</span>
                    </div>
                  </div>
                </mat-card-content>

                <mat-card-actions>
                  <button 
                    mat-raised-button 
                    color="primary" 
                    class="buy-button"
                    (click)="buyTicket()"
                  >
                    <mat-icon>confirmation_number</mat-icon>
                    Comprar Entrada - \${{movie()!.price}}
                  </button>
                  
                  <button mat-button (click)="goBack()">
                    <mat-icon>arrow_back</mat-icon>
                    Volver al Catálogo
                  </button>
                </mat-card-actions>
              </mat-card>
            </div>
          </div>
        </div>
      } @else {
        <div class="error-container">
          <mat-icon>error</mat-icon>
          <h2>Película no encontrada</h2>
          <p>La película que buscas no existe o no está disponible.</p>
          <button mat-raised-button color="primary" (click)="goBack()">
            Volver al Catálogo
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .movie-detail-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }

    .back-button {
      margin-bottom: 20px;
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(10px);
      border-radius: 50%;
      transition: all 0.3s ease;
    }

    .back-button:hover {
      background: white;
      transform: scale(1.1);
    }

    .movie-content {
      display: grid;
      grid-template-columns: 1fr 2fr;
      gap: 32px;
      align-items: start;
    }

    .movie-poster-section {
      display: flex;
      justify-content: center;
      position: relative;
    }

    .movie-poster-large {
      width: 100%;
      max-width: 400px;
      height: auto;
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
      transition: transform 0.3s ease;
    }

    .movie-poster-large:hover {
      transform: scale(1.02);
    }

    .movie-classification-badge {
      position: absolute;
      top: 16px;
      right: 16px;
      background: rgba(0, 0, 0, 0.9);
      color: white;
      padding: 8px 12px;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 700;
      z-index: 2;
      backdrop-filter: blur(10px);
    }

    .no-poster-large {
      width: 100%;
      max-width: 400px;
      height: 600px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 16px;
      color: rgba(255, 255, 255, 0.7);
    }

    .no-poster-large mat-icon {
      font-size: 120px;
      width: 120px;
      height: 120px;
    }

    .info-card {
      height: fit-content;
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
    }

    .movie-synopsis,
    .movie-description {
      line-height: 1.6;
      margin: 16px 0;
      color: #4a5568;
    }

    .movie-synopsis {
      font-size: 1.1rem;
      font-style: italic;
    }

    .movie-details {
      margin-top: 24px;
    }

    .detail-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid #e2e8f0;
      transition: background-color 0.2s ease;
    }

    .detail-item:hover {
      background-color: #f7fafc;
      border-radius: 8px;
      padding-left: 12px;
      padding-right: 12px;
    }

    .detail-item:last-child {
      border-bottom: none;
    }

    .classification-text {
      font-weight: 600;
      color: #667eea;
    }

    .price {
      font-size: 1.4em;
      font-weight: 700;
      color: #667eea;
    }

    .classification-chip {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
      color: white !important;
    }

    .buy-button {
      width: 100%;
      height: 56px;
      margin-bottom: 12px;
      font-size: 1.1rem;
      font-weight: 600;
      border-radius: 12px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
      box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
      transition: all 0.3s ease;
    }

    .buy-button:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 30px rgba(102, 126, 234, 0.6);
    }

    mat-card-actions {
      padding: 24px !important;
      display: flex;
      flex-direction: column;
      gap: 12px;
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
      .movie-content {
        grid-template-columns: 1fr;
        gap: 24px;
      }

      .movie-poster-large {
        max-width: 300px;
      }

      .no-poster-large {
        max-width: 300px;
        height: 450px;
      }

      .movie-classification-badge {
        top: 12px;
        right: 12px;
        font-size: 0.9rem;
        padding: 6px 10px;
      }

      .back-button {
        position: sticky;
        top: 20px;
        z-index: 10;
      }
    }

    @media (max-width: 480px) {
      .movie-detail-container {
        padding: 16px;
      }

      .info-card {
        margin: 0 -8px;
      }

      .detail-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MovieDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly movieService = inject(MovieService);
  private readonly authService = inject(AuthService);
  private readonly imageService = inject(ImageService);

  protected readonly loading = signal(false);
  protected readonly movie = signal<Movie | null>(null);
  protected readonly isAuthenticated = this.authService.isAuthenticated;

  ngOnInit() {
    const movieId = this.route.snapshot.paramMap.get('id');
    if (movieId) {
      this.loadMovie(movieId);
    }
  }

  private loadMovie(id: string): void {
    console.log(`Loading movie with ID: ${id}`);
    this.loading.set(true);
    
    this.movieService.getMovieById(id).pipe(
      catchError(error => {
        console.error(`Error loading movie ${id}:`, error);
        return of(null);
      })
    ).subscribe(movie => {
      console.log(`Movie ${id} loaded:`, movie);
      this.movie.set(movie);
      this.loading.set(false);
    });
  }

  protected getClassificationLabel(classification: MovieClassification | undefined): string {
    if (!classification) return 'No especificada';
    
    const labels = {
      [MovieClassification.G]: 'G - Para todos los públicos',
      [MovieClassification.PG]: 'PG - Guía parental sugerida',
      [MovieClassification.PG13]: 'PG-13 - Guía parental estricta para menores de 13',
      [MovieClassification.R]: 'R - Restringido, menores de 17 requieren acompañante adulto',
      [MovieClassification.NC17]: 'NC-17 - Solo adultos de 17 años o más'
    };
    return labels[classification] || classification;
  }

  protected buyTicket(): void {
    const movie = this.movie();
    if (!movie) return;
    
    if (!this.isAuthenticated()) {
      this.router.navigate(['/login'], { 
        queryParams: { returnUrl: `/checkout/${movie.id}` } 
      });
      return;
    }
    
    this.router.navigate(['/checkout', movie.id]);
  }

  protected goBack(): void {
    this.location.back();
  }

  protected getPosterUrl(posterUrl: string | null | undefined): string {
    return this.imageService.getPosterUrl(posterUrl);
  }
}
