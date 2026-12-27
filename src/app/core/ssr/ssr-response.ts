import { InjectionToken } from '@angular/core';

/** Réponse HTTP en cours de rendu côté serveur (absente dans le navigateur). */
export interface SsrResponse {
  statusCode: number;
}

export const SSR_RESPONSE = new InjectionToken<SsrResponse>('SSR_RESPONSE');
