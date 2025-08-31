export interface Movie {
  id: string; // El backend devuelve UUIDs como strings
  title: string;
  description: string;
  synopsis?: string; // Opcional ya que el backend no lo devuelve
  genre: string;
  durationMin: number;
  price: number;
  posterUrl?: string;
  classification?: MovieClassification; // Opcional ya que el backend no lo devuelve
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MovieRequest {
  title: string;
  description: string;
  synopsis: string;
  genre: string;
  durationMin: number;
  price: number;
  classification: MovieClassification;
}

export interface MovieSearchParams {
  q?: string;
  genre?: string;
  status?: 'available' | 'disabled' | 'all';
  classification?: MovieClassification;
  page?: number;
  size?: number;
}

export interface PaginatedMovies {
  content: Movie[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export enum MovieClassification {
  G = 'G',
  PG = 'PG',
  PG13 = 'PG-13',
  R = 'R',
  NC17 = 'NC-17'
}

export const MOVIE_CLASSIFICATIONS = [
  { value: MovieClassification.G, label: 'G - Para todos los públicos' },
  { value: MovieClassification.PG, label: 'PG - Guía parental sugerida' },
  { value: MovieClassification.PG13, label: 'PG-13 - Guía parental estricta para menores de 13' },
  { value: MovieClassification.R, label: 'R - Restringido, menores de 17 requieren acompañante adulto' },
  { value: MovieClassification.NC17, label: 'NC-17 - Solo adultos de 17 años o más' }
];

export const MOVIE_GENRES = [
  'Acción', 'Aventura', 'Animación', 'Biografía', 'Comedia', 'Crimen', 
  'Documental', 'Drama', 'Familiar', 'Fantasía', 'Historia', 'Horror', 
  'Música', 'Misterio', 'Romance', 'Sci-Fi', 'Suspenso', 'Thriller', 
  'Guerra', 'Western'
];
