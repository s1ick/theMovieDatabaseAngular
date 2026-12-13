import { poster, missingPoster } from '../../poster';
import { downloadCSV } from '../../csv';
import { Component, inject, input, output, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';

import { MovieService, Movie } from '../../services/movie';

@Component({
  selector: 'app-movie-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './movie-details.html',
})
export class MovieDetailsComponent implements OnInit, OnDestroy {
  private movieService = inject(MovieService);
  private movieSubscription?: Subscription;

  imdbID = input.required<string>();
  onClose = output<void>();
  isFavorite = input.required<boolean>();
  onToggleFavorite = output<Movie>();

  movie = signal<Movie | null>(null);
  isLoading = signal(true);

  ngOnInit(): void {
    this.loadMovieDetails();
  }

  ngOnDestroy(): void {
    this.movieSubscription?.unsubscribe();
  }

  loadMovieDetails(): void {
    const movieId = this.imdbID();
    if (!movieId) return;

    this.isLoading.set(true);
    this.movieSubscription?.unsubscribe();

    this.movieSubscription = this.movieService.getMovieDetails(movieId).subscribe({
      next: (movieData) => {
        this.movie.set(movieData);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error fetching movie details:', error);
        this.movie.set(null);
        this.isLoading.set(false);
      },
    });
  }

  exportToCSV(): void {
    const movie = this.movie();
    if (movie) downloadCSV([movie], 'details.csv');
  }

  close(): void {
    this.onClose.emit();
  }

  toggleFavorite(): void {
    const movie = this.movie();
    if (movie) this.onToggleFavorite.emit(movie);
  }
  readonly poster = poster;
  readonly onImageError = missingPoster;
}
