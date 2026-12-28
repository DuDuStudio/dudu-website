import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/c1-tokens.css';
import './index.css';
import './styles/swiss-poster.css';
import Router from './Router.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router />
  </StrictMode>,
);
