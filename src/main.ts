import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Starts the 3D download now rather than after the first render. The app deals with a failure.
import('./app/history-3d').catch(() => {});

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
