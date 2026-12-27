import { mergeApplicationConfig, ApplicationConfig, PLATFORM_INITIALIZER } from '@angular/core';
import { HttpBackend, HttpXhrBackend } from '@angular/common/http';
import { provideServerRendering } from '@angular/platform-server';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { appConfig } from './app.config';
import { ServerApiBackend } from './core/ssr/server-api.backend';

const createDom = () => {
  // Angular Material uses getComputedStyle to detect theme variables.
  if (typeof globalThis.getComputedStyle === 'undefined') {
    globalThis.getComputedStyle = (elt: any) => {
      return { getPropertyValue: () => '' } as any;
    };
  }
  return typeof globalThis.document !== 'undefined' ? globalThis.document : undefined;
};

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(),
    provideNoopAnimations(),
    { provide: HttpBackend, useClass: ServerApiBackend, deps: [HttpXhrBackend] },
    {
      provide: PLATFORM_INITIALIZER,
      useFactory: () => () => createDom(),
      multi: true
    }
  ]
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
