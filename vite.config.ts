import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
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

/**
 * Writes dist/sw.js: keeps every built file on the device after the first visit, so the web app
 * then works completely offline. It never updates by itself: a newer version is only downloaded
 * when someone taps ⚙️ Settings → Check for updates (see utils/updates.ts).
 */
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
        `// Generated at build time. Keeps the whole app on this device so it works offline.
// Updates are only installed when someone taps ⚙️ Settings → Check for updates.
const CACHE = 'bday-bash-v2-${version}';
const UPDATE_ASKED = 'bday-bash-update-asked';
const FILES = ${JSON.stringify(['./', ...files])};

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    const installed = !!self.registration.active && names.some((name) => name.startsWith('bday-bash-v2-'));
    if (installed && !(await caches.has(UPDATE_ASKED))) {
      // A copy is already on this device and nobody asked for an update: keep using it.
      throw new Error('Bday Bash only updates when asked (Settings → Check for updates).');
    }
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES);
    await caches.delete(UPDATE_ASKED);
  })());
});

// "Check for updates" switches to the new version straight away (the page then reloads).
self.addEventListener('message', (event) => {
  if (event.data === 'update-now') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => name.startsWith('bday-bash') && name !== CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.open(CACHE)
      .then((cache) => cache.match(event.request, { ignoreSearch: true }))
      .then((hit) => hit || fetch(event.request))
      .catch(() =>
        event.request.mode === 'navigate'
          ? caches.open(CACHE).then((cache) => cache.match('./index.html'))
          : Response.error(),
      ),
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
    // Shown in Settings. CI sets APP_VERSION (1.0.<build number>), like the Android and iOS apps.
    define: { __APP_VERSION__: JSON.stringify(process.env.APP_VERSION || JSON.parse(readFileSync('package.json', 'utf8')).version) },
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
