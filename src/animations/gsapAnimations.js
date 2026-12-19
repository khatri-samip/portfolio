import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
gsap.defaults({ ease: 'power3.out', duration: 1.1 });
// Mobile address bars resize the viewport constantly; don't re-measure for that.
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger, SplitText, useGSAP };

export const media = {
  motion: '(prefers-reduced-motion: no-preference)',
  // Upright tablets count as "mobile" here: they get the stacked, swipeable layout.
  // Keep these in step with the matching breakpoint in global.css.
  desktop:
    '(prefers-reduced-motion: no-preference) and (min-width: 1101px), (prefers-reduced-motion: no-preference) and (min-width: 901px) and (min-aspect-ratio: 1001/1000)',
  mobile:
    '(prefers-reduced-motion: no-preference) and (max-width: 900px), (prefers-reduced-motion: no-preference) and (max-width: 1100px) and (max-aspect-ratio: 1/1)',
  finePointer: '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)',
};

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * House style for headings: lines open out sideways from a squeezed start.
 * Transforms only, so the browser never re-lays-out or redraws the letters.
 */
export function unfurl(lines, { trigger, start = 'top 85%' } = {}) {
  return gsap.fromTo(
    lines,
    { scaleX: 0.45, opacity: 0, transformOrigin: '0% 50%' },
    { scaleX: 1, opacity: 1, duration: 1.6, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger, start } },
  );
}

/** Words ink in one after another, tied to scroll position. */
export function inkWords(target, { start = 'top 78%', end = 'bottom 55%' } = {}) {
  return SplitText.create(target, {
    type: 'words',
    aria: 'none',
    autoSplit: true,
    onSplit: (self) =>
      gsap.fromTo(self.words, { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: target, start, end, scrub: true } }),
  });
}

/** Pulls an element gently toward the pointer. Returns a ref to attach. */
export function useMagnetic(strength = 0.3) {
  const ref = useRef(null);
  useGSAP((context, contextSafe) => {
    const el = ref.current;
    if (!el || !window.matchMedia(media.finePointer).matches) return undefined;
    const x = gsap.quickTo(el, 'x', { duration: 0.5 });
    const y = gsap.quickTo(el, 'y', { duration: 0.5 });
    const move = contextSafe((e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * strength);
      y((e.clientY - r.top - r.height / 2) * strength);
    });
    const leave = contextSafe(() => gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' }));
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  });
  return ref;
}
