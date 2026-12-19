import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { gsap, media, prefersReducedMotion, ScrollTrigger, useGSAP, useMagnetic } from '../animations/gsapAnimations';
import { goTo, lockScroll } from '../lib/navigation';
import { profile, sections, socials } from '../data/profile';
import Clock from './Clock';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const panel = useRef(null);
  const button = useRef(null);
  const timeline = useRef(null);
  const name = useRef(null);
  const magnet = useMagnetic(0.35);

  useGSAP(() => {
    timeline.current = gsap
      .timeline({ paused: true })
      .set(panel.current, { visibility: 'visible' })
      .fromTo(panel.current, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'expo.inOut' })
      .fromTo(
        '.menu__link span',
        { yPercent: 105, fontVariationSettings: '"wdth" 50, "wght" 900' },
        { yPercent: 0, fontVariationSettings: '"wdth" 100, "wght" 900', stagger: 0.05, duration: 0.8, ease: 'expo.out', clearProps: 'fontVariationSettings' },
        0.3,
      )
      .fromTo('.menu__foot', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.6);
  });

  // The name travels to the centre as the hero leaves, arriving with the next section.
  useGSAP(() => {
    const el = name.current;
    const toCentre = () => document.documentElement.clientWidth / 2 - (el.offsetLeft + el.offsetWidth / 2);
    const range = { start: 0, end: () => document.getElementById('top').offsetHeight, invalidateOnRefresh: true };
    const mm = gsap.matchMedia();
    mm.add(media.motion, () => {
      gsap.fromTo(el, { x: 0 }, { x: toCentre, ease: 'sine.inOut', scrollTrigger: { ...range, scrub: true } });
    });
    mm.add('(prefers-reduced-motion: reduce)', () => {
      ScrollTrigger.create({ ...range, onLeave: () => gsap.set(el, { x: toCentre() }), onEnterBack: () => gsap.set(el, { x: 0 }) });
    });
  });

  useEffect(() => {
    const tl = timeline.current;
    if (prefersReducedMotion()) tl.progress(open ? 1 : 0).pause();
    else if (open) tl.timeScale(1).play();
    else tl.timeScale(1.7).reverse();
    document.documentElement.classList.toggle('menu-open', open);
    const main = document.querySelector('main');
    if (main) main.inert = open;
    if (!open) return undefined;
    lockScroll(true);
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      lockScroll(false);
    };
  }, [open]);

  const follow = (e, id, label) => {
    e.preventDefault();
    setOpen(false);
    // Let the menu release its scroll lock first.
    requestAnimationFrame(() => goTo(id, label));
  };

  return (
    <>
    <header className="nav">
      <a className="nav__name" ref={name} href="#top" aria-label={`${profile.name}, back to top`} onClick={(e) => follow(e, 'top', profile.name)}>{profile.name}</a>
      <nav className="nav__links" aria-label="Main">
        {sections.map((s) => (
          <a key={s.id} href={`#${s.id}`} data-text={s.label} onClick={(e) => follow(e, s.id, s.label)}>{s.label}</a>
        ))}
      </nav>
      <div className="nav__toggle" ref={magnet}>
        <button ref={button} type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((v) => !v)}>
          <span className="nav__word">{open ? 'Close' : 'Menu'}</span>
          {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>
    </header>
      {/* Outside the header: the header is colour-inverted, the menu is not. */}
      <div className="menu" id="menu" ref={panel} inert={!open}>
        <nav aria-label="Menu">
          {sections.map((s) => (
            <a className="menu__link" key={s.id} href={`#${s.id}`} onClick={(e) => follow(e, s.id, s.label)}><span>{s.label}</span></a>
          ))}
        </nav>
        <div className="menu__foot">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          {socials.map((s) => <a key={s.label} href={s.url} target="_blank" rel="noreferrer">{s.label}</a>)}
          <p>{profile.location}, <Clock seconds={false} /></p>
        </div>
      </div>
    </>
  );
}
