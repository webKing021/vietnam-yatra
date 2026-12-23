import '@fontsource/shrikhand/gujarati-400.css';
import '@fontsource/shrikhand/latin-400.css';
import '@fontsource/be-vietnam-pro/latin-400.css';
import '@fontsource/be-vietnam-pro/latin-500.css';
import '@fontsource/be-vietnam-pro/latin-600.css';
import '@fontsource/be-vietnam-pro/latin-700.css';
import '@fontsource/be-vietnam-pro/latin-800.css';
import '@fontsource/be-vietnam-pro/vietnamese-400.css';
import '@fontsource/be-vietnam-pro/vietnamese-500.css';
import '@fontsource/be-vietnam-pro/vietnamese-800.css';
import './styles.css';
import { render } from 'preact';
import { App } from './app';
import { startLinks } from './lib/base';
import { startOffline } from './pwa';
import { startRates } from './state/rate';

const root = document.getElementById('app');

if (!root) {
  throw new Error('The #app element is missing from index.html');
}

startLinks();
render(<App />, root);
startOffline();
// Today's exchange rate, when there is internet. Money shows the last one meanwhile.
startRates();
