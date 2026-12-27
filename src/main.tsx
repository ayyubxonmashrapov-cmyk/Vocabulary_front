import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { installAuthBridge } from './app/auth-bridge';
import { installOfflineInvalidation } from './features/offline/store';
import './styles/index.css';

installAuthBridge();
installOfflineInvalidation();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
