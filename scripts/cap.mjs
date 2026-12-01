// Runs the Capacitor CLI (`npx cap …`) with its usage reporting (telemetry) off.
// The CLI only reports from interactive terminals, so marking the run as non-interactive (CI=1)
// keeps it quiet for this project, without changing settings elsewhere on this computer.
// To turn it off for every Capacitor project on this computer too: `npx cap telemetry off`.
import { spawnSync } from 'node:child_process';

const result = spawnSync('npx', ['cap', ...process.argv.slice(2)], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: { ...process.env, CI: '1' },
});
process.exit(result.status ?? 1);
