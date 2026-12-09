// Used only at build time: renders the whole page to HTML so search engines and slow phones get the full text at once.
import { renderToString } from 'react-dom/server';
import App from './App.jsx';

export function render() {
  return renderToString(<App />);
}
