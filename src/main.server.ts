import { BootstrapContext, bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { config } from './app/app.config.server';

// material and other libraries ask for getComputedStyle during module
// initialization; make sure it's always available.
if (typeof globalThis.getComputedStyle === 'undefined') {
  globalThis.getComputedStyle = (elt: any) => ({ getPropertyValue: () => '' } as any);
}

// Le contexte est obligatoire depuis Angular 18.2.14 : il isole le rendu de chaque visiteur.
const bootstrap = (context: BootstrapContext) => bootstrapApplication(AppComponent, config, context);

export default bootstrap;
