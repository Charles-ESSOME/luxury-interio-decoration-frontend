import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine } from '@angular/ssr';
import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import bootstrap from './src/main.server';
import { SITE_URL } from './src/app/core/config/site.config';
import { SSR_RESPONSE, SsrResponse } from './src/app/core/ssr/ssr-response';
import { buildSitemap } from './sitemap';

/** Pages personnelles : rendues dans le navigateur, elles dépendent du compte et du panier. */
const PRIVATE_PAGES = /^\/(auth|cart|checkout)(\/|$)/;

// The Express app is exported so that it can be used by serverless Functions.
export function app(): express.Express {
  const server = express();
  const serverDistFolder = dirname(fileURLToPath(import.meta.url));
  const browserDistFolder = resolve(serverDistFolder, '../browser');
  const indexHtml = join(serverDistFolder, 'index.server.html');
  const browserShell = join(browserDistFolder, 'index.csr.html');

  const commonEngine = new CommonEngine();

  server.disable('x-powered-by');

  server.get('/sitemap.xml', async (_req, res) => {
    try {
      res.type('application/xml').send(await buildSitemap());
    } catch (err) {
      // Un sitemap incomplet ferait croire à Google que des pages ont disparu.
      console.error('Sitemap indisponible', err);
      res.status(503).send('Sitemap temporairement indisponible');
    }
  });

  // Serve static files from /browser
  server.get('**', express.static(browserDistFolder, { index: false }));

  server.get(PRIVATE_PAGES, (_req, res) => {
    res.set('X-Robots-Tag', 'noindex').sendFile(browserShell);
  });

  // All regular routes use the Angular engine
  server.get('**', (req, res) => {
    const response: SsrResponse = { statusCode: 200 };

    commonEngine
      .render({
        bootstrap,
        documentFilePath: indexHtml,
        // Adresse fixe : l'en-tête Host vient du visiteur et n'est pas fiable.
        url: `${SITE_URL}${req.originalUrl}`,
        publicPath: browserDistFolder,
        providers: [
          { provide: APP_BASE_HREF, useValue: '/' },
          { provide: SSR_RESPONSE, useValue: response },
        ],
      })
      .then((html) => res.status(response.statusCode).send(html))
      .catch((err) => {
        // Le visiteur garde un site utilisable : la page se construit dans son navigateur.
        console.error(`Rendu serveur impossible pour ${req.path}`, err);
        res.set('Cache-Control', 'no-store').sendFile(browserShell);
      });
  });

  return server;
}

function run(): void {
  const port = process.env['PORT'] || 4000;

  // Start up the Node server
  const server = app();
  server.listen(port, () => {
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

run();
