import { isDevMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServiceWorker } from '@angular/service-worker';
import { DiningHome } from './dining-home';

const rootComponent = isDevMode() && new URLSearchParams(location.search).has('design-system')
  ? (await import('./design-gallery')).DesignGallery : DiningHome;

bootstrapApplication(rootComponent, {
  providers: [provideServiceWorker('ngsw-worker.js', {
    enabled: !isDevMode(),
    registrationStrategy: 'registerWhenStable:10000',
  })],
}).catch((error: unknown) => console.error(error));
