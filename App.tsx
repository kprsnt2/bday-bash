import React, { useCallback, useEffect, useMemo, useState } from 'react';
import BackgroundDecor from './components/BackgroundDecor';
import Balloons from './components/Balloons';
import BirthdayCelebration, { CANDLE_BONUS } from './components/BirthdayCelebration';
import BirthdayWizard from './components/BirthdayWizard';
import Card from './components/Card';
import Countdown from './components/Countdown';
import DailySurprise from './components/DailySurprise';
import Journey from './components/Journey';
import MemoryGame from './components/MemoryGame';
import ColoringBook from './components/ColoringBook';
import FireRescueGame from './components/FireRescueGame';
import HideSeekGame from './components/HideSeekGame';
import MysteryGift from './components/MysteryGift';
import RacerGame from './components/RacerGame';
import SecretChest, { TREASURE_STARS } from './components/SecretChest';
import StarBar from './components/StarBar';
import KidSwitcher from './components/KidSwitcher';
import Settings from './components/Settings';
import Setup from './components/Setup';
import { Kid, playLevelOf } from './config/kids';
import { THEMES } from './config/themes';
import { useKidProgress } from './hooks/useKidProgress';
import { useNow } from './hooks/useNow';
import { Profiles, useProfiles } from './hooks/useProfiles';
import { endPreview, isTimeTravel, previewEndsAt, previewKidId } from './utils/clock';
import { formatBirthday, getStatuses, startOfDay } from './utils/dates';
import { isMuted, setMuted } from './utils/sound';
import { enableSpatialNavigation, isBackKey, looksLikeTV } from './utils/tv';

