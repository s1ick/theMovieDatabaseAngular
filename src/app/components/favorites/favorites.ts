import { poster, missingPoster } from '../../poster';
import { downloadCSV } from '../../csv';
import { Component, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FavoritesService } from '../../services/favorites';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './favorites.html',
})
export class FavoritesComponent {
  private favoritesService = inject(FavoritesService);

  movieSelected = output<string>();

  favorites = this.favoritesService.favorites;
  loading = this.favoritesService.loading;

  onSelectMovie(movieId: string) {
    this.movieSelected.emit(movieId);
  }

  async onRemoveFavorite(movieId: string, event: Event) {
    event.stopPropagation();
    try {
      await this.favoritesService.removeFavorite(movieId);
    } catch (error) {
      console.error('Error removing favorite:', error);
    }
  }

  onExportFavorites(): void {
    downloadCSV(this.favorites());
  }
  readonly poster = poster;
  readonly onImageError = missingPoster;
}
