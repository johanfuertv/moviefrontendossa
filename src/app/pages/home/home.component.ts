import { Component, inject, signal, computed, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';

import { CommonModule } from '@angular/common';
import { debounceTime, distinctUntilChanged, startWith, switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { MovieService, AuthService, ImageService } from '../../core/services';
import { Movie, MovieSearchParams, PaginatedMovies, MovieClassification, MOVIE_CLASSIFICATIONS, MOVIE_GENRES } from '../../core/models';
import { SpinnerComponent } from '../../shared/components';

@Component({
  selector: 'app-home',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatPaginatorModule,
    MatChipsModule,
    SpinnerComponent
  ],
  template: `
    <div class="home-container">
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="hero-content">
          <h1 class="hero-title gradient-text">Descubre el Cine</h1>
          <p class="hero-subtitle">Las mejores películas te esperan. Reserva tu experiencia cinematográfica perfecta.</p>
          <div class="hero-stats">
            <div class="stat-item fade-in-up">
              <span class="stat-number">{{movies()?.totalElements || 0}}</span>
              <span class="stat-label">Películas</span>
            </div>
            <div class="stat-item fade-in-up">
              <span class="stat-number">4K</span>
              <span class="stat-label">Calidad</span>
            </div>
            <div class="stat-item fade-in-up">
              <span class="stat-number">∞</span>
              <span class="stat-label">Diversión</span>
            </div>
          </div>
        </div>
        <div class="hero-decoration">
          <div class="floating-element"></div>
          <div class="floating-element"></div>
          <div class="floating-element"></div>
        </div>
      </section>

      <!-- Search Section -->
      <section class="search-section glass-card">
        <h2 class="section-title">Encuentra tu Película Perfecta</h2>
        
        <div class="search-controls">
          <mat-form-field appearance="outline" class="search-field modern-field">
            <mat-label>Buscar películas...</mat-label>
            <input matInput [formControl]="searchControl" placeholder="Título, descripción...">
            <mat-icon matSuffix>search</mat-icon>
          </mat-form-field>
          
          <mat-form-field appearance="outline" class="genre-field modern-field">
            <mat-label>Género</mat-label>
            <mat-select [formControl]="genreControl">
              <mat-option value="">Todos los géneros</mat-option>
              @for (genre of availableGenres(); track genre) {
                <mat-option [value]="genre">{{genre}}</mat-option>
              }
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="classification-field modern-field">
            <mat-label>Clasificación</mat-label>
            <mat-select [formControl]="classificationControl">
              <mat-option value="">Todas las clasificaciones</mat-option>
              @for (classification of movieClassifications(); track classification.value) {
                <mat-option [value]="classification.value">{{classification.label}}</mat-option>
              }
            </mat-select>
          </mat-form-field>
        </div>

        <div class="filter-chips">
          <mat-chip-listbox 
            [formControl]="statusControl" 
            class="status-chips">
            <mat-chip-option value="available" selected>Disponibles</mat-chip-option>
            <mat-chip-option value="all">Todas</mat-chip-option>
          </mat-chip-listbox>
        </div>
      </section>

      @if (loading()) {
        <app-spinner 
          message="Cargando películas..." 
          [overlay]="false">
        </app-spinner>
      } @else if (movies()?.content && movies()!.content.length === 0) {
        <div class="no-movies">
          <mat-icon>movie_filter</mat-icon>
          <h2>No se encontraron películas</h2>
          <p>Intenta cambiar los filtros de búsqueda</p>
        </div>
      } @else {
        <div class="movies-grid">
          @for (movie of movies()?.content; track movie.id) {
            <mat-card class="movie-card" (click)="viewMovieDetail(movie.id)">
              <div class="movie-poster">
                <img [src]="getPosterUrl(movie.posterUrl)" [alt]="movie.title" />
                @if (movie.classification) {
                  <div class="movie-classification">
                    {{movie.classification}}
                  </div>
                }
              </div>
              
              <mat-card-content>
                <h3>{{movie.title}}</h3>
                <p class="movie-genre">{{movie.genre}}</p>
                <p class="movie-duration">{{movie.durationMin}} min</p>
                @if (movie.synopsis) {
                  <p class="movie-synopsis">{{movie.synopsis | slice:0:100}}{{movie.synopsis.length > 100 ? '...' : ''}}</p>
                }
                <div class="movie-price">
                  <span class="price">\${{movie.price}}</span>
                </div>
              </mat-card-content>
              
              <mat-card-actions>
                <button mat-raised-button color="primary" (click)="buyTicket(movie, $event)">
                  Comprar Entrada
                </button>
                <button mat-button (click)="viewMovieDetail(movie.id, $event)">
                  Ver Detalles
                </button>
              </mat-card-actions>
            </mat-card>
          }
        </div>

        @if (movies() && movies()!.totalPages > 1) {
          <mat-paginator
            [length]="movies()!.totalElements"
            [pageSize]="pageSize()"
            [pageIndex]="currentPage()"
            [pageSizeOptions]="[6, 12, 24]"
            (page)="onPageChange($event)"
            showFirstLastButtons>
          </mat-paginator>
        }
      }
    </div>
  `,
  styles: [`
    .home-container {
      padding: 0;
      margin: 0;
      min-height: 100vh;
    }

    // Hero Section
    .hero-section {
      position: relative;
      background: var(--dark-gradient);
      color: white;
      padding: 80px 0 120px;
      overflow: hidden;
      text-align: center;
    }

    .hero-content {
      position: relative;
      z-index: 2;
      max-width: 800px;
      margin: 0 auto;
      padding: 0 20px;
    }

    .hero-title {
      font-family: var(--heading-font);
      font-size: clamp(3rem, 8vw, 5rem);
      font-weight: 700;
      margin: 0 0 24px;
      line-height: 1.1;
    }

    .hero-subtitle {
      font-size: 1.3rem;
      opacity: 0.9;
      margin: 0 0 48px;
      font-weight: 300;
      line-height: 1.6;
    }

    .hero-stats {
      display: flex;
      justify-content: center;
      gap: 48px;
      margin-top: 48px;
    }

    .stat-item {
      text-align: center;
      animation-delay: calc(var(--i) * 0.2s);
    }

    .stat-number {
      display: block;
      font-size: 2.5rem;
      font-weight: 700;
      color: var(--cinema-gold);
      margin-bottom: 8px;
    }

    .stat-label {
      font-size: 0.9rem;
      text-transform: uppercase;
      letter-spacing: 1px;
      opacity: 0.8;
    }

    .hero-decoration {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      pointer-events: none;
    }

    .floating-element {
      position: absolute;
      width: 60px;
      height: 60px;
      background: rgba(212, 175, 55, 0.1);
      border-radius: 50%;
      animation: float 6s ease-in-out infinite;
    }

    .floating-element:nth-child(1) {
      top: 20%;
      left: 10%;
      animation-delay: 0s;
    }

    .floating-element:nth-child(2) {
      top: 60%;
      right: 15%;
      animation-delay: 2s;
    }

    .floating-element:nth-child(3) {
      bottom: 20%;
      left: 20%;
      animation-delay: 4s;
    }

    @keyframes float {
      0%, 100% {
        transform: translateY(0px) rotate(0deg);
      }
      50% {
        transform: translateY(-20px) rotate(180deg);
      }
    }

    // Search Section
    .search-section {
      margin: -60px 20px 40px;
      padding: 40px;
      position: relative;
      z-index: 3;
    }

    .section-title {
      font-family: var(--heading-font);
      font-size: 2rem;
      text-align: center;
      margin: 0 0 32px;
      color: #2d3748;
    }

    .search-controls {
      display: flex;
      gap: 20px;
      max-width: 1200px;
      margin: 0 auto 24px;
      flex-wrap: wrap;
    }

    .modern-field {
      backdrop-filter: blur(10px);
      background: rgba(255, 255, 255, 0.8);
      border-radius: 12px;
    }

    .search-field {
      flex: 2;
      min-width: 250px;
    }

    .genre-field,
    .classification-field {
      flex: 1;
      min-width: 180px;
    }

    .filter-chips {
      display: flex;
      justify-content: center;
      margin-top: 16px;
    }

    .status-chips {
      gap: 8px;
    }

    // Movies Grid
    .movies-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 32px;
      padding: 40px 20px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .movie-card {
      cursor: pointer;
      border-radius: 20px;
      overflow: hidden;
      background: white;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
      transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
      position: relative;
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    .movie-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: var(--primary-gradient);
      opacity: 0;
      transition: opacity 0.3s ease;
      z-index: 1;
      border-radius: 20px;
    }

    .movie-card:hover {
      transform: translateY(-10px) scale(1.02);
      box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
    }

    .movie-card:hover::before {
      opacity: 0.05;
    }

    .movie-poster {
      height: 450px;
      overflow: hidden;
      position: relative;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .movie-poster img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.4s ease;
    }

    .movie-card:hover .movie-poster img {
      transform: scale(1.05);
    }

    .movie-classification {
      position: absolute;
      top: 12px;
      right: 12px;
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 0.8rem;
      font-weight: 600;
      z-index: 2;
    }

    .no-poster {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: rgba(255, 255, 255, 0.7);
    }

    .no-poster mat-icon {
      font-size: 80px;
      width: 80px;
      height: 80px;
    }

    mat-card-content {
      flex: 1;
      padding: 24px !important;
      position: relative;
      z-index: 2;
    }

    mat-card-content h3 {
      margin: 0 0 12px 0;
      font-weight: 600;
      font-size: 1.4em;
      color: #2d3748;
      font-family: var(--heading-font);
    }

    .movie-genre {
      display: inline-block;
      background: var(--primary-gradient);
      color: white;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 0.8em;
      font-weight: 500;
      margin: 8px 0;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .movie-duration {
      color: #718096;
      font-size: 0.9em;
      margin: 8px 0;
      font-weight: 500;
    }

    .movie-duration::before {
      content: '🕐 ';
      margin-right: 4px;
    }

    .movie-synopsis {
      margin: 12px 0;
      line-height: 1.6;
      color: #4a5568;
    }

    .movie-price {
      display: flex;
      justify-content: flex-end;
      margin-top: 16px;
    }

    .price {
      font-size: 1.5em;
      font-weight: 700;
      background: var(--secondary-gradient);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    mat-card-actions {
      padding: 24px !important;
      display: flex;
      gap: 12px;
      position: relative;
      z-index: 2;
    }

    mat-card-actions button {
      flex: 1;
      border-radius: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      transition: all 0.3s ease;
    }

    mat-card-actions button[color="primary"] {
      background: var(--primary-gradient) !important;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
    }

    mat-card-actions button[color="primary"]:hover {
      box-shadow: 0 8px 25px rgba(102, 126, 234, 0.6);
      transform: translateY(-2px);
    }

    .no-movies {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 400px;
      text-align: center;
      padding: 40px;
      background: white;
      border-radius: 20px;
      margin: 20px;
      box-shadow: var(--modern-shadow);
    }

    .no-movies mat-icon {
      font-size: 80px;
      width: 80px;
      height: 80px;
      color: #cbd5e0;
      margin-bottom: 24px;
    }

    .no-movies h2 {
      color: #2d3748;
      margin: 0 0 12px 0;
      font-family: var(--heading-font);
      font-size: 1.8rem;
    }

    .no-movies p {
      color: #718096;
      margin: 0;
      font-size: 1.1rem;
    }

    // Responsive Design
    @media (max-width: 1024px) {
      .hero-stats {
        gap: 32px;
      }
      
      .movies-grid {
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 24px;
      }
    }

    @media (max-width: 768px) {
      .hero-section {
        padding: 60px 0 100px;
      }

      .hero-stats {
        flex-direction: column;
        gap: 24px;
      }

      .search-controls {
        flex-direction: column;
        gap: 16px;
      }

      .search-section {
        margin: -40px 16px 24px;
        padding: 24px;
      }

      .movies-grid {
        grid-template-columns: 1fr;
        padding: 20px 16px;
        gap: 20px;
      }

      mat-card-actions {
        flex-direction: column;
        gap: 8px;
      }

      mat-card-actions button {
        width: 100%;
      }
    }

    @media (max-width: 480px) {
      .hero-title {
        font-size: 2.5rem;
      }

      .hero-subtitle {
        font-size: 1.1rem;
      }

      .stat-number {
        font-size: 2rem;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomeComponent implements OnInit {
  private readonly movieService = inject(MovieService);
  private readonly authService = inject(AuthService);
  private readonly imageService = inject(ImageService);
  private readonly router = inject(Router);

  protected readonly searchControl = new FormControl('');
  protected readonly genreControl = new FormControl('');
  protected readonly classificationControl = new FormControl<MovieClassification | ''>('');
  protected readonly statusControl = new FormControl('available');
  
  protected readonly loading = signal(false);
  protected readonly movies = signal<PaginatedMovies | null>(null);
  protected readonly currentPage = signal(0);
  protected readonly pageSize = signal(6);
  protected readonly availableGenres = signal<string[]>([]);
  protected readonly movieClassifications = signal(MOVIE_CLASSIFICATIONS);

  protected readonly isAuthenticated = this.authService.isAuthenticated;

  ngOnInit() {
    this.loadAvailableGenres();
    this.setupSearchSubscriptions();
    this.loadMovies();
  }

  protected getPosterUrl(posterUrl: string | null | undefined): string {
    return this.imageService.getPosterUrl(posterUrl);
  }

  private setupSearchSubscriptions(): void {
    // Search by text
    this.searchControl.valueChanges.pipe(
      startWith(''),
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(() => {
      this.currentPage.set(0);
      this.loadMovies();
    });

    // Filter by genre
    this.genreControl.valueChanges.pipe(
      startWith('')
    ).subscribe(() => {
      this.currentPage.set(0);
      this.loadMovies();
    });

    // Filter by classification
    this.classificationControl.valueChanges.pipe(
      startWith('')
    ).subscribe(() => {
      this.currentPage.set(0);
      this.loadMovies();
    });

    // Filter by status
    this.statusControl.valueChanges.pipe(
      startWith('available')
    ).subscribe(() => {
      this.currentPage.set(0);
      this.loadMovies();
    });
  }

  private loadMovies(): void {
    this.loading.set(true);
    
    const params: MovieSearchParams = {
      page: this.currentPage(),
      size: this.pageSize(),
      q: this.searchControl.value || undefined,
      genre: this.genreControl.value || undefined,
      classification: this.classificationControl.value || undefined,
      status: this.statusControl.value as 'available' | 'disabled' | 'all'
    };

    console.log('Loading movies with params:', params);

    this.movieService.getMovies(params).pipe(
      catchError(error => {
        console.error('Error loading movies:', error);
        return of({ content: [], totalElements: 0, totalPages: 0, size: 0, number: 0, first: true, last: true });
      })
    ).subscribe(movies => {
      console.log('Movies loaded successfully:', movies);
      this.movies.set(movies);
      this.loading.set(false);
    });
  }

  private loadAvailableGenres(): void {
    this.availableGenres.set(MOVIE_GENRES);
  }



  protected onPageChange(event: PageEvent): void {
    this.currentPage.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.loadMovies();
  }

  protected viewMovieDetail(movieId: string, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.router.navigate(['/movie', movieId]);
  }

  protected buyTicket(movie: Movie, event: Event): void {
    event.stopPropagation();
    
    if (!this.isAuthenticated()) {
      this.router.navigate(['/login'], { 
        queryParams: { returnUrl: `/checkout/${movie.id}` } 
      });
      return;
    }
    
    this.router.navigate(['/checkout', movie.id]);
  }
}
