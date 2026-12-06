import { createRoot } from 'react-dom/client';
import '@fontsource/nunito/cyrillic-700.css';
import '@fontsource/nunito/cyrillic-800.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import './styles.css';
import { App } from './App.jsx';
import { V2App } from './v2/V2App.jsx';
import './v2/v2.css';
import { warmupVoices } from './speech.js';

warmupVoices();
const oldApp = /^\/(parent|play|old)(\/|$)/.test(window.location.pathname);
createRoot(document.getElementById('root')).render(oldApp ? <App /> : <V2App />);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
