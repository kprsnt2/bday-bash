import { createHash } from 'node:crypto';
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/**
 * Two builds:
 * - `vite build` → dist/: the web app (offline via a service worker), also wrapped by Capacitor
 *   into the Android/Android TV and iOS apps.
 * - `vite build --mode tv` → dist-tv/: for LG webOS and Samsung Tizen TVs. Their apps load from
 *   local files and run older browser engines, so this is one classic (non-module) script, compiled
 *   for older Chromium, with relative paths.
 */

const listFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });

/** Writes dist/sw.js: caches every built file on first visit, then works completely offline. */
const offlineServiceWorker = (): Plugin => {
  let outDir = 'dist';
  return {
    name: 'offline-service-worker',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    closeBundle() {
      const files = listFiles(outDir)
        .map((file) => `./${relative(outDir, file).split('\\').join('/')}`)
        .filter((file) => file !== './sw.js');
      const version = createHash('sha256').update(files.join('\n')).digest('hex').slice(0, 12);
      writeFileSync(
        join(outDir, 'sw.js'),
        `// Generated at build time: caches the whole app so it works offline.
const CACHE = 'bday-bash-${version}';
const FILES = ${JSON.stringify(['./', ...files])};
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true })
      .then((hit) => hit || fetch(event.request))
      .catch(() => caches.match('./index.html')),
  );
});
`,
      );
    },
  };
};

/** TV apps load from local files, where module scripts and `crossorigin` are blocked. */
const classicScripts = (): Plugin => ({
  name: 'classic-scripts',
  apply: 'build',
  enforce: 'post',
  transformIndexHtml: (html) =>
    html
      .replace(/<script type="module" crossorigin src=/g, '<script defer src=')
      .replace(/ crossorigin(?==|>|\s)/g, '')
      .replace(/<link rel="manifest"[^>]*>\n?/, ''),
});

export default defineConfig(({ mode }) => {
  const tv = mode === 'tv';
  return {
    // Relative paths: works from a web server, inside the apps, and from TV app packages.
    base: './',
    plugins: [react(), tv ? classicScripts() : offlineServiceWorker()],
    build: tv
      ? {
          outDir: 'dist-tv',
          target: 'chrome68',
          modulePreload: false,
          // One stylesheet: with the classic-script format, split CSS would otherwise be dropped.
          cssCodeSplit: false,
          rollupOptions: {
            output: { format: 'iife' as const, inlineDynamicImports: true },
          },
        }
      : { outDir: 'dist' },
  };
});
