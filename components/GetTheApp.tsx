import React from 'react';
import { isNativeApp } from '../utils/native';

const DOWNLOAD = 'https://github.com/kprsnt2/bday-bash/releases/download/latest/';
const INSTALL_STEPS = 'https://github.com/kprsnt2/bday-bash#platforms-and-installing';

const LINKS = [
  { label: '🤖 Android & Android TV', file: 'BdayBash-Android.apk' },
  { label: '📺 LG TV (webOS)', file: 'BdayBash-LG-webOS.ipk' },
  { label: '📺 Samsung TV (Tizen)', file: 'BdayBash-Samsung-Tizen-unsigned.wgt' },
];

/**
 * Browser only: links to the app downloads on GitHub. They open only when tapped (the app itself
 * still makes no network requests), and are hidden inside the Android/iOS apps and TV packages.
 */
const GetTheApp: React.FC<{ className?: string }> = ({ className = '' }) => {
  if (isNativeApp || import.meta.env.MODE === 'tv') return null;
  return (
    <div className={`rounded-2xl bg-violet-50 p-4 text-center ${className}`}>
      <p className="font-bold text-gray-800">📲 Get it as an app (works offline too)</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {LINKS.map(({ label, file }) => (
          <a
            key={file}
            href={DOWNLOAD + file}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-white px-4 py-2 text-sm font-bold text-purple-700 shadow active:scale-95"
          >
            {label}
          </a>
        ))}
      </div>
      <p className="mt-3 text-xs text-gray-500">
        iPhone &amp; iPad: tap Share → <b>Add to Home Screen</b>.{' '}
        <a href={INSTALL_STEPS} target="_blank" rel="noreferrer" className="underline">
          How to install
        </a>
      </p>
    </div>
  );
};

export default GetTheApp;
