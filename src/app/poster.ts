import { demo } from '../environments/mode';

const fallback =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="#24354c"/><text x="150" y="200" fill="white" text-anchor="middle">No poster</text></svg>',
  );

export function poster(url: string): string {
  if (demo && /^tt[0-9]+\.svg$/.test(url)) return url;
  return url?.startsWith('https://') ? url : fallback;
}

export function missingPoster(event: Event): void {
  const img = event.target as HTMLImageElement;
  if (img.src !== fallback) img.src = fallback;
}
