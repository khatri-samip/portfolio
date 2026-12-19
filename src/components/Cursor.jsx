import { useRef } from 'react';
import { gsap, media, useGSAP } from '../animations/gsapAnimations';

/**
 * A small sun that casts a shadow in the same direction as the hero lettering.
 * Over links it opens into a ring; over anything with data-cursor it says
 * what a click will do.
 */
export default function Cursor() {
  const ref = useRef(null);
  const label = useRef(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(media.finePointer, () => {
      const el = ref.current;
      const root = document.documentElement;
      root.classList.add('has-cursor');
      const x = gsap.quickTo(el, 'x', { duration: 0.14, ease: 'power2.out' });
      const y = gsap.quickTo(el, 'y', { duration: 0.14, ease: 'power2.out' });
      let seen = false;
      const move = (e) => {
        if (!seen) {
          gsap.set(el, { x: e.clientX, y: e.clientY });
          seen = true;
        }
        el.classList.add('is-visible');
        x(e.clientX);
        y(e.clientY);
        const hit = e.target.closest?.('a, button, input, [data-cursor]');
        const text = e.target.closest?.('[data-cursor]')?.dataset.cursor ?? '';
        el.classList.toggle('is-link', Boolean(hit) && !text);
        el.classList.toggle('is-label', Boolean(text));
        if (text && label.current.textContent !== text) label.current.textContent = text;
      };
      const down = () => el.classList.add('is-down');
      const up = () => el.classList.remove('is-down');
      const leave = () => el.classList.remove('is-visible');
      window.addEventListener('pointermove', move, { passive: true });
      window.addEventListener('pointerdown', down);
      window.addEventListener('pointerup', up);
      root.addEventListener('pointerleave', leave);
      return () => {
        root.classList.remove('has-cursor');
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerdown', down);
        window.removeEventListener('pointerup', up);
        root.removeEventListener('pointerleave', leave);
      };
    });
  });

  return (
    <div className="cursor" ref={ref} aria-hidden="true">
      <i className="cursor__shadow" />
      <i className="cursor__disc"><span ref={label} /></i>
    </div>
  );
}
