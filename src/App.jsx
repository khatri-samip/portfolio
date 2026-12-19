import { useCallback, useEffect, useState } from 'react';
import Lenis from 'lenis';
import { gsap, prefersReducedMotion, ScrollTrigger } from './animations/gsapAnimations';
import { lockScroll, setLenis } from './lib/navigation';
import { syncTheme } from './lib/theme';
import Preloader from './components/Preloader';
import Cursor from './components/Cursor';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Philosophy from './components/Philosophy';
import Contact from './components/Contact';
import Footer from './components/Footer';

const LONGEST_WAIT = 4000;

export default function App() {
  const [loaded, setLoaded] = useState({ fonts: false, scene: false });
  const [started, setStarted] = useState(false);

  const sceneReady = useCallback(() => setLoaded((l) => (l.scene ? l : { ...l, scene: true })), []);
  const begin = useCallback(() => setStarted(true), []);

  useEffect(() => {
    document.fonts.ready.then(() => setLoaded((l) => ({ ...l, fonts: true })));
    // Never hold the content hostage to a slow connection.
    const id = setTimeout(() => setLoaded({ fonts: true, scene: true }), LONGEST_WAIT);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    let lenis;
    let raf;
    if (!prefersReducedMotion()) {
      lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.9 });
      lenis.on('scroll', ScrollTrigger.update);
      raf = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      setLenis(lenis);
    }
    window.addEventListener('scroll', syncTheme, { passive: true });
    syncTheme();
    return () => {
      window.removeEventListener('scroll', syncTheme);
      if (raf) gsap.ticker.remove(raf);
      lenis?.destroy();
      setLenis(null);
    };
  }, []);

  useEffect(() => {
    lockScroll(!started);
    if (!started) return;
    ScrollTrigger.refresh();
    const id = window.location.hash.slice(1);
    const target = id && document.getElementById(id);
    if (target) window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY);
  }, [started]);

  return (
    <>
      <a className="skip" href="#about">Skip to content</a>
      {!started && <Preloader progress={0.34 + (loaded.fonts ? 0.22 : 0) + (loaded.scene ? 0.44 : 0)} onDone={begin} />}
      <Navbar />
      <main>
        <div className="opening">
          <Hero started={started} onReady={sceneReady} />
          <About />
        </div>
        <Projects />
        <Skills />
        <Philosophy />
        <Contact />
      </main>
      <Footer />
      <div className="wipe" aria-hidden="true"><span /></div>
      <div className="grain" aria-hidden="true" />
      <Cursor />
    </>
  );
}
