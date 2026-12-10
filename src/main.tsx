import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import './index.css';

// Global Client Unhandled Rejection Resilience
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    // Avoid noisy uncaught rejection alerts for benign aborts or network timeouts
    if (event.reason?.name === 'AbortError' || event.reason?.message?.includes('aborted')) {
      event.preventDefault();
      return;
    }
    console.warn('[EAI Platform Client Rejection Caught]:', event.reason?.message || event.reason);
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary fallbackTitle="Educate Africa Institute Platform Recovery">
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
