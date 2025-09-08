import { Component, inject, signal, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { CommonModule } from '@angular/common';
import { MovieService, ImageService } from '../../../core/services';
import { Movie, MovieRequest, PaginatedMovies, MovieClassification, MOVIE_CLASSIFICATIONS, MOVIE_GENRES } from '../../../core/models';
import { SpinnerComponent, ConfirmationModalComponent } from '../../../shared/components';

@Component({
  selector: 'app-movie-form-dialog',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    SpinnerComponent
  ],
  template: `
    <h2 mat-dialog-title>{{editMode() ? 'Editar' : 'Nueva'}} Película</h2>
    <mat-dialog-content>
      <form [formGroup]="movieForm">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Título</mat-label>
          <input matInput formControlName="title" required>
          @if (movieForm.get('title')?.hasError('required') && movieForm.get('title')?.touched) {
            <mat-error>Título es requerido</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Sinopsis</mat-label>
          <textarea matInput formControlName="synopsis" rows="3" required></textarea>
          @if (movieForm.get('synopsis')?.hasError('required') && movieForm.get('synopsis')?.touched) {
            <mat-error>Sinopsis es requerida</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Descripción</mat-label>
          <textarea matInput formControlName="description" rows="4" required></textarea>
          @if (movieForm.get('description')?.hasError('required') && movieForm.get('description')?.touched) {
            <mat-error>Descripción es requerida</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Género</mat-label>
          <mat-select formControlName="genre" required>
            @for (genre of genres; track genre) {
              <mat-option [value]="genre">{{genre}}</mat-option>
            }
          </mat-select>
          @if (movieForm.get('genre')?.hasError('required') && movieForm.get('genre')?.touched) {
            <mat-error>Género es requerido</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Clasificación</mat-label>
          <mat-select formControlName="classification" required>
            @for (classification of movieClassifications; track classification.value) {
              <mat-option [value]="classification.value">{{classification.label}}</mat-option>
            }
          </mat-select>
          @if (movieForm.get('classification')?.hasError('required') && movieForm.get('classification')?.touched) {
            <mat-error>Clasificación es requerida</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Duración (minutos)</mat-label>
          <input matInput type="number" formControlName="durationMin" min="1" required>
          @if (movieForm.get('durationMin')?.hasError('required') && movieForm.get('durationMin')?.touched) {
            <mat-error>Duración es requerida</mat-error>
          }
          @if (movieForm.get('durationMin')?.hasError('min') && movieForm.get('durationMin')?.touched) {
            <mat-error>Duración debe ser mayor a 0</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Precio</mat-label>
          <input matInput type="number" formControlName="price" min="0" step="0.01" required>
          @if (movieForm.get('price')?.hasError('required') && movieForm.get('price')?.touched) {
            <mat-error>Precio es requerido</mat-error>
          }
          @if (movieForm.get('price')?.hasError('min') && movieForm.get('price')?.touched) {
            <mat-error>Precio debe ser mayor o igual a 0</mat-error>
          }
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button 
        mat-raised-button 
        color="primary" 
        [disabled]="movieForm.invalid || saving()"
        (click)="save()"
      >
        @if (saving()) {
          <app-spinner [size]="20" [overlay]="false"></app-spinner>
          Guardando...
        } @else {
          {{editMode() ? 'Actualizar' : 'Crear'}}
        }
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }
    
    mat-dialog-content {
      min-width: 500px;
      max-height: 70vh;
      overflow-y: auto;
    }

    mat-dialog-actions {
      padding: 16px 0;
      gap: 12px;
    }

    @media (max-width: 600px) {
      mat-dialog-content {
        min-width: 300px;
      }
    }
  `]
})
export class MovieFormDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly movieService = inject(MovieService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly saving = signal(false);
  protected readonly editMode = signal(false);
  protected readonly movieForm: FormGroup;

  protected readonly genres = MOVIE_GENRES;
  protected readonly movieClassifications = MOVIE_CLASSIFICATIONS;

  private movieId?: string;

  constructor() {
    this.movieForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(1)]],
      synopsis: ['', [Validators.required, Validators.minLength(10)]],
      description: ['', [Validators.required, Validators.minLength(20)]],
      genre: ['', Validators.required],
      classification: [MovieClassification.PG13, Validators.required],
      durationMin: [120, [Validators.required, Validators.min(1)]],
      price: [12.00, [Validators.required, Validators.min(0)]]
    });
  }

  setMovie(movie: Movie): void {
    this.editMode.set(true);
    this.movieId = movie.id;
    this.movieForm.patchValue({
      title: movie.title,
      synopsis: movie.synopsis,
      description: movie.description,
      genre: movie.genre,
      classification: movie.classification,
      durationMin: movie.durationMin,
      price: movie.price
    });
  }

  protected save(): void {
    if (this.movieForm.valid) {
      this.saving.set(true);
      const movieData: MovieRequest = this.movieForm.value;

      const request = this.editMode() && this.movieId
        ? this.movieService.updateMovie(this.movieId, movieData)
        : this.movieService.createMovie(movieData);

      request.subscribe({
        next: () => {
          this.saving.set(false);
          this.snackBar.open(
            `Película ${this.editMode() ? 'actualizada' : 'creada'} exitosamente`,
            'Cerrar',
            { duration: 3000, panelClass: ['success-snackbar'] }
          );
          // Close dialog and return movie data
        },
        error: (error) => {
          this.saving.set(false);
          this.snackBar.open(
            error.error?.message || 'Error al guardar la película',
            'Cerrar',
            { duration: 5000, panelClass: ['error-snackbar'] }
          );
        }
      });
    }
  }
}

