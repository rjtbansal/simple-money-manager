import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { loadMonthSettings } from './storage/monthSettings';
import './styles/global.scss';

const monthSettings = loadMonthSettings();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App monthSettings={monthSettings} />
  </StrictMode>,
);
