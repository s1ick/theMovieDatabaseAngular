import { isDevMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { demo } from './environments/mode';

async function start() {
  const { AppComponent, appConfig } = demo
    ? await import('./app/demo')
    : await import('./app/app.config');
  await bootstrapApplication(AppComponent, appConfig);
  if (!isDevMode() && 'serviceWorker' in navigator) {
    navigator.serviceWorker
      .register(new URL('service-worker.js', document.baseURI))
      .catch(() => console.warn('Offline cache unavailable.'));
  }
}

start().catch((error) => console.error('Bootstrap failed', error));
