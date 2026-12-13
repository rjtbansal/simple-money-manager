import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { loadMonthSettings } from './months';
import './styles.css';

const monthSettings = loadMonthSettings();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App monthSettings={monthSettings} />
  </StrictMode>,
);
