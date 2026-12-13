import { Injectable, inject, computed, signal } from '@angular/core';
import { FavoritesService, FavoriteMovie } from './favorites';
import { Movie } from './movie';

@Injectable({
  providedIn: 'root'
})
export class RecommendationsService {
  private favoritesService = inject(FavoritesService);

  private allMoviesState = signal<Movie[]>([]);

  recommendations = computed(() => {
    const favorites = this.favoritesService.favorites();
    const allMovies = this.allMoviesState();

    if (favorites.length === 0 || allMovies.length === 0) return [];

    const userPreferences = this.extractGenres(favorites);
    const currentYear = new Date().getFullYear();

    const favoriteIds = new Set(favorites.map(movie => movie.id));
    const uniqueMovies = allMovies.filter(movie => !favoriteIds.has(movie.id));

    const scoredMovies = uniqueMovies.map(movie => {
      let score = 0;

      if (movie.genre && movie.genre !== 'N/A') {
        movie.genre.split(/,\s*/).forEach(genre => {
          score += (userPreferences[genre] || 0);
        });
      }

      const year = parseInt(movie.year);
      if (!isNaN(year) && year >= currentYear - 10) {
        score += 1;
      }

      return { ...movie, score };
    });

    return scoredMovies.sort((a, b) => b.score - a.score).slice(0, 10);
  });

  addMoviesToCatalog(movies: Movie[]): void {
    this.allMoviesState.update(current => {
      const byId = new Map(current.map(movie => [movie.id, movie]));
      for (const movie of movies) byId.set(movie.id, movie);
      return Array.from(byId.values());
    });
  }

  private extractGenres(favorites: FavoriteMovie[]): Record<string, number> {
    const genreCount: Record<string, number> = Object.create(null);

    favorites.forEach(movie => {
      if (movie.genre && movie.genre !== 'N/A') {
        movie.genre.split(/,\s*/).forEach(genre => {
          genreCount[genre] = (genreCount[genre] || 0) + 1;
        });
      }
    });

    return genreCount;
  }
}
