import { useEffect } from 'react';
import { animate, inView, scroll, stagger } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1];

// Things that fade/slide up as they scroll into view. Items inside one group come in one after another.
const SINGLE = [
  '.head', '.hw-head', '.wl-text', '.wl-price', '.lc-intro', '.lc-sub', '.fq-side', '.asearch',
  '.enqform', '.more', '.catdl .head', '.sphero .wrap > *', '.helpband .wrap > *', '.ctaband .wrap > *',
  '.wl-cards-h', '.why-head',
];
const GROUPS = [
  '.wl-chips', '.lc-three', '.lc-prom', '.qjgrid', '.steps', '.catgrid', '.agroups', '.fq-list',
  '.lines', '.acts', '.icons', '.codes', '.filters', '.fgrid', '.wl-cards', '.why-grid',
];

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function belowFold(el) {
  const r = el.getBoundingClientRect();
  return r.height > 0 && r.top > window.innerHeight * 0.92;
}

function setupReveals(root, stops) {
  const done = new WeakSet();
  // the old page faded some blocks in with CSS; Framer Motion does it now
  root.querySelectorAll('.rv').forEach((e) => { e.classList.remove('rv'); e.style.transitionDelay = ''; });

  // Reveals move elements with the CSS `translate` property, not `transform`, so the cards' CSS hover lift
  // (which uses transform) keeps working after they have slid in.
  root.querySelectorAll(SINGLE.join(',')).forEach((el) => {
    if (done.has(el) || el.closest('.hs') || !belowFold(el)) return;
    done.add(el);
    el.style.opacity = '0';
    el.style.translate = '0px 32px';
    stops.push(inView(el, () => {
      animate(el, { opacity: 1, translate: '0px 0px' }, { duration: 0.9, ease: EASE });
    }, { margin: '0px 0px -10% 0px' }));
  });

  root.querySelectorAll(GROUPS.join(',')).forEach((group) => {
    if (done.has(group) || !belowFold(group)) return;
    done.add(group);
    const items = [...group.children].filter((c) => !done.has(c));
    if (!items.length) return;
    items.forEach((c) => { c.style.opacity = '0'; c.style.translate = '0px 28px'; });
    stops.push(inView(group, () => {
      animate(items, { opacity: 1, translate: '0px 0px' }, {
        duration: 0.75, ease: EASE, delay: stagger(Math.min(0.08, 0.6 / items.length)),
      });
    }, { margin: '0px 0px -8% 0px' }));
  });

  // Design photos: a soft zoom-out as each one appears.
  root.querySelectorAll('#grid img, .gsec img, .st-media, .catcover img, .wl-price').forEach((el) => {
    if (!belowFold(el) || el.dataset.xpZoom) return;
    el.dataset.xpZoom = '1';
    if (el.tagName === 'IMG') {
      el.style.transform = 'scale(1.12)';
      stops.push(inView(el, () => {
        animate(el, { transform: 'scale(1)' }, { duration: 1.4, ease: EASE });
      }));
    }
  });
}

function setupParallax(root, stops) {
  const hero = root.querySelector('.hs');
  if (hero) {
    const slides = hero.querySelector('.hs-slides');
    const content = hero.querySelector('.hs-content');
    if (slides) stops.push(scroll(
      animate(slides, { transform: ['translateY(0px) scale(1)', 'translateY(22%) scale(1.12)'] }, { ease: 'linear' }),
      { target: hero, offset: ['start start', 'end start'] },
    ));
    if (content) stops.push(scroll(
      animate(content, { opacity: [1, 0], transform: ['translateY(0px)', 'translateY(-90px)'] }, { ease: 'linear' }),
      { target: hero, offset: ['start start', 'end start'] },
    ));
  }

  // Big section headings drift a little slower than the page.
  root.querySelectorAll('#home > section:not(.hs) h2').forEach((h) => {
    stops.push(scroll(
      animate(h, { transform: ['translateY(24px)', 'translateY(-24px)'] }, { ease: 'linear' }),
      { target: h, offset: ['start end', 'end start'] },
    ));
  });

  // Catalog covers tilt in as they pass.
  root.querySelectorAll('.catcover').forEach((c, i) => {
    stops.push(scroll(
      animate(c, { transform: [`rotate(${i % 2 ? 4 : -4}deg) translateY(40px)`, 'rotate(0deg) translateY(0px)'] }, { ease: 'linear' }),
      { target: c, offset: ['start end', 'center center'] },
    ));
  });
}

export function useScrollMotion(rootRef) {
  useEffect(() => {
    const stops = [];
    let started = false;
    const start = () => {
      if (started || reduced() || !rootRef.current) return;
      started = true;
      // let the old scripts finish building the design grids first
      requestAnimationFrame(() => {
        setupParallax(rootRef.current, stops);
        setupReveals(rootRef.current, stops);
      });
    };
    window.addEventListener('alaslak:ready', start);
    if (window.__alaslakReady) start();
    return () => {
      window.removeEventListener('alaslak:ready', start);
      stops.forEach((s) => typeof s === 'function' && s());
    };
  }, [rootRef]);
}
