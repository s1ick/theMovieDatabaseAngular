import { poster, missingPoster } from '../../poster';
import { Movie } from '../../services/movie';
import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-movie-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './movie-card.html',
})
export class MovieCardComponent {
  movie = input.required<Movie>();
  movieSelected = output<string>();

  onCardClick(): void {
    this.movieSelected.emit(this.movie().id);
  }

  readonly poster = poster;
  readonly onImageError = missingPoster;
}
