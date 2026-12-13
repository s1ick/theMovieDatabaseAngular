import type { Movie } from './services/movie';

function cell(value = ''): string {
  const text = /^\s*[=+@-]/.test(value) ? "'" + value : value;
  return '"' + text.replace(/"/g, '""') + '"';
}

export function toCSV(movies: readonly Movie[]): string {
  const header = 'ID,Title,Year,Genre,Director,Actors,Plot,IMDb Rating';
  const rows = movies.map((movie) =>
    [
      movie.id,
      movie.title,
      movie.year,
      movie.genre,
      movie.director,
      movie.actors,
      movie.plot,
      movie.imdbRating,
    ]
      .map(cell)
      .join(','),
  );
  return [header, ...rows].join('\r\n');
}

export function downloadCSV(movies: readonly Movie[], filename = 'favorites.csv'): void {
  if (!movies.length) return;
  const file = new Blob(['\uFEFF', toCSV(movies)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
