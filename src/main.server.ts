import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { config } from './app/app.config.server';

// material and other libraries ask for getComputedStyle during module
// initialization; make sure it's always available.
if (typeof globalThis.getComputedStyle === 'undefined') {
  globalThis.getComputedStyle = (elt: any) => ({ getPropertyValue: () => '' } as any);
}

const bootstrap = () => bootstrapApplication(AppComponent, config);

export default bootstrap;
