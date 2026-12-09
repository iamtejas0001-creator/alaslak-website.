import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import './theme.css';

// No StrictMode: the original page scripts attach once to the rendered DOM and must not run twice.
// The production build ships the page already rendered (scripts/prerender.mjs), so React takes it over in place.
const root = document.getElementById('root');
if (root.hasChildNodes()) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
