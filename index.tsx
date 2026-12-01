import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/fredoka/400.css';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '@fontsource/fredoka/700.css';
import '@fontsource/patrick-hand/400.css';
import './index.css';
import App from './App';
import { isNativeApp } from './utils/native';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

// Web only: cache the app so it keeps working offline (and can be added to a home screen).
// The Android/iOS apps and TV packages already carry every file inside them.
if (import.meta.env.PROD && import.meta.env.MODE !== 'tv' && 'serviceWorker' in navigator && window.location.protocol === 'https:' && !isNativeApp) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => undefined);
  });
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);