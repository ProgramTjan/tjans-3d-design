import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './i18n';
import { AppShell } from './components/layout/AppShell';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppShell />
  </StrictMode>,
);
