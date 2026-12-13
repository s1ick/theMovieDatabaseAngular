import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, of, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { demo } from '../../environments/mode';
import { sample } from '../sample';

export interface Movie {
  id: string;
  title: string;
  year: string;
  poster: string;
  type: string;
  genre?: string;
  director?: string;
  actors?: string;
  runtime?: string;
  plot?: string;
  imdbRating?: string;
  writer?: string;
  language?: string;
  country?: string;
  released?: string;
  boxOffice?: string;
  production?: string;
  awards?: string;
}

interface OmdbMovie {
  imdbID: string;
  Title: string;
  Year: string;
  Poster: string;
  Type: string;
  Genre?: string;
  Director?: string;
  Actors?: string;
  Runtime?: string;
  Plot?: string;
  imdbRating?: string;
  Writer?: string;
  Language?: string;
  Country?: string;
  Released?: string;
  BoxOffice?: string;
  Production?: string;
  Awards?: string;
}

type Failure = { Response: 'False'; Error: string };
type SearchResult = Failure | { Response: 'True'; Search: OmdbMovie[] };
type Details = Failure | ({ Response: 'True' } & OmdbMovie);

function normalize(movie: OmdbMovie): Movie {
  return {
    id: movie.imdbID,
    title: movie.Title,
    year: movie.Year,
    poster: movie.Poster,
    type: movie.Type,
    genre: movie.Genre,
    director: movie.Director,
    actors: movie.Actors,
    runtime: movie.Runtime,
    plot: movie.Plot,
    imdbRating: movie.imdbRating,
    writer: movie.Writer,
    language: movie.Language,
    country: movie.Country,
    released: movie.Released,
    boxOffice: movie.BoxOffice,
    production: movie.Production,
    awards: movie.Awards,
  };
}

@Injectable({ providedIn: 'root' })
export class MovieService {
  private readonly http = inject(HttpClient);

  searchMovies(title: string): Observable<Movie[]> {
    if (demo)
      return of(sample.filter((movie) => movie.title.toLowerCase().includes(title.toLowerCase())));
    if (!title) return of([]);
    const params = { apikey: environment.omdbApiKey, s: title, type: 'movie' };
    return this.http.get<SearchResult>(environment.omdbBaseUrl, { params }).pipe(
      map((data) => {
        if (data.Response === 'True') return data.Search.map(normalize);
        if (data.Error === 'Movie not found!') return [];
        throw new Error('Search failed');
      }),
    );
  }

  getMovieDetails(id: string): Observable<Movie> {
    if (demo) {
      const match = sample.find((movie) => movie.id === id);
      return match ? of(match) : throwError(() => new Error('Unknown movie'));
    }
    const params = { apikey: environment.omdbApiKey, i: id, plot: 'full' };
    return this.http.get<Details>(environment.omdbBaseUrl, { params }).pipe(
      map((data) => {
        if (data.Response !== 'True' || data.imdbID !== id) throw new Error('Movie unavailable');
        return normalize(data);
      }),
    );
  }
}
