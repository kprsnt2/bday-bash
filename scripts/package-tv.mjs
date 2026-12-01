// Packages dist-tv/ (from `vite build --mode tv`) as TV apps:
//   release/BdayBash-LG-webOS.ipk               — LG smart TVs (webOS)
//   release/BdayBash-Samsung-Tizen-unsigned.wgt — Samsung smart TVs (Tizen); sign it with your
//                                                 Samsung certificate in Tizen Studio to install.
// Set APP_VERSION (x.y.z) to stamp a version; defaults to package.json's.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';

const version = process.env.APP_VERSION || JSON.parse(readFileSync('package.json', 'utf8')).version;
if (!existsSync('dist-tv/index.html')) throw new Error('Run `npm run build:tv` first.');
rmSync('build', { recursive: true, force: true });
mkdirSync('release', { recursive: true });

// LG webOS
cpSync('dist-tv', 'build/webos', { recursive: true });
const appinfo = JSON.parse(readFileSync('tv/webos/appinfo.json', 'utf8'));
writeFileSync('build/webos/appinfo.json', JSON.stringify({ ...appinfo, version }, null, 2));
cpSync('tv/webos/icon.png', 'build/webos/icon.png');
cpSync('tv/webos/largeIcon.png', 'build/webos/largeIcon.png');
mkdirSync('build/webos-out');
execFileSync('npx', ['ares-package', 'build/webos', '-o', 'build/webos-out'], { stdio: 'inherit' });
const ipk = readdirSync('build/webos-out').find((f) => f.endsWith('.ipk'));
renameSync(`build/webos-out/${ipk}`, 'release/BdayBash-LG-webOS.ipk');

// Samsung Tizen (a .wgt is a zip of the app with config.xml at the top)
cpSync('dist-tv', 'build/tizen', { recursive: true });
writeFileSync('build/tizen/config.xml', readFileSync('tv/tizen/config.xml', 'utf8').replace(/ version="[^"]*"/, ` version="${version}"`));
cpSync('tv/tizen/icon.png', 'build/tizen/icon.png');
rmSync('release/BdayBash-Samsung-Tizen-unsigned.wgt', { force: true });
execFileSync('zip', ['-r', '-q', '../../release/BdayBash-Samsung-Tizen-unsigned.wgt', '.'], { cwd: 'build/tizen', stdio: 'inherit' });

console.log(`Packaged version ${version}: release/BdayBash-LG-webOS.ipk, release/BdayBash-Samsung-Tizen-unsigned.wgt`);
