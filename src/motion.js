import { useEffect } from 'react';
import { animate, inView, scroll, stagger } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1];

// Card groups slide up one after another as they scroll into view. Headings and text are not animated:
// they are on screen as soon as the page is, so nothing waits on a script to become readable.
const GROUPS = ['.qjgrid', '.steps', '.catgrid', '.wl-cards', '.lc-prom', '.acts'];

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
  root.querySelectorAll(GROUPS.join(',')).forEach((group) => {
    if (done.has(group) || !belowFold(group)) return;
    done.add(group);
    const items = [...group.children].filter((c) => !done.has(c));
    if (!items.length) return;
    // Cards stay visible until they are about to scroll in, so a page that never scrolls (print, capture,
    // a stalled script) still shows everything.
    stops.push(inView(group, () => {
      if (group.getBoundingClientRect().top < window.innerHeight) return;
      items.forEach((c) => { c.style.opacity = '0'; c.style.translate = '0px 28px'; });
    }, { margin: '0px 0px 400px 0px' }));
    stops.push(inView(group, () => {
      animate(items, { opacity: 1, translate: '0px 0px' }, {
        duration: 0.75, ease: EASE, delay: stagger(Math.min(0.08, 0.6 / items.length)),
      });
    }, { margin: '0px 0px -8% 0px' }));
  });

  // Design photos: a soft zoom-out as each one appears.
  root.querySelectorAll('#grid img, .gsec img').forEach((el) => {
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
