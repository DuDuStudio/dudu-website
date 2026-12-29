import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/c1-tokens.css';
import './index.css';
import './styles/swiss-poster.css';
import Router from './Router.jsx';
import { matchWaitlistActionPath } from './gigra/waitlistActionPath.js';
import { readWaitlistUtm } from './gigra/useWaitlistUtm.js';

if (!matchWaitlistActionPath(window.location.pathname)) {
  readWaitlistUtm(window.location.search);
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router />
  </StrictMode>,
);
