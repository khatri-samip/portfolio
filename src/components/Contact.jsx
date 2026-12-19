import { useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { gsap, media, SplitText, useGSAP, useMagnetic } from '../animations/gsapAnimations';
import { profile, socials } from '../data/profile';
import WorldClocks from './WorldClocks';

export default function Contact() {
  const root = useRef(null);
  const magnet = useMagnetic(0.12);
  const [status, setStatus] = useState('idle');

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(media.motion, () => {
        // Sunrise: the section is uncovered by a disc coming up over the fold.
        // Its final radius is measured, so it always clears the furthest corner.
        const reach = () => {
          const { offsetWidth: w, offsetHeight: h } = root.current;
          return Math.ceil(Math.hypot(w / 2, Math.max(h, window.innerHeight) - window.innerHeight * 0.3)) + 40;
        };
        gsap.fromTo(
          '.contact__sun',
          { clipPath: 'circle(0px at 50% 46vh)' },
          { clipPath: () => `circle(${reach()}px at 50% 46vh)`, ease: 'power2.in', scrollTrigger: { trigger: root.current, start: 'top 90%', end: 'top top', scrub: true, invalidateOnRefresh: true } },
        );
        SplitText.create('.contact__title', {
          type: 'words',
          mask: 'words',
          wordsClass: 'word',
          autoSplit: true,
          onSplit: (self) => gsap.from(self.words, { yPercent: 135, stagger: 0.07, ease: 'expo.out', duration: 1.5, scrollTrigger: { trigger: root.current, start: 'top 35%' } }),
        });
      });
    },
    { scope: root },
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
    setTimeout(() => setStatus('idle'), 2400);
  };
  const copyLabel = { idle: 'Copy address', copied: 'Copied', failed: 'Copying was blocked. Select the address above.' }[status];

  return (
    <section className="contact" id="contact" ref={root} data-theme="light" tabIndex={-1} aria-labelledby="contact-title">
      <div className="contact__sun">
        <h2 className="contact__title" id="contact-title">Got something worth building?</h2>
        <div className="contact__body">
          <div className="contact__reach">
            <p className="contact__lead">Tell me what it has to do and who it’s for. A rough idea is a perfectly good place to start.</p>
            <div className="contact__mail" ref={magnet}>
              <a href={`mailto:${profile.email}`}>{profile.email.split('@')[0]}<wbr />@{profile.email.split('@')[1]}</a>
            </div>
            <button className="contact__copy" type="button" onClick={copy} aria-live="polite">
              {status === 'copied' ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />} {copyLabel}
            </button>
            <ul className="contact__social">
              {socials.map((s) => (
                <li key={s.label}><a href={s.url} target="_blank" rel="noreferrer">{s.label} <ArrowUpRight size={18} aria-hidden="true" /></a></li>
              ))}
            </ul>
          </div>
          <WorldClocks />
        </div>
      </div>
    </section>
  );
}
