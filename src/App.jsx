import { useEffect, useRef } from 'react';
import { MotionConfig, useScroll, useMotionValueEvent } from 'framer-motion';
import { shell, home } from './sections/manifest.js';
import { useScrollMotion } from './motion.js';

function useHeaderState() {
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => {
    const root = document.documentElement;
    root.classList.toggle('xp-scrolled', y > 40);
  });
}

export default function App() {
  const appRef = useRef(null);
  useHeaderState();
  useScrollMotion(appRef);

  // Start the original site scripts once React has put the page on screen.
  useEffect(() => {
    if (window.__alaslakLegacy) return;
    window.__alaslakLegacy = true;
    const s = document.createElement('script');
    s.src = '/legacy.js';
    s.onload = () => {
      window.__alaslakReady = true;
      window.dispatchEvent(new Event('alaslak:ready'));
    };
    document.body.appendChild(s);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div id="app" data-lang="en" ref={appRef}>
        {shell.map((b, i) =>
          b === 'HOME' ? (
            <main id="home" key="home">
              {home.map(({ C, id }, k) => <C key={id || k} />)}
            </main>
          ) : (
            <b.C key={b.id || i} />
          )
        )}
      </div>
    </MotionConfig>
  );
}

