import React, { useState } from 'react';
import { canCheckForUpdates, checkForUpdate, type UpdateResult } from '../utils/updates';

const MESSAGES: Record<UpdateResult | 'checking', string> = {
  checking: 'Checking…',
  updating: 'Updating… the app will restart in a moment.',
  latest: "✓ You have the newest version.",
  offline: "Couldn't check: connect to the internet and try again.",
};

/** Settings (web app only): updates are only downloaded when a grown-up asks. */
const UpdateCheck: React.FC = () => {
  const [status, setStatus] = useState<UpdateResult | 'checking' | null>(null);
  if (!canCheckForUpdates()) return null;

  const check = async () => {
    setStatus('checking');
    setStatus(await checkForUpdate().catch((): UpdateResult => 'offline'));
  };

  return (
    <>
      <h3 className="mt-6 text-lg font-bold text-gray-700">🔄 Updates</h3>
      <p className="text-sm text-gray-500">Bday Bash works offline and never updates by itself. To get the newest version, connect to the internet and tap:</p>
      <button
        type="button"
        onClick={check}
        disabled={status === 'checking' || status === 'updating'}
        className="mt-2 rounded-full bg-violet-100 px-5 py-2 font-bold text-violet-700 active:scale-95 disabled:opacity-60"
      >
        Check for updates
      </button>
      {status && (
        <p className="mt-2 text-sm font-semibold text-gray-600" role="status">
          {MESSAGES[status]}
        </p>
      )}
    </>
  );
};

export default UpdateCheck;
