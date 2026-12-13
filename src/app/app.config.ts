import { ApplicationConfig, Component, inject } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';
import { environment } from '../environments/environment';
import { AuthService } from './services/auth';
import { FavoritesService } from './services/favorites';
import { CloudFavorites } from './services/cloud-favorites';
import { HeaderComponent } from './components/header/header';
import { AuthComponent } from './components/auth/auth';
import { LibraryComponent } from './app';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),
    provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideAuth(() => getAuth()),
    provideFirestore(() => getFirestore()),
    { provide: FavoritesService, useClass: CloudFavorites },
  ],
};

@Component({
  selector: 'app-root',
  imports: [HeaderComponent, AuthComponent, LibraryComponent],
  template: `
    <app-header />
    @if (auth.loading()) {
      <p role="status">Loading…</p>
    } @else if (auth.user()) {
      <app-library />
    } @else {
      <app-auth />
    }
  `,
})
export class AppComponent {
  readonly auth = inject(AuthService);
}
