import { Component, inject, signal } from '@angular/core';
import { Movie } from './services/movie';
import { FavoritesService } from './services/favorites';
import { RecommendationsService } from './services/recommendations';
import { HomeComponent } from './components/home/home';
import { FavoritesComponent } from './components/favorites/favorites';
import { RecommendationsComponent } from './components/recommendations/recommendations';
import { MovieDetailsComponent } from './components/movie-details/movie-details';

type ActiveTab = 'search' | 'favorites' | 'recommendations';

@Component({
  selector: 'app-library',
  imports: [HomeComponent, FavoritesComponent, RecommendationsComponent, MovieDetailsComponent],
  providers: [RecommendationsService],
  templateUrl: './app.html',
})
export class LibraryComponent {
  readonly service = inject(FavoritesService);
  readonly favorites = this.service.favorites;
  readonly activeTab = signal<ActiveTab>('search');
  readonly selectedMovieId = signal<string | null>(null);
  readonly error = signal('');

  async toggleFavorite(movie: Movie) {
    this.error.set('');
    try {
      if (this.service.isFavorite(movie.id)) await this.service.removeFavorite(movie.id);
      else await this.service.addFavorite(movie);
    } catch {
      this.error.set('Could not update favorites. Please retry.');
    }
  }
}
