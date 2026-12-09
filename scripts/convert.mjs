// One-off converter: turns the original single-file site (../al-aslak-original/index.html)
// into React components so every word, link and image is kept exactly.
//   node scripts/convert.mjs
// Outputs:
//   index.html                 original <head> (paths made absolute) + React root + static Netlify form
//   src/sections/*.jsx         one component per top-level block of the old page
//   src/sections/home/*.jsx    one component per home-page section
//   src/sections/manifest.js   list of generated components
//   public/legacy.js           the original page scripts, run once after React mounts
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { parse } from 'node-html-parser';

const SRC = new URL('../../al-aslak-original/index.html', import.meta.url);
const ROOT = new URL('../', import.meta.url);
const html = readFileSync(SRC, 'utf8');

/* ---------- head ---------- */
const head = html.slice(html.indexOf('<head>') + 6, html.indexOf('</head>'))
  .replace(/url\((['"]?)(img|fonts)\//g, 'url($1/$2/')
  .replace(/href="(img|fonts)\//g, 'href="/$1/');

/* ---------- body ---------- */
const bodyHtml = html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>'));
const body = parse(bodyHtml, { comment: false, blockTextElements: { script: true, style: true } });
const app = body.querySelector('#app');

const scripts = [];
// scripts outside #app (after it) are collected too
for (const s of body.querySelectorAll('script')) scripts.push(s.rawText.trim());

const ATTR = {
  class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength',
  minlength: 'minLength', autocomplete: 'autoComplete', autofocus: 'autoFocus', fetchpriority: 'fetchPriority',
  crossorigin: 'crossOrigin', srcset: 'srcSet', colspan: 'colSpan', rowspan: 'rowSpan', enctype: 'encType',
  novalidate: 'noValidate', 'accept-charset': 'acceptCharset', inputmode: 'inputMode', enterkeyhint: 'enterKeyHint',
  spellcheck: 'spellCheck', playsinline: 'playsInline', referrerpolicy: 'referrerPolicy', datetime: 'dateTime',
  viewbox: 'viewBox', 'stroke-width': 'strokeWidth', 'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin', 'fill-rule': 'fillRule', 'clip-rule': 'clipRule',
  'stroke-dasharray': 'strokeDasharray', 'stroke-dashoffset': 'strokeDashoffset',
  'stroke-miterlimit': 'strokeMiterlimit', 'stop-color': 'stopColor', 'stop-opacity': 'stopOpacity',
  'fill-opacity': 'fillOpacity', 'stroke-opacity': 'strokeOpacity', 'font-size': 'fontSize',
  'font-weight': 'fontWeight', 'text-anchor': 'textAnchor', 'xlink:href': 'xlinkHref',
};
const BOOL = new Set(['hidden', 'open', 'required', 'disabled', 'async', 'defer', 'multiple', 'autofocus', 'novalidate', 'download', 'muted', 'loop', 'autoplay', 'playsinline']);
const VOID = new Set(['img', 'input', 'br', 'hr', 'meta', 'link', 'source', 'area', 'col', 'wbr', 'track', 'embed']);

const camel = s => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
function styleObj(str) {
  const parts = str.split(';').map(s => s.trim()).filter(Boolean);
  const o = parts.map(p => {
    const i = p.indexOf(':');
    const k = p.slice(0, i).trim(), v = p.slice(i + 1).trim();
    const key = k.startsWith('--') ? JSON.stringify(k) : camel(k);
    return `${key}: ${JSON.stringify(v)}`;
  });
  return `{{${o.join(', ')}}}`;
}

function attrs(el) {
  const out = [];
  const raw = el.rawAttrs;
  // keep attribute order as written
  const names = [...raw.matchAll(/([^\s=]+)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?/g)].map(m => m[1]);
  const tag = el.rawTagName.toLowerCase();
  for (const name of names) {
    const lower = name.toLowerCase();
    let v = el.getAttribute(name);
    if (v === undefined) v = '';
    if (lower === 'style') { out.push(`style=${styleObj(v)}`); continue; }
    let key = ATTR[lower] || name;
    if (tag === 'svg' && lower === 'viewbox') key = 'viewBox';
    if ((tag === 'input' && lower === 'value')) key = 'defaultValue';
    if (BOOL.has(lower) && v === '') { out.push(`${key}={true}`); continue; }
    // plain JSX string when safe, JS string expression otherwise (JSX strings decode entities and have no escapes)
    out.push(/^[^"\\&{}\n]*$/.test(v) ? `${key}="${v}"` : `${key}={${JSON.stringify(v)}}`);
  }
  return out.length ? ' ' + out.join(' ') : '';
}

function jsx(node, depth = 0) {
  if (node.nodeType === 3) {
    const t = node.text; // decoded
    if (!t) return '';
    return `{${JSON.stringify(t)}}`;
  }
  if (node.nodeType !== 1) return '';
  const tag = node.rawTagName;
  if (!tag || tag.toLowerCase() === 'script') return '';
  const lower = tag.toLowerCase();
  if (lower === 'textarea') {
    const txt = node.text;
    return `<textarea${attrs(node)}${txt ? ` defaultValue={${JSON.stringify(txt)}}` : ''} />`;
  }
  const kids = node.childNodes.map(c => jsx(c, depth + 1)).join('');
  if (VOID.has(lower) || !kids) return `<${tag}${attrs(node)} />`;
  return `<${tag}${attrs(node)}>${kids}</${tag}>`;
}

function component(name, nodes) {
  const body = nodes.map(n => jsx(n)).join('\n');
  return `// Generated from the original index.html by scripts/convert.mjs. Content is kept word for word.\nexport default function ${name}() {\n  return (\n    <>\n${body}\n    </>\n  );\n}\n`;
}

const outDir = new URL('src/sections/', ROOT);
rmSync(outDir, { recursive: true, force: true });
mkdirSync(new URL('home/', outDir), { recursive: true });

const manifest = { shell: [], home: [] };
let n = 0;
const pascal = s => s.replace(/(^|[^a-zA-Z0-9])([a-zA-Z0-9])/g, (_, __, c) => c.toUpperCase()).replace(/^[0-9]/, 'S$&');

for (const child of app.childNodes) {
  if (child.nodeType !== 1) continue;
  const tag = child.rawTagName.toLowerCase();
  if (tag === 'script') continue;
  if (tag === 'main' && child.id === 'home') {
    let k = 0;
    for (const sec of child.childNodes) {
      if (sec.nodeType !== 1 || sec.rawTagName.toLowerCase() === 'script') continue;
      k++;
      const id = sec.id || (sec.classList && [...sec.classList.values()].join('-')) || 'part';
      const name = `H${String(k).padStart(2, '0')}${pascal(id)}`;
      writeFileSync(new URL(`home/${name}.jsx`, outDir), component(name, [sec]));
      manifest.home.push({ name, id: sec.id || '', cls: sec.getAttribute('class') || '' });
    }
    manifest.shell.push({ name: '__HOME__' });
    continue;
  }
  n++;
  const id = child.id || (child.classList && [...child.classList.values()][0]) || tag;
  const name = `B${String(n).padStart(2, '0')}${pascal(id)}`;
  writeFileSync(new URL(`${name}.jsx`, outDir), component(name, [child]));
  manifest.shell.push({ name, tag, id: child.id || '', cls: child.getAttribute('class') || '' });
}

const imports = [
  ...manifest.shell.filter(s => s.name !== '__HOME__').map(s => `import ${s.name} from './${s.name}.jsx';`),
  ...manifest.home.map(s => `import ${s.name} from './home/${s.name}.jsx';`),
].join('\n');
writeFileSync(new URL('manifest.js', outDir),
  `// Generated by scripts/convert.mjs\n${imports}\n\nexport const shell = [${manifest.shell.map(s => s.name === '__HOME__' ? `'HOME'` : `{ C: ${s.name}, tag: ${JSON.stringify(s.tag)}, id: ${JSON.stringify(s.id)}, cls: ${JSON.stringify(s.cls)} }`).join(',\n  ')}];\n\nexport const home = [${manifest.home.map(s => `{ C: ${s.name}, id: ${JSON.stringify(s.id)}, cls: ${JSON.stringify(s.cls)} }`).join(',\n  ')}];\n`);

/* ---------- legacy scripts ---------- */
writeFileSync(new URL('public/legacy.js', ROOT),
  '/* The original site behaviour (slides, story scroll, filters, sub-pages, language, dark mode, lightbox, form, areas).\n   Copied unchanged from the old index.html by scripts/convert.mjs and started once React has rendered the page. */\n' +
  scripts.map((s, i) => `/* ---- script ${i + 1} ---- */\n${s}\n`).join('\n'));

/* ---------- the enquiry form reaches Netlify through the pre-rendered HTML (scripts/prerender.mjs) ---------- */
const form = app.querySelector('form[data-netlify]');
const fields = form ? form.querySelectorAll('input[name],select[name],textarea[name]').map(f => f.getAttribute('name')) : [];
const netlifyForm = form ? `<form name="${form.getAttribute('name')}" data-netlify="true" netlify-honeypot="bot-field" hidden>${[...new Set(fields)].filter(f => f !== 'form-name').map(f => `<input name="${f}">`).join('')}</form>` : '';

writeFileSync(new URL('index.html', ROOT),
  `<!doctype html>\n<html lang="en">\n<head>${head}</head>\n<body>\n<div id="root"></div>\n<script type="module" src="/src/main.jsx"></script>\n</body>\n</html>\n`);

console.log('shell:', manifest.shell.map(s => s.name).join(', '));
console.log('home :', manifest.home.map(s => s.name).join(', '));
console.log('scripts:', scripts.length, 'netlify fields:', fields.join(','));
