import { Capacitor } from '@capacitor/core';

/** True inside the Android/iOS app (Capacitor), false in a browser or on a TV. */
export const isNativeApp = Capacitor.isNativePlatform();
