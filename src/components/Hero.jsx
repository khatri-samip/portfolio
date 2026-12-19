import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { gsap, prefersReducedMotion, useGSAP } from '../animations/gsapAnimations';
import { MINUTES_IN_DAY, kathmanduMinutes, sunAt, degrees } from '../lib/sun';
import { paletteAt, toCss } from '../lib/palette';
import { syncTheme } from '../lib/theme';
import { goTo } from '../lib/navigation';
import { profile } from '../data/profile';
import Clock from './Clock';
import SunTrack from './SunTrack';

const NARROW = '(max-width: 560px), (max-aspect-ratio: 1/1)';
const NOTES = {
  day: 'These shadows are accurate. They follow the sun over Kathmandu, right now.',
  night: 'The sun is down in Kathmandu, so the light is yours. Move it across the letters.',
  scrub: 'This is how the light falls at that hour today.',
};

export default function Hero({ started, onReady }) {
  const root = useRef(null);
  const canvas = useRef(null);
  const scene = useRef(null);
  const minutesRef = useRef(kathmanduMinutes());
  const liveRef = useRef(true);
  const [minutes, setMinutesState] = useState(minutesRef.current);
  const [live, setLive] = useState(true);
  const [flat, setFlat] = useState(false);
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW).matches);

  const apply = useCallback((value) => {
    const m = ((value % MINUTES_IN_DAY) + MINUTES_IN_DAY) % MINUTES_IN_DAY;
    minutesRef.current = m;
    setMinutesState(m);
    const result = scene.current?.setMinutes(m);
    const palette = result?.palette ?? paletteAt(degrees(sunAt(m).altitude));
    root.current.style.backgroundColor = toCss(palette.ground);
    root.current.dataset.theme = palette.dark ? 'dark' : 'light';
    if (result) {
      const [sx, sy] = result.shadow;
      const length = Math.hypot(sx, sy) || 1;
      const reach = Math.min(length, 2.2) * 7;
      document.documentElement.style.setProperty('--shadow-x', `${((sx / length) * reach).toFixed(1)}px`);
      document.documentElement.style.setProperty('--shadow-y', `${((sy / length) * reach).toFixed(1)}px`);
    }
    syncTheme();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia(NARROW);
    const change = () => setNarrow(mq.matches);
    mq.addEventListener('change', change);
    return () => mq.removeEventListener('change', change);
  }, []);

  // Build the scene. three.js arrives as a separate chunk.
  useEffect(() => {
    let alive = true;
    let observer;
    let tick;
    const still = prefersReducedMotion();
    apply(minutesRef.current);
    import('../lib/SundialScene')
      .then(({ SundialScene }) => {
        if (!alive) return;
        const s = new SundialScene(canvas.current, { narrow });
        scene.current = s;
        if (still || root.current.dataset.risen) s.letters.forEach((l) => (l.rise = 1));
        // The lettering is fitted to the space between the navigation and the text.
        const base = root.current.querySelector('.hero__base');
        const fit = () => s.resize(root.current.clientWidth, root.current.clientHeight, base.offsetTop);
        observer = new ResizeObserver(fit);
        observer.observe(root.current);
        observer.observe(base);
        fit();
        apply(minutesRef.current);
        tick = (time, delta) => {
          if (window.scrollY < window.innerHeight * 1.05) s.tick(still, delta);
        };
        gsap.ticker.add(tick);
      })
      .catch(() => alive && setFlat(true)) // No WebGL: fall back to set type.
      .finally(() => alive && onReady());
    return () => {
      alive = false;
      if (tick) gsap.ticker.remove(tick);
      observer?.disconnect();
      scene.current?.destroy();
      scene.current = null;
    };
  }, [narrow, apply, onReady]);

  // Follow the real clock unless the visitor is holding the sun.
  useEffect(() => {
    const id = setInterval(() => {
      if (liveRef.current && root.current.dataset.risen) apply(kathmanduMinutes());
    }, 15_000);
    return () => clearInterval(id);
  }, [apply]);

  // Opening: the lettering rises out of the ground while six hours of light pass over it.
  const { contextSafe } = useGSAP(
    () => {
      if (!started) return;
      const now = kathmanduMinutes();
      root.current.dataset.risen = 'true';
      if (prefersReducedMotion()) {
        apply(now);
        return;
      }
      const clock = { m: now - 400 };
      const tl = gsap.timeline();
      tl.to(clock, { m: now, duration: 3.2, ease: 'sine.inOut', onUpdate: () => liveRef.current && apply(clock.m) }, 0);
      if (scene.current) tl.to(scene.current.letters, { rise: 1, duration: 2, ease: 'power4.out', stagger: 0.09 }, 0.1);
      tl.fromTo('.hero__row, .hero__flat', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.12 }, 0.9);
    },
    { dependencies: [started], scope: root },
  );

  const scrub = (value) => {
    liveRef.current = false;
    setLive(false);
    apply(value);
  };
  const reset = contextSafe(() => {
    const from = { m: minutesRef.current };
    const now = kathmanduMinutes();
    const finish = () => {
      liveRef.current = true;
      setLive(true);
    };
    if (prefersReducedMotion()) {
      apply(now);
      finish();
      return;
    }
    gsap.to(from, { m: now, duration: 1.2, ease: 'power2.inOut', onUpdate: () => apply(from.m), onComplete: finish });
  });

  const point = (e) => {
    const r = root.current.getBoundingClientRect();
    scene.current?.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
  };

  const isNight = degrees(sunAt(minutes).altitude) < -2.5;
  let note = NOTES.day;
  if (flat) note = '';
  else if (isNight) note = NOTES.night;
  else if (!live) note = NOTES.scrub;

  return (
    <section
      className="hero"
      id="top"
      tabIndex={-1}
      ref={root}
      data-theme="dark"
      onPointerMove={point}
      onPointerDown={point}
      onPointerLeave={() => scene.current?.setPointer(null)}
    >
      <h1 className="sr-only">{profile.name}. {profile.role} in {profile.location}.</h1>
      {flat ? (
        <p className="hero__flat" aria-hidden="true">{profile.heroWords.map((w) => <span key={w}>{w}</span>)}</p>
      ) : (
        <canvas key={narrow ? 'narrow' : 'wide'} ref={canvas} aria-hidden="true" />
      )}
      <div className="hero__base">
        <div className="hero__row hero__intro">
          <p className="hero__lead">{profile.intro}</p>
          <a className="hero__scroll" href="#about" onClick={(e) => { e.preventDefault(); goTo('about', 'About'); }}>
            <ArrowDown size={18} aria-hidden="true" /> Scroll to begin
          </a>
        </div>
        <div className="hero__row hero__sky">
          <div className="hero__place">
            <p>{profile.location}</p>
            <Clock />
          </div>
          <SunTrack minutes={minutes} live={live} onChange={scrub} onReset={reset} />
          <p className="hero__note">{note}</p>
        </div>
      </div>
    </section>
  );
}
