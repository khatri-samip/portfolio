import { gsap, ScrollTrigger, prefersReducedMotion } from '../animations/gsapAnimations';

let lenis = null;
let busy = false;
export const setLenis = (instance) => {
  lenis = instance;
};
export const lockScroll = (locked) => {
  document.documentElement.classList.toggle('is-locked', locked);
  if (locked) lenis?.stop();
  else lenis?.start();
};

function jump(id) {
  const target = id === 'top' ? null : document.getElementById(id);
  const y = target ? target.getBoundingClientRect().top + window.scrollY : 0;
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo(0, y);
  ScrollTrigger.update();
  window.history.replaceState(null, '', id === 'top' ? window.location.pathname : `#${id}`);
  // Move keyboard and screen reader focus along with the view.
  const focusTarget = target ?? document.getElementById('top');
  focusTarget?.focus({ preventScroll: true });
}

/**
 * Section change: a coloured sheet closes over the page carrying the name of
 * the destination, the page moves underneath, and the sheet lifts away.
 */
export function goTo(id, label) {
  if (busy || (id === 'top' && window.scrollY < 4)) return;
  if (prefersReducedMotion()) {
    jump(id);
    return;
  }
  busy = true;
  const sheet = document.querySelector('.wipe');
  const word = sheet.firstElementChild;
  word.textContent = label;
  gsap
    .timeline({
      defaults: { ease: 'expo.inOut' },
      onComplete: () => {
        busy = false;
        gsap.set(sheet, { autoAlpha: 0 });
      },
    })
    .set(sheet, { autoAlpha: 1 })
    .fromTo(sheet, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8 })
    .fromTo(word, { scaleX: 0.4 }, { scaleX: 1, duration: 0.95 }, 0.1)
    .add(() => jump(id), 0.86)
    .to(sheet, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.85 }, 1.05);
}
