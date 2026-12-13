import { Component, inject, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import { Subject, switchMap, of, catchError, map } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Movie, MovieService } from '../../services/movie';
import { RecommendationsService } from '../../services/recommendations';
import { SearchComponent } from '../search/search';
import { MovieCardComponent } from '../movie-card/movie-card';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    SearchComponent,
    MovieCardComponent
  ],
  templateUrl: './home.html',
})
export class HomeComponent {
  private movieService = inject(MovieService);
  private recommendationsService = inject(RecommendationsService);

  readonly onSearch = output<Movie[]>();
  readonly movieSelected = output<string>();
  readonly error = signal<string | null>(null);
  readonly localMovies = signal<Movie[]>([]);
  private readonly queries = new Subject<string>();

  constructor() {
    this.queries.pipe(
      switchMap(query => {
        this.error.set(null);
        if (!query) {
          this.movieService.clearAll();
          return of({ results: [], error: null });
        }
        return this.movieService.searchMovies(query, 1).pipe(
          map(response => ({
            results: response.Response === 'True' ? this.movieService.movies() : [],
            error: response.Response === 'True' ? null : response.Error || 'No movies found'
          })),
          catchError(() => of({ results: [], error: 'Failed to search movies. Please try again.' }))
        );
      }),
      takeUntilDestroyed()
    ).subscribe(({ results, error }) => {
      this.localMovies.set(results);
      this.onSearch.emit(results);
      this.error.set(error);
      if (results.length) this.recommendationsService.addMoviesToCatalog(results);
    });
  }

  handleSearch(query: string): void {
    this.queries.next(query.trim());
  }

  onSelectMovie(movieId: string): void {
    this.movieSelected.emit(movieId);
  }
}
