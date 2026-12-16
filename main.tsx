import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './style.css';

// Registra o service worker para habilitar a instalação PWA no Android/Chrome.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.error('Falha ao registrar o service worker do VELTOR:', error);
    });
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
