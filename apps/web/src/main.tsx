import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import App from './App.tsx';

function applySystemTheme() {
  console.log('Main', window.matchMedia('(prefers-color-scheme: dark)').matches);
  const prefersDark = window.matchMedia(
    '(prefers-color-scheme: dark)'
  ).matches;

  document.documentElement.dataset.theme = prefersDark
    ? 'dark'
    : 'light';
}

applySystemTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
