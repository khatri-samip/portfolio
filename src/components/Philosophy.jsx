import { useEffect, useRef, useState } from 'react';
import { gsap, media, SplitText, useGSAP } from '../animations/gsapAnimations';
import { principles } from '../data/profile';

/** How long this page really took to become ready, on this device. */
function useReadyTime() {
  const [seconds, setSeconds] = useState(null);
  useEffect(() => {
    const read = () => {
      const nav = performance.getEntriesByType('navigation')[0];
      if (nav?.domContentLoadedEventEnd) setSeconds((nav.domContentLoadedEventEnd / 1000).toFixed(2));
    };
    if (document.readyState === 'complete') read();
    else window.addEventListener('load', read, { once: true });
    return () => window.removeEventListener('load', read);
  }, []);
  return seconds;
}

export default function Philosophy() {
  const root = useRef(null);
  const ready = useReadyTime();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(media.motion, () => {
        const stage = root.current.querySelector('.approach__stage');
        stage.classList.add('is-staged');
        const splits = [];
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: stage, start: 'top top', end: '+=520%', pin: true, scrub: true } });

        gsap.utils.toArray('.principle').forEach((el, i, all) => {
          const text = el.querySelector('.principle__text');
          const note = el.querySelector('.principle__note');
          const at = i * 1.6;
          tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, at);
          if (el.dataset.id === 'balance') {
            // The two sides start out of balance and settle at equal width.
            const [a, b] = el.querySelectorAll('.principle__side');
            tl.fromTo(text, { opacity: 0 }, { opacity: 1, duration: 0.2 }, at)
              .fromTo(a, { scaleX: 1.35, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.8, ease: 'power2.inOut' }, at)
              .fromTo(b, { scaleX: 0.3, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.8, ease: 'power2.inOut' }, at);
          } else {
            const split = SplitText.create(text, { type: 'words,chars', wordsClass: 'word', mask: i === 2 ? undefined : 'words', aria: 'none' });
            splits.push(split);
            if (i === 2) tl.from(split.words, { x: () => window.innerWidth, stagger: 0.05, duration: 0.6, ease: 'power4.out' }, at);
            else if (i === 3) tl.from(split.chars, { yPercent: 135, stagger: 0.025, duration: 0.35 }, at);
            else tl.from(split.words, { yPercent: 135, stagger: 0.12, duration: 0.5 }, at);
          }
          tl.fromTo(note, { opacity: 0 }, { opacity: 1, duration: 0.25 }, at + 0.65);
          if (i < all.length - 1) tl.to(el, { yPercent: -18, autoAlpha: 0, immediateRender: false, duration: 0.35, ease: 'power2.in' }, at + 1.35);
        });
        tl.to({}, { duration: 0.3 });
        return () => {
          stage.classList.remove('is-staged');
          splits.forEach((s) => s.revert());
        };
      });
    },
    { scope: root },
  );

  return (
    <section className="approach" id="approach" ref={root} data-theme="dark" tabIndex={-1} aria-labelledby="approach-title">
      <h2 className="sr-only" id="approach-title">Development philosophy</h2>
      <div className="approach__stage">
        {principles.map((p) => (
          <div className={`principle is-${p.id}`} data-id={p.id} key={p.id}>
            {p.id === 'balance' ? (
              <p className="principle__text">
                <span className="principle__side">Functionality</span> <span className="principle__mid">matters as much as</span> <span className="principle__side">appearance.</span>
              </p>
            ) : (
              <p className="principle__text">{p.text}</p>
            )}
            <p className="principle__note">
              {p.note}
              {p.id === 'performance' && ready && ` This page was ready in ${ready} seconds on your device.`}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
