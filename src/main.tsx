import '@fontsource-variable/golos-text/wght.css';
import './styles/globals.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './blocks/App/App';

const el = document.querySelector('#root');
if (el === null) {
  throw new Error('#root не найден');
}

createRoot(el).render(
  <StrictMode>
    <App />
  </StrictMode>
);
