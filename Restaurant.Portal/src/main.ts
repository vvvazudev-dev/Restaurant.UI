import { isDevMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { IdentityHome } from './identity-home';

const rootComponent = isDevMode() && new URLSearchParams(location.search).has('design-system')
  ? (await import('./design-gallery')).DesignGallery : IdentityHome;

bootstrapApplication(rootComponent).catch((error: unknown) => console.error(error));
