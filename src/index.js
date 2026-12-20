import React, { lazy, Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import Demo from './demo/Demo';
import reportWebVitals from './reportWebVitals';

// Loading the live module initializes Redux from the account cookies and localStorage.
// Keep it out of the demo, even if the visitor has a signed-in tab.
const offline = window.location.pathname === '/' && new URLSearchParams(window.location.search).has('offline');
const LiveApp = lazy(() => import('./LiveApp'));
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <Suspense fallback={<p role="status">Đang mở Trustify…</p>}>
      {offline ? <Demo /> : <LiveApp />}
    </Suspense>
  </React.StrictMode>,
);
reportWebVitals();
