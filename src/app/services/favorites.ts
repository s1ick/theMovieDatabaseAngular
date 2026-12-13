import { Injectable, signal } from '@angular/core';
import type { Movie } from './movie';

export interface FavoriteMovie extends Movie {
  addedAt: string;
}

export abstract class FavoritesService {
  readonly favorites = signal<FavoriteMovie[]>([]);
  readonly loading = signal(true);

  isFavorite(id: string): boolean {
    return this.favorites().some((movie) => movie.id === id);
  }

  abstract addFavorite(movie: Movie): Promise<void>;
  abstract removeFavorite(id: string): Promise<void>;
}

@Injectable()
export class LocalFavorites extends FavoritesService {
  constructor() {
    super();
    this.loading.set(false);
  }

  async addFavorite(movie: Movie): Promise<void> {
    if (!this.isFavorite(movie.id)) {
      this.favorites.update((items) => [...items, { ...movie, addedAt: new Date().toISOString() }]);
    }
  }

  async removeFavorite(id: string): Promise<void> {
    this.favorites.update((items) => items.filter((movie) => movie.id !== id));
  }
}
