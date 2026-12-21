import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/unbounded';
import '@fontsource-variable/manrope';
import '@fontsource/jetbrains-mono/latin-400.css';
import './styles/index.css';
import App from './App';

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);

// Development handle for scripted checks; stripped from production builds.
if (import.meta.env.DEV) {
  Promise.all([import('./lib/rig'), import('./lib/scroll'), import('./store/useStore'), import('./data/shots'), import('./ui/actions')])
    .then(([r, s, st, sh, a]) => { window.__kourix = { rig: r.rig, ...s, useStore: st.useStore, ...sh, ...a }; });
}
