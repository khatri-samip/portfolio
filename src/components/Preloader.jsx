import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../animations/gsapAnimations';
import { profile } from '../data/profile';

/**
 * Tracks work that is really happening (`progress` is 0 to 1). The lettering is
 * the progress bar: it opens from condensed to full width as things arrive.
 */
export default function Preloader({ progress, onDone }) {
  const root = useRef(null);
  const count = useRef(null);
  const name = useRef(null);
  const shown = useRef({ v: 0 });
  const finished = useRef(false);

  useGSAP(
    () => {
      const still = prefersReducedMotion();
      const draw = () => {
        const { v } = shown.current;
        count.current.textContent = `${Math.round(v * 100)}%`;
        if (still) return;
        name.current.style.transform = `scaleX(${0.3 + v * 0.7})`;
      };
      gsap.to(shown.current, {
        v: progress,
        duration: still ? 0.2 : 0.75,
        ease: 'power2.inOut',
        overwrite: true,
        onUpdate: draw,
        onComplete: () => {
          if (progress < 1 || finished.current) return;
          finished.current = true;
          if (still) {
            onDone();
            return;
          }
          gsap
            .timeline({ onComplete: onDone })
            .to(root.current, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.8, ease: 'expo.inOut' })
            .to(name.current, { opacity: 0, duration: 0.5, ease: 'power2.in' }, 0);
        },
      });
    },
    { dependencies: [progress] },
  );

  return (
    <div className="preloader" ref={root} role="progressbar" aria-label="Loading" aria-valuenow={Math.round(progress * 100)} aria-valuemin="0" aria-valuemax="100">
      <p className="preloader__name" ref={name} aria-hidden="true">{profile.name}</p>
      <p className="preloader__count" ref={count} aria-hidden="true">0%</p>
    </div>
  );
}
