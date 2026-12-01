# 🎂 Bday Bash

A birthday countdown full of games, stickers and a secret surprise on the big day — for **any** family.
It works **completely offline**, needs **no accounts** and **no permissions** to start.

On first launch a short setup asks a grown-up for each birthday star's name, birthday, theme and a secret letter. Everything stays on the device.

## What's inside

- **Setup wizard** for one or more birthday stars: name, banner name, birthday (year optional), theme, he/she/they for the stories, game level, and a secret letter.
- **Three themes**, open to anyone: 🏎️ Cars & Trains, 🧸 Teddies & Rainbows, 🚀 Space.
- **Countdown** in sleeps, a journey track and milestone badges. The app always shows whoever's birthday is next, and switches at midnight.
- **Stars and levels**, plus a **daily surprise box** with a 24-sticker book and streaks.
- **Games:**
  - Memory Match
  - Racing (car, train or rocket)
  - Hide-and-find (shell game)
  - Fire Rescue
  - Colouring book
  - Balloon popping (touch screens)
- **Two age modes:** "Little one" games are slow, gentle and read aloud; "Big kid" games have levels and high scores. By default the app picks one from the age.
- **Birthday mode** (locked until the day; before it, a tap just says "not yet!" and how many sleeps are left):
  - A 🗝️ treasure chest that opens with fireworks and reveals the family's letter
  - The 🎁 mystery present and the birthday stories
  - A cake whose candles you tap out, or blow out with the optional microphone
  - The Happy Birthday tune
- **Built-in stories and mystery gifts**, all offline (opened on the birthday).
- **⚙️ Settings for grown-ups** (press and hold to open): edit, add or remove birthday stars, preview the big day without spoiling it, switch TV mode, or delete everything.
- **TV remote support:** a big highlight that moves with the arrow keys, with OK to press. Every game works with a remote.

## Platforms and installing