const setFavicon = (emoji: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">${emoji}</text></svg>`;
  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

/** First run: the setup wizard. After that: the party, plus Settings on top when it's open. */
const App: React.FC = () => {
  const [profiles, saveProfiles] = useProfiles();
  const tv = profiles.tvMode === 'on' || (profiles.tvMode === 'auto' && looksLikeTV());

  useEffect(() => {
    document.documentElement.classList.toggle('tv', tv);
    return tv ? enableSpatialNavigation() : undefined;
  }, [tv]);

  // Samsung TVs: the remote's Back button should leave the app when nothing else handled it
  // (Settings closes first). LG webOS TVs handle Back themselves.
  useEffect(() => {
    const tizen = (window as unknown as { tizen?: { application: { getCurrentApplication(): { exit(): void } } } }).tizen;
    if (!tizen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.keyCode !== 10009 || e.defaultPrevented) return;
      try {
        tizen.application.getCurrentApplication().exit();
      } catch {
        // Not running as an installed Tizen app.
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!profiles.kids.length) {
    return <Setup onDone={(kids) => saveProfiles({ ...profiles, kids })} />;
  }
  return <Party kids={profiles.kids} profiles={profiles} saveProfiles={saveProfiles} tv={tv} />;
};

interface PartyProps {
  kids: Kid[];
  profiles: Profiles;
  saveProfiles: (next: Profiles) => void;
  tv: boolean;
}

const Party: React.FC<PartyProps> = ({ kids, profiles, saveProfiles, tv }) => {
  const now = useNow();
  const dayStart = startOfDay(now).getTime();
  // Recomputed once per day — at midnight the app switches to the next birthday on its own.
  const statuses = useMemo(() => getStatuses(kids, new Date(dayStart)), [kids, dayStart]);

  const [pickedId, setPickedId] = useState<string | null>(previewKidId);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const autoStatus = statuses[0];
  const status = statuses.find((s) => s.kid.id === pickedId) ?? autoStatus;
  const { kid, isBirthdayToday: isBirthday, turningAge } = status;
  const theme = THEMES[kid.theme];
  const level = playLevelOf(kid, turningAge);

  // The remote's Back button closes Settings.
  useEffect(() => {
    if (!settingsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (isBackKey(e)) {
        e.preventDefault();
        setSettingsOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [settingsOpen]);

  const [progress, update] = useKidProgress(status.seasonKey);
  const [muted, setMutedState] = useState(isMuted);

  const handlePop = useCallback(
    (points: number) => update((p) => ({ ...p, stars: p.stars + points, pops: p.pops + 1 })),
    [update],
  );
  const handleMemoryWin = useCallback(
    (moves: number, stars: number) =>
      update((p) => ({
        ...p,
        stars: p.stars + stars,
        memoryWins: p.memoryWins + 1,
        bestMemoryMoves: p.bestMemoryMoves === null ? moves : Math.min(p.bestMemoryMoves, moves),
      })),
    [update],
  );
  const handleCandles = useCallback(
    () => update((p) => (p.candlesBlown ? p : { ...p, stars: p.stars + CANDLE_BONUS, candlesBlown: true })),
    [update],
  );
  const handleRaceEnd = useCallback(
    (score: number, stars: number) =>
      update((p) => ({ ...p, stars: p.stars + stars, bestRace: p.bestRace === null ? score : Math.max(p.bestRace, score) })),
    [update],
  );
  const handleHideFound = useCallback(
    (stars: number, level: number) =>
      update((p) => ({
        ...p,
        stars: p.stars + stars,
        hideFinds: p.hideFinds + 1,
        bestHideLevel: Math.max(p.bestHideLevel, level),
      })),
    [update],
  );
  const handleFireEnd = useCallback(
    (firesOut: number, stars: number, won: boolean) =>
      update((p) => ({
        ...p,
        stars: p.stars + stars,
        bestFire: p.bestFire === null ? firesOut : Math.max(p.bestFire, firesOut),
        fireWins: p.fireWins + (won ? 1 : 0),
      })),
    [update],
  );
  const handleTreasure = useCallback(
    () => update((p) => (p.surpriseOpened ? p : { ...p, stars: p.stars + TREASURE_STARS, surpriseOpened: true })),
    [update],
  );
  const toggleMute = () => {
    setMuted(!muted);
    setMutedState(!muted);
  };

  useEffect(() => {
    document.title = isBirthday ? `🎉 Happy Birthday ${kid.name}!` : `${kid.title}'s Bday Bash`;
    setFavicon(isBirthday ? '🎂' : theme.heroEmoji);
  }, [kid, theme, isBirthday]);

  const chest = (
    <SecretChest
      key={`${status.seasonKey}-${isBirthday}`}
      status={status}
      theme={theme}
      opened={progress.surpriseOpened}
      onOpen={handleTreasure}
    />
  );

  return (
    <div className={`min-h-screen w-full ${theme.pageBg} flex flex-col items-center relative overflow-x-hidden`}>
      <BackgroundDecor emojis={theme.decor} />
      {/* Balloons are tapped, so they're left out on TVs (no touch screen). */}
      {!tv && <Balloons colors={theme.balloonColors} bonusEmoji={theme.bonusEmoji} onPop={handlePop} />}

      {/* Wrappers ignore taps so balloons showing between the cards can still be popped. */}
      <main className="relative z-10 w-full max-w-4xl px-4 pt-4 pb-10 flex flex-col items-center gap-6 pointer-events-none">
        {isTimeTravel && (
          <div className="pointer-events-auto sticky top-2 z-30 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-3xl border-2 border-amber-300 bg-amber-100 px-4 py-2 text-center text-sm font-semibold text-amber-800 shadow-lg">
            <span>
              👀 Grown-up preview of {now.toDateString()} · nothing is saved
              {previewEndsAt > 0 && ` · ends by itself in ${Math.max(1, Math.ceil((previewEndsAt - Date.now()) / 60_000))} min`}
            </span>
            <button type="button" onClick={endPreview} className="rounded-full bg-amber-500 px-4 py-1.5 font-bold text-white shadow active:scale-95">
              ✖ End preview
            </button>
          </div>
        )}

        <div className={`w-full flex flex-wrap items-center gap-3 justify-center ${kids.length > 1 ? 'sm:justify-between' : 'sm:justify-end'}`}>
          {kids.length > 1 && (
            <KidSwitcher statuses={statuses} activeId={kid.id} autoId={autoStatus.kid.id} onSelect={setPickedId} />
          )}
          <div className="pointer-events-auto flex items-center gap-2">
            <StarBar stars={progress.stars} theme={theme} seasonKey={status.seasonKey} muted={muted} onToggleMute={toggleMute} />
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="h-11 w-11 rounded-full bg-white/85 shadow-md border-2 border-white text-xl hover:bg-white active:scale-95"
              aria-label="Settings (grown-ups)"
            >
              ⚙️
            </button>
          </div>
        </div>

        <header className="text-center mt-2">
          <div className="text-6xl sm:text-7xl hero-bounce inline-block" aria-hidden="true">
            {isBirthday ? '🎂' : theme.heroEmoji}
          </div>
          <h1
            className={`mt-2 text-5xl sm:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r ${theme.titleGradient} drop-shadow-sm pb-2 leading-tight`}
          >
            {isBirthday ? (
              <>
                Happy Birthday, <br className="sm:hidden" />
                {kid.title}!
              </>
            ) : (
              <>
                {kid.title}'s <br className="sm:hidden" />
                Birthday Bash!
              </>
            )}
          </h1>
          <p className={`text-xl sm:text-2xl font-semibold mt-2 ${theme.mutedText}`}>
            {formatBirthday(kid)} •{' '}
            {turningAge ? (
              <>
                {isBirthday ? '' : 'Turning '}
                <span className={`text-3xl ${theme.accentText}`}>{turningAge}</span>
                {isBirthday ? ' today! 🎉' : '!'}
              </>
            ) : (
              theme.ageBadge
            )}
          </p>
        </header>

        {/* The secret chest: first thing on the birthday (golden key!), under the countdown other days. */}
        {isBirthday && chest}
        {isBirthday ? (
          <BirthdayCelebration
            key={status.seasonKey}
            status={status}
            theme={theme}
            candlesBlown={progress.candlesBlown}
            onAllBlown={handleCandles}
            tv={tv}
          />
        ) : (
          <Card theme={theme}>
            <Countdown targetDate={status.nextBirthday} now={now} sleeps={status.sleeps} theme={theme} />
            <Journey status={status} theme={theme} />
          </Card>
        )}
        {!isBirthday && chest}

        <div className="w-full grid gap-6 md:grid-cols-2">
          <DailySurprise key={kid.id} theme={theme} progress={progress} update={update} now={now} isBirthday={isBirthday} />
          <MemoryGame key={kid.id} theme={theme} pairs={level === 'toddler' ? 3 : 6} best={progress.bestMemoryMoves} onWin={handleMemoryWin} />
        </div>

        <div className="w-full grid gap-6 md:grid-cols-2">
          <RacerGame key={`race-${kid.id}`} theme={theme} playLevel={level} best={progress.bestRace} onFinish={handleRaceEnd} />
          <HideSeekGame
            key={`hide-${kid.id}`}
            theme={theme}
            playLevel={level}
            bestLevel={progress.bestHideLevel}
            finds={progress.hideFinds}
            onFound={handleHideFound}
          />
        </div>

        <div className="w-full grid gap-6 md:grid-cols-2">
          <FireRescueGame
            key={`fire-${kid.id}`}
            theme={theme}
            playLevel={level}
            best={progress.bestFire}
            wins={progress.fireWins}
            onFinish={handleFireEnd}
          />
          <ColoringBook
            key={`color-${kid.id}`}
            theme={theme}
            kidName={kid.name}
            age={turningAge}
            tv={tv}
            coloring={progress.coloring}
            done={progress.coloringDone}
            update={update}
          />
        </div>

        <MysteryGift key={`gift-${kid.id}-${isBirthday}`} theme={theme} kidName={kid.name} isBirthday={isBirthday} sleeps={status.sleeps} />
        <BirthdayWizard
          key={`story-${kid.id}-${isBirthday}`}
          kid={kid}
          age={turningAge}
          theme={theme}
          themeName={kid.theme}
          isBirthday={isBirthday}
          sleeps={status.sleeps}
        />

        {!tv && (
          <p className={`text-center text-sm font-semibold ${theme.mutedText}`}>
            🎈 Pop balloons for stars — golden {theme.bonusEmoji} balloons are worth 5! · {progress.pops} popped so far
          </p>
        )}
      </main>

      <footer className={`relative z-10 mt-auto pb-8 text-sm font-medium ${theme.mutedText}`}>
        <p>🎂 Bday Bash for {kids.map((k) => k.name).join(' & ')} · works offline</p>
      </footer>

      {settingsOpen && <Settings profiles={profiles} onChange={saveProfiles} onClose={() => setSettingsOpen(false)} />}
    </div>
  );
};

export default App;
