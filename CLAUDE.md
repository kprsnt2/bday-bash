# Notes for Claude

## Git commits are authored by rAsh

This repo belongs to **rAsh** (GitHub: `kprsnt2`). Commits must show rAsh as the author, not Claude.
Cloud sessions start with git set to "Claude", so before the first commit in a session run:

```sh
git config user.name "rAsh"
git config user.email "75978417+kprsnt2@users.noreply.github.com"
```

The GitHub no-reply address links the commits to the kprsnt2 profile without publishing a personal email in this public repo.

Keep a small Claude credit: end commit messages with a `Co-Authored-By: Claude …` line, and pull request descriptions with the "Generated with Claude Code" line.

## Project rules

- **Offline only:** no network requests, no analytics, no accounts. Everything (fonts, styles, stories) is bundled.
- **Microphone — mandatory, this app is for kids:** it is only ever switched on by a tap on "Blow for real!" (`hooks/useBlowDetector.ts` is the only code that may use it), and it must be off at every other moment: it switches off as soon as all candles are out, on Stop, after 1 minute, when the app goes into the background or the screen locks, and when leaving the birthday screen. Never start it automatically, never keep or send audio.
- **No required permissions:** the microphone permission is only requested by that tap.
- **No automatic updates:** the web app's service worker (generated in `vite.config.ts`) refuses new versions unless ⚙️ Settings → Check for updates asked for one. Keep it that way.
- **Privacy on Android:** cloud backup is off and the web view's metrics are opted out (`AndroidManifest.xml`).
- **MIT licensed** (see `LICENSE`).
- **Every platform from one codebase:** web/PWA, Android + Android TV and iOS (Capacitor), LG webOS and Samsung Tizen (`npm run package:tv`). TV builds target older Chromium and load from local files.
- **TV remotes:** everything must be reachable with arrow keys + OK (see `utils/tv.ts`).

See [README.md](README.md) for how to run, build and install each platform.