Every push to `main` builds everything and publishes the [latest release](https://github.com/kprsnt2/bday-bash/releases/tag/latest). The links below always download the newest build, and the website shows them too (in a browser only, not inside the apps).

| Platform | How to get it |
| --- | --- |
| **iPhone / iPad** | Easiest: open **https://bday-bash.kprsnt.in** in Safari → Share → **Add to Home Screen**. It then opens like an app and works offline. |
| **iPhone / iPad app (sideload)** | **[BdayBash-iOS-unsigned.ipa](https://github.com/kprsnt2/bday-bash/releases/download/latest/BdayBash-iOS-unsigned.ipa)**: Apple only runs signed apps, so install it from a Mac or PC with [Sideloadly](https://sideloadly.io) or [AltStore](https://altstore.io), signing in with your Apple ID. On the iPhone, turn on Settings → Privacy & Security → **Developer Mode**. With a free Apple ID the app has to be re-installed (refreshed) every 7 days. For one-tap installs, publish it on the App Store (below). |
| **Android phones & tablets** | Download **[BdayBash-Android.apk](https://github.com/kprsnt2/bday-bash/releases/download/latest/BdayBash-Android.apk)** and open it (allow "install unknown apps" once). |
| **Android TV / Google TV** | Install the [same APK](https://github.com/kprsnt2/bday-bash/releases/download/latest/BdayBash-Android.apk), e.g. with the *Downloader* app or *Send Files to TV*. It appears on the TV home screen and works with the remote. |
| **LG smart TVs (webOS)** | **[BdayBash-LG-webOS.ipk](https://github.com/kprsnt2/bday-bash/releases/download/latest/BdayBash-LG-webOS.ipk)**: install with LG's *Developer Mode* app and `ares-install`, or publish it on the LG Content Store. |
| **Samsung smart TVs (Tizen)** | **[BdayBash-Samsung-Tizen-unsigned.wgt](https://github.com/kprsnt2/bday-bash/releases/download/latest/BdayBash-Samsung-Tizen-unsigned.wgt)**: sign it with your Samsung certificate in Tizen Studio, then install it in developer mode, or publish it via Samsung Seller Office. |
| **Any browser** | https://bday-bash.kprsnt.in (offline after the first visit). |

### Publishing to the stores (so anyone can install it in one tap)

- **Google Play** needs a Google Play developer account ($25 one-time). Upload an AAB signed with your private upload key, then fill in the store listing. The data safety form answer is "no data collected".
- **Apple App Store** needs an Apple Developer account ($99/year) and a Mac:
  1. Run `npm run ios`.
  2. Open `ios/App/App.xcodeproj` in Xcode.
  3. Pick your team.
  4. Archive and upload.
- **LG Content Store** and **Samsung Smart TV apps** are free to submit, through the LG Seller Lounge and Samsung Seller Office.

The committed Android key (`android/app/bday-bash.keystore`) is only for installs straight from GitHub, so that each new APK updates the last one. Use a private key for Google Play.

## Develop

**Prerequisites:** Node.js 22

```sh
npm install
npm run dev          # web app at http://localhost:5173
npm run build        # web app → dist/ (with an offline service worker that only updates when asked)
npm run android      # build + copy into android/ (open in Android Studio, or ./gradlew assembleRelease)
npm run ios          # build + copy into ios/ (open in Xcode on a Mac)
npm run package:tv   # TV build → release/*.ipk (LG) and release/*.wgt (Samsung)
```

**Preview any date:** with `npm run dev`, add `?date=2026-12-22` (or `?date=2026-12-21T23:59:50` to watch midnight) to the address. Release builds ignore it, so the birthday screen only ever opens on the real day. In the app, grown-ups can use ⚙️ Settings → 👀 Preview birthday: it lasts 10 minutes (or until the app is closed) and never saves anything.

**Project layout:**
- `config/`: themes, kid profiles, colouring pictures
- `components/`: screens and games
- `utils/tv.ts`: remote navigation
- `services/stories.ts`: the built-in stories and gifts
- `tv/`: LG and Samsung app files
- `android/`, `ios/`: Capacitor native projects

## Privacy

Bday Bash is built to collect nothing:

- **No network requests, ever, from the app.** No analytics, ads, accounts, tracking or crash reports. Fonts, stories and pictures are all bundled.
- **Offline.** The Android, iOS and TV apps never need the internet. The web app needs it once, for the first visit, then runs entirely from the device.
- **No automatic updates.** The web app never updates by itself: a grown-up can tap ⚙️ Settings → 🔄 Check for updates. The only thing the browser does on its own, when online, is the standard quick check of the site's `sw.js` file; it sends no data, and the new version is refused unless someone asked for it. The other apps update by installing a newer package.
- **Data stays on the device.** Names, birthdays, letters and progress are kept only in the app's local storage, and can be deleted in ⚙️ Settings. The Android app has cloud backup turned off and opts out of the web view's usage statistics.
- **No permissions needed to start.** The microphone is optional and is **only ever on while "Blow for real!" is listening**: a tap on that button is the only thing that can switch it on (and asks for permission the first time), and it switches off as soon as every candle is out, on "Stop listening", after one minute, when the app goes into the background or the screen locks, or when leaving the birthday screen. The sound is analysed on the device and never recorded. Android also lists the standard internet permission, which Capacitor needs to show the app's own files; the TV apps have no network access at all.
- **Reading aloud** uses only voices stored on the device (online voices are skipped).
- **Build tools:** Capacitor's command-line tool has opt-out usage reporting on the developer's computer; `npm run android` and `npm run ios` run it with reporting off.

## Make it your own

Bday Bash is free and open source under the [MIT License](LICENSE): anyone can use it, change it, translate it and publish their own version, as long as the licence and copyright notice stay with the code. To publish your own copy in the stores, give it your own app ID (`capacitor.config.ts`, `android/app/build.gradle`, the iOS project, `tv/webos/appinfo.json`, `tv/tizen/config.xml`) and sign the Android app with your own private key instead of the committed one.

The bundled fonts (Fredoka, Patrick Hand) are under the SIL Open Font License, and the libraries keep their own (MIT) licences.
