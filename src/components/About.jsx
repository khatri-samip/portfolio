import { useRef } from 'react';
import { gsap, inkWords, media, SplitText, useGSAP } from '../animations/gsapAnimations';
import { about } from '../data/profile';
import LetterStudy from './LetterStudy';

export default function About() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(media.motion, () => {
        inkWords('.about__statement');
        gsap.utils.toArray('.about__block').forEach((block) => {
          SplitText.create(block.querySelector('p'), {
            type: 'lines',
            mask: 'lines',
            aria: 'none',
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, { yPercent: 105, stagger: 0.06, duration: 1.2, scrollTrigger: { trigger: block, start: 'top 82%' } }),
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <section className="about" id="about" ref={root} data-theme="light" tabIndex={-1} aria-labelledby="about-title">
      <h2 className="sr-only" id="about-title">About</h2>
      <p className="about__statement">{about.statement}</p>
      <div className="about__body">
        <LetterStudy />
        <div className="about__blocks">
          {about.blocks.map((b) => (
            <div className="about__block" key={b.title}>
              <h3>{b.title}</h3>
              <p>{b.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
