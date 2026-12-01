import type { CapacitorConfig } from '@capacitor/cli';

/** The Android and iOS apps wrap the built web app (dist/) so it works offline, without a browser. */
const config: CapacitorConfig = {
  appId: 'in.kprsnt.bdaybash',
  appName: 'Bday Bash',
  webDir: 'dist',
  android: {
    backgroundColor: '#FBCFE8',
  },
};

export default config;
