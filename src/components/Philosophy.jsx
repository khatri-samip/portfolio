import { useRef } from 'react';
import { gsap, media, SplitText, useGSAP } from '../animations/gsapAnimations';
import { principles } from '../data/profile';

export default function Philosophy() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(media.motion, () => {
        const stage = root.current.querySelector('.approach__stage');
        stage.classList.add('is-staged');
        const splits = [];
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: stage, start: 'top top', end: '+=380%', pin: true, scrub: true } });

        gsap.utils.toArray('.principle').forEach((el, i, all) => {
          const text = el.querySelector('.principle__text');
          const note = el.querySelector('.principle__note');
          const at = i * 1.6;
          if (i > 0) tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, at);
          if (el.dataset.id === 'balance') {
            // The two sides start out of balance and settle at equal width.
            const [a, b] = el.querySelectorAll('.principle__side');
            tl.fromTo(text, { opacity: 0 }, { opacity: 1, duration: 0.2 }, at)
              .fromTo(a, { scaleX: 1.35, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.8, ease: 'power2.inOut' }, at)
              .fromTo(b, { scaleX: 0.3, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.8, ease: 'power2.inOut' }, at);
          } else {
            const split = SplitText.create(text, { type: 'words,chars', wordsClass: 'word', mask: 'words', aria: 'none' });
            splits.push(split);
            if (i > 0) tl.from(split.chars, { yPercent: 135, stagger: 0.025, duration: 0.35 }, at);
            else {
              // The first line arrives with the section, so it never opens on an empty screen.
              gsap.from(split.words, { yPercent: 135, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: stage, start: 'top 65%', end: 'top top', scrub: true } });
            }
          }
          tl.fromTo(note, { opacity: 0 }, { opacity: 1, duration: 0.25 }, i === 0 ? 0 : at + 0.65);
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
            <p className="principle__note">{p.note}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
