import { poster, missingPoster } from '../../poster';
import { Component, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RecommendationsService } from '../../services/recommendations';
import { FavoritesService } from '../../services/favorites';

import { Movie } from '../../services/movie';

@Component({
  selector: 'app-recommendations',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './recommendations.html',
})
export class RecommendationsComponent {
  private recommendationsService = inject(RecommendationsService);
  private favoritesService = inject(FavoritesService);

  movieSelected = output<string>();

  recommendations = this.recommendationsService.recommendations;

  onSelectMovie(movieId: string) {
    this.movieSelected.emit(movieId);
  }

  async onAddFavorite(movie: Movie, event: Event) {
    event.stopPropagation();
    try {
      await this.favoritesService.addFavorite(movie);
    } catch (error) {
      console.error('Error adding to favorites:', error);
    }
  }

  getFirstGenre(genre?: string): string {
    if (!genre) return '';
    return genre.split(', ')[0];
  }

  readonly poster = poster;
  readonly onImageError = missingPoster;
}
