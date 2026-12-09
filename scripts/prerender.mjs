// After `vite build`, put the rendered page into dist/index.html (static HTML for search engines).
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const ssrEntry = resolve('node_modules/.prerender/entry-server.js');
const { render } = await import(pathToFileURL(ssrEntry).href);
const file = resolve('dist/index.html');
const html = readFileSync(file, 'utf8');
if (!html.includes('<div id="root"></div>')) throw new Error('root element not found in dist/index.html');
writeFileSync(file, html.replace('<div id="root"></div>', `<div id="root">${render()}</div>`));
console.log('prerendered dist/index.html');
