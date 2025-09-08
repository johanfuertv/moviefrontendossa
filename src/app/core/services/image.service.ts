import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ImageService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}`;

  // Default poster image when no poster is available
  private readonly defaultPosterUrl = 'https://movie-theater-images.s3.us-east-1.amazonaws.com/default-poster.png';

  /**
   * Get the full URL for a movie poster
   * @param posterUrl The poster URL from the backend
   * @returns The complete URL for the poster image
   */
  getPosterUrl(posterUrl: string | null | undefined): string {
    if (!posterUrl) {
      return this.defaultPosterUrl;
    }

    // If it's already a full URL (S3, CDN, etc.), return as is
    if (posterUrl.startsWith('http://') || posterUrl.startsWith('https://')) {
      return posterUrl;
    }

    // If it's a relative path, construct the full URL
    if (posterUrl.startsWith('/')) {
      return `${environment.apiBaseUrl}${posterUrl}`;
    }

    // If it's just a filename, construct the full URL
    return `${environment.apiBaseUrl}/images/posters/${posterUrl}`;
  }

  /**
   * Upload a poster image to the backend
   * @param movieId The ID of the movie
   * @param file The image file to upload
   * @returns Observable with the upload response
   */
  uploadPoster(movieId: string, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    
    return this.http.post(`${this.baseUrl}/admin/movies/${movieId}/poster`, formData);
  }

  /**
   * Delete a poster image
   * @param movieId The ID of the movie
   * @returns Observable with the delete response
   */
  deletePoster(movieId: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/admin/movies/${movieId}/poster`);
  }

  /**
   * Get the default poster URL
   * @returns The default poster URL
   */
  getDefaultPosterUrl(): string {
    return this.defaultPosterUrl;
  }

  /**
   * Check if an image URL is valid
   * @param url The image URL to check
   * @returns Observable that emits true if the image is valid, false otherwise
   */
  isImageValid(url: string): Observable<boolean> {
    if (!url || url === this.defaultPosterUrl) {
      return of(false);
    }

    return new Observable(observer => {
      const img = new Image();
      img.onload = () => observer.next(true);
      img.onerror = () => observer.next(false);
      img.src = url;
    });
  }

  /**
   * Get optimized image URL for different sizes
   * @param originalUrl The original image URL
   * @param size The desired size (thumbnail, medium, large)
   * @returns The optimized image URL
   */
  getOptimizedImageUrl(originalUrl: string, size: 'thumbnail' | 'medium' | 'large' = 'medium'): string {
    if (!originalUrl || originalUrl === this.defaultPosterUrl) {
      return this.defaultPosterUrl;
    }

    // For S3 URLs, you can append size parameters
    if (originalUrl.includes('amazonaws.com') || originalUrl.includes('s3.')) {
      const baseUrl = originalUrl.split('?')[0];
      const extension = baseUrl.split('.').pop();
      const nameWithoutExt = baseUrl.substring(0, baseUrl.lastIndexOf('.'));
      
      const sizeSuffix = {
        thumbnail: '-thumb',
        medium: '-med',
        large: '-large'
      }[size];

      return `${nameWithoutExt}${sizeSuffix}.${extension}`;
    }

    // For local URLs, you can append size parameters
    if (originalUrl.includes('/images/')) {
      const baseUrl = originalUrl.split('?')[0];
      const extension = baseUrl.split('.').pop();
      const nameWithoutExt = baseUrl.substring(0, baseUrl.lastIndexOf('.'));
      
      const sizeSuffix = {
        thumbnail: '-thumb',
        medium: '-med',
        large: '-large'
      }[size];

      return `${nameWithoutExt}${sizeSuffix}.${extension}`;
    }

    return originalUrl;
  }
}