@Component({
  selector: 'app-movie-management',
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule,
    MatPaginatorModule,
    MatChipsModule,
    MatMenuModule,
    SpinnerComponent
  ],
  template: `
    <div class="movie-management">
      <div class="header">
        <h1>Gestión de Películas</h1>
        <button mat-raised-button color="primary" (click)="openCreateDialog()">
          <mat-icon>add</mat-icon>
          Nueva Película
        </button>
      </div>

      @if (loading()) {
        <app-spinner 
          message="Cargando películas..." 
          [overlay]="false">
        </app-spinner>
      } @else {
        <mat-card>
          <mat-card-content>
            <div class="table-container">
              <table mat-table [dataSource]="movies()?.content || []" class="movies-table">
                <ng-container matColumnDef="poster">
                  <th mat-header-cell *matHeaderCellDef>Póster</th>
                  <td mat-cell *matCellDef="let movie">
                    <div class="poster-thumbnail">
                      <img [src]="getPosterUrl(movie.posterUrl)" [alt]="movie.title" />
                    </div>
                  </td>
                </ng-container>

                <ng-container matColumnDef="title">
                  <th mat-header-cell *matHeaderCellDef>Título</th>
                  <td mat-cell *matCellDef="let movie">{{movie.title}}</td>
                </ng-container>

                <ng-container matColumnDef="genre">
                  <th mat-header-cell *matHeaderCellDef>Género</th>
                  <td mat-cell *matCellDef="let movie">
                    <mat-chip>{{movie.genre}}</mat-chip>
                  </td>
                </ng-container>

                <ng-container matColumnDef="classification">
                  <th mat-header-cell *matHeaderCellDef>Clasificación</th>
                  <td mat-cell *matCellDef="let movie">
                    <span class="classification-badge">{{movie.classification}}</span>
                  </td>
                </ng-container>

                <ng-container matColumnDef="duration">
                  <th mat-header-cell *matHeaderCellDef>Duración</th>
                  <td mat-cell *matCellDef="let movie">{{movie.durationMin}} min</td>
                </ng-container>

                <ng-container matColumnDef="price">
                  <th mat-header-cell *matHeaderCellDef>Precio</th>
                  <td mat-cell *matCellDef="let movie">\${{movie.price}}</td>
                </ng-container>

                <ng-container matColumnDef="status">
                  <th mat-header-cell *matHeaderCellDef>Estado</th>
                  <td mat-cell *matCellDef="let movie">
                    <mat-chip [class]="movie.active ? 'active-chip' : 'inactive-chip'">
                      {{movie.active ? 'Activa' : 'Inactiva'}}
                    </mat-chip>
                  </td>
                </ng-container>

                <ng-container matColumnDef="actions">
                  <th mat-header-cell *matHeaderCellDef>Acciones</th>
                  <td mat-cell *matCellDef="let movie">
                    <button mat-icon-button [matMenuTriggerFor]="actionMenu">
                      <mat-icon>more_vert</mat-icon>
                    </button>
                    <mat-menu #actionMenu="matMenu">
                      <button mat-menu-item (click)="editMovie(movie)">
                        <mat-icon>edit</mat-icon>
                        <span>Editar</span>
                      </button>
                      <button mat-menu-item (click)="uploadPoster(movie)">
                        <mat-icon>photo_camera</mat-icon>
                        <span>Subir Póster</span>
                      </button>
                      @if (movie.active) {
                        <button mat-menu-item (click)="toggleMovieStatus(movie)" class="warning-item">
                          <mat-icon>block</mat-icon>
                          <span>Deshabilitar</span>
                        </button>
                      } @else {
                        <button mat-menu-item (click)="toggleMovieStatus(movie)" class="success-item">
                          <mat-icon>check_circle</mat-icon>
                          <span>Habilitar</span>
                        </button>
                      }
                      <button mat-menu-item (click)="deleteMovie(movie)" class="danger-item">
                        <mat-icon>delete</mat-icon>
                        <span>Eliminar</span>
                      </button>
                    </mat-menu>
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
              </table>
            </div>
          </mat-card-content>
        </mat-card>

        @if (movies() && movies()!.totalPages > 1) {
          <mat-paginator
            [length]="movies()!.totalElements"
            [pageSize]="pageSize()"
            [pageIndex]="currentPage()"
            [pageSizeOptions]="[10, 25, 50]"
            (page)="onPageChange($event)"
            showFirstLastButtons>
          </mat-paginator>
        }
      }

      <!-- Hidden file input for poster upload -->
      <input
        #fileInput
        type="file"
        accept="image/*"
        style="display: none"
        (change)="handleFileSelect($event)"
      />
    </div>
  `,
  styles: [`
    .movie-management {
      max-width: 1400px;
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
      font-family: var(--heading-font);
      font-size: 2rem;
    }

    .table-container {
      overflow-x: auto;
    }

    .movies-table {
      width: 100%;
      min-width: 1000px;
    }

    .poster-thumbnail {
      width: 60px;
      height: 90px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 8px;
      overflow: hidden;
    }

    .poster-thumbnail img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .poster-thumbnail mat-icon {
      color: rgba(255, 255, 255, 0.7);
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .classification-badge {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .active-chip {
      background-color: #4caf50 !important;
      color: white !important;
    }

    .inactive-chip {
      background-color: #f44336 !important;
      color: white !important;
    }

    .warning-item {
      color: #ff9800;
    }

    .success-item {
      color: #4caf50;
    }

    .danger-item {
      color: #f44336;
    }

    @media (max-width: 768px) {
      .header {
        flex-direction: column;
        gap: 16px;
        align-items: stretch;
      }

      .header button {
        width: 100%;
      }

      .movie-management {
        padding: 16px;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MovieManagementComponent implements OnInit {
  private readonly movieService = inject(MovieService);
  private readonly imageService = inject(ImageService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly loading = signal(false);
  protected readonly movies = signal<PaginatedMovies | null>(null);
  protected readonly currentPage = signal(0);
  protected readonly pageSize = signal(10);

  protected readonly displayedColumns = [
    'poster', 'title', 'genre', 'classification', 'duration', 'price', 'status', 'actions'
  ];

  private currentFileMovie?: Movie;

  ngOnInit() {
    this.loadMovies();
  }

  private loadMovies(): void {
    this.loading.set(true);
    
    this.movieService.getMovies({
      page: this.currentPage(),
      size: this.pageSize()
    }).subscribe({
      next: (movies) => {
        this.movies.set(movies);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Error loading movies:', error);
        this.loading.set(false);
        this.snackBar.open('Error al cargar películas', 'Cerrar', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  protected onPageChange(event: PageEvent): void {
    this.currentPage.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.loadMovies();
  }

  protected openCreateDialog(): void {
    const dialogRef = this.dialog.open(MovieFormDialogComponent, {
      width: '600px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadMovies();
      }
    });
  }

  protected editMovie(movie: Movie): void {
    const dialogRef = this.dialog.open(MovieFormDialogComponent, {
      width: '600px',
      disableClose: true
    });

    dialogRef.componentInstance.setMovie(movie);

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadMovies();
      }
    });
  }

  protected uploadPoster(movie: Movie): void {
    this.currentFileMovie = movie;
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    fileInput?.click();
  }

  protected handleFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    
    if (file && this.currentFileMovie) {
      this.movieService.uploadPoster(this.currentFileMovie.id, file).subscribe({
        next: () => {
          this.snackBar.open('Póster subido exitosamente', 'Cerrar', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.loadMovies();
        },
        error: (error) => {
          this.snackBar.open(
            error.error?.message || 'Error al subir el póster',
            'Cerrar',
            { duration: 5000, panelClass: ['error-snackbar'] }
          );
        }
      });
    }
    
    // Reset file input
    input.value = '';
    this.currentFileMovie = undefined;
  }

  protected toggleMovieStatus(movie: Movie): void {
    const action = movie.active ? 'deshabilitar' : 'habilitar';
    const dialogRef = this.dialog.open(ConfirmationModalComponent, {
      width: '400px',
      data: {
        title: `Confirmar ${action}`,
        message: `¿Estás seguro de que deseas ${action} "${movie.title}"?`,
        confirmText: action === 'deshabilitar' ? 'Deshabilitar' : 'Habilitar',
        type: action === 'deshabilitar' ? 'warning' : 'info'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.movieService.toggleMovieStatus(movie.id, !movie.active).subscribe({
          next: () => {
            this.snackBar.open(
              `Película ${action === 'deshabilitar' ? 'deshabilitada' : 'habilitada'} exitosamente`,
              'Cerrar',
              { duration: 3000, panelClass: ['success-snackbar'] }
            );
            this.loadMovies();
          },
          error: (error) => {
            this.snackBar.open(
              error.error?.message || `Error al ${action} la película`,
              'Cerrar',
              { duration: 5000, panelClass: ['error-snackbar'] }
            );
          }
        });
      }
    });
  }

  protected deleteMovie(movie: Movie): void {
    const dialogRef = this.dialog.open(ConfirmationModalComponent, {
      width: '400px',
      data: {
        title: 'Confirmar Eliminación',
        message: `¿Estás seguro de que deseas eliminar "${movie.title}"? Esta acción no se puede deshacer.`,
        confirmText: 'Eliminar',
        type: 'danger'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.movieService.deleteMovie(movie.id).subscribe({
          next: () => {
            this.snackBar.open('Película eliminada exitosamente', 'Cerrar', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.loadMovies();
          },
          error: (error) => {
            this.snackBar.open(
              error.error?.message || 'Error al eliminar la película',
              'Cerrar',
              { duration: 5000, panelClass: ['error-snackbar'] }
            );
          }
        });
      }
    });
  }

  protected getPosterUrl(posterUrl: string | null | undefined): string {
    return this.imageService.getPosterUrl(posterUrl);
  }
}
