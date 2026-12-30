import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { ShopProvider } from './context/ShopContext.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import './index.css';

function routerBasename() {
  const configured = (import.meta.env.BASE_URL || '/').replace(/\/$/, '') || '/';
  if (configured === '/') return '/';
  const path = window.location.pathname;
  if (path === configured || path.startsWith(configured + '/')) return configured;
  return '/';
}
const basename = routerBasename();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={basename}>
      <ErrorBoundary>
        <ShopProvider>
          <App />
        </ShopProvider>
      </ErrorBoundary>
    </BrowserRouter>
  </StrictMode>
);
