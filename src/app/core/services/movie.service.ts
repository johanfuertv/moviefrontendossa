import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, of, tap, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Movie, MovieRequest, MovieSearchParams, PaginatedMovies, MOVIE_GENRES } from '../models';

@Injectable({
  providedIn: 'root'
})
export class MovieService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/movies`;
  private readonly adminUrl = `${environment.apiBaseUrl}/admin/movies`;

  // Public endpoints
  getMovies(params?: MovieSearchParams): Observable<PaginatedMovies> {
    let httpParams = new HttpParams();
    
    if (params?.q) {
      httpParams = httpParams.set('q', params.q);
    }
    if (params?.genre) {
      httpParams = httpParams.set('genre', params.genre);
    }
    if (params?.status && params.status !== 'all') {
      httpParams = httpParams.set('active', params.status === 'available' ? 'true' : 'false');
    }
    if (params?.classification) {
      httpParams = httpParams.set('classification', params.classification);
    }
    if (params?.page !== undefined) {
      httpParams = httpParams.set('page', params.page.toString());
    }
    if (params?.size !== undefined) {
      httpParams = httpParams.set('size', params.size.toString());
    }

    console.log('Fetching movies from backend:', {
      url: this.baseUrl,
      params: httpParams.toString(),
      fullUrl: `${this.baseUrl}?${httpParams.toString()}`
    });

    // Tu backend devuelve { success: true, message: "...", data: { ... } }
    return this.http.get<any>(this.baseUrl, { params: httpParams }).pipe(
      tap(response => {
        console.log('Raw response from backend:', response);
      }),
      map(response => {
        // Extraer los datos de la respuesta del backend
        if (response.success && response.data) {
          console.log('Extracted movies data:', response.data);
          return response.data;
        } else {
          console.error('Unexpected response format:', response);
          throw new Error('Invalid response format from backend');
        }
      }),
      catchError(error => {
        console.error('Error fetching movies from backend:', error);
        console.error('Error details:', {
          status: error.status,
          message: error.message,
          url: this.baseUrl,
          params: httpParams.toString()
        });
        return of({ content: [], totalElements: 0, totalPages: 0, size: 0, number: 0, first: true, last: true });
      })
    );
  }

  getMovieById(id: string): Observable<Movie> {
    console.log(`Fetching movie ${id} from backend:`, `${this.baseUrl}/${id}`);
    
    return this.http.get<any>(`${this.baseUrl}/${id}`).pipe(
      tap(response => {
        console.log(`Raw response for movie ${id}:`, response);
      }),
      map(response => {
        // Extraer los datos de la respuesta del backend si es necesario
        if (response.success && response.data) {
          console.log(`Extracted movie data for ${id}:`, response.data);
          return response.data;
        } else if (response.id) {
          // Si la respuesta es directamente el objeto Movie
          console.log(`Direct movie response for ${id}:`, response);
          return response;
        } else {
          console.error(`Unexpected response format for movie ${id}:`, response);
          throw new Error('Invalid response format from backend');
        }
      }),
      catchError(error => {
        console.error(`Error fetching movie ${id} from backend:`, error);
        console.error(`Error details for movie ${id}:`, {
          status: error.status,
          message: error.message,
          url: `${this.baseUrl}/${id}`
        });
        throw error;
      })
    );
  }

  // Get only active movies for public catalog
  getActiveMovies(params?: Omit<MovieSearchParams, 'status'>): Observable<PaginatedMovies> {
    const searchParams: MovieSearchParams = { ...params, status: 'available' };
    return this.getMovies(searchParams);
  }

  // Admin endpoints
  createMovie(movie: MovieRequest): Observable<Movie> {
    return this.http.post<Movie>(this.adminUrl, movie);
  }

  updateMovie(id: string, movie: MovieRequest): Observable<Movie> {
    return this.http.put<Movie>(`${this.adminUrl}/${id}`, movie);
  }

  deleteMovie(id: string): Observable<void> {
    return this.http.delete<void>(`${this.adminUrl}/${id}`);
  }

  toggleMovieStatus(id: string, active: boolean): Observable<void> {
    const endpoint = active ? 'enable' : 'disable';
    return this.http.patch<void>(`${this.adminUrl}/${id}/${endpoint}`, {});
  }

  enableMovie(id: string): Observable<void> {
    return this.http.patch<void>(`${this.adminUrl}/${id}/enable`, {});
  }

  disableMovie(id: string): Observable<void> {
    return this.http.patch<void>(`${this.adminUrl}/${id}/disable`, {});
  }

  uploadPoster(id: string, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.adminUrl}/${id}/poster`, formData);
  }

  // Helper methods
  getGenres(): Observable<string[]> {
    return this.http.get<string[]>(`${this.baseUrl}/genres`).pipe(
      catchError(error => {
        console.error('Error fetching genres from backend:', error);
        return of(MOVIE_GENRES); // Fallback to local genres if backend fails
      })
    );
  }

  getAvailableGenres(): string[] {
    return MOVIE_GENRES;
  }

  // Search suggestions for autocomplete
  getSearchSuggestions(query: string): Observable<string[]> {
    return this.http.get<string[]>(`${this.baseUrl}/suggestions`, {
      params: { q: query }
    }).pipe(
      catchError(error => {
        console.error('Error fetching search suggestions from backend:', error);
        return of([]);
      })
    );
  }

  // Get movies by genre
  getMoviesByGenre(genre: string, limit = 6): Observable<Movie[]> {
    return this.http.get<Movie[]>(`${this.baseUrl}/genre/${genre}`, {
      params: { limit: limit.toString() }
    }).pipe(
      catchError(error => {
        console.error(`Error fetching movies by genre ${genre} from backend:`, error);
        return of([]);
      })
    );
  }

  // Get featured/trending movies
  getFeaturedMovies(limit = 6): Observable<Movie[]> {
    return this.http.get<Movie[]>(`${this.baseUrl}/featured`, {
      params: { limit: limit.toString() }
    }).pipe(
      catchError(error => {
        console.error('Error fetching featured movies from backend:', error);
        return of([]);
      })
    );
  }
}
