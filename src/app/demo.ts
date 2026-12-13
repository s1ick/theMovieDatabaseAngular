import { ApplicationConfig, Component } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { LibraryComponent } from './app';
import { FavoritesService, LocalFavorites } from './services/favorites';

export const appConfig: ApplicationConfig = {
  providers: [provideHttpClient(), { provide: FavoritesService, useClass: LocalFavorites }],
};

@Component({
  selector: 'app-root',
  imports: [LibraryComponent],
  template: `
    <header class="bg-white shadow-sm">
      <div class="max-w-7xl mx-auto p-4 flex flex-wrap gap-2 justify-between items-center">
        <h1 class="text-xl font-bold text-gray-800">Movie Finder</h1>
        <p class="text-sm text-gray-600">Demo · 4 films · Favorites last until reload</p>
      </div>
    </header>
    <app-library />
  `,
})
export class AppComponent {}
