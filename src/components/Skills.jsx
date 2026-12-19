import { useRef, useState } from 'react';
import { gsap, media, unfurl, useGSAP } from '../animations/gsapAnimations';
import { builds, skillGroups } from '../data/skills';

const list = new Intl.ListFormat('en-GB', { type: 'conjunction' });

export default function Skills() {
  const root = useRef(null);
  const [active, setActive] = useState(null);
  const build = builds.find((b) => b.name === active);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(media.motion, () => {
        unfurl('.skills__title span', { trigger: '.skills__title' });
        gsap.utils.toArray('.skills__group').forEach((group, i) => {
          gsap.from(group, { x: i % 2 ? 90 : -90, opacity: 0, duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: group, start: 'top 88%' } });
        });
      });
    },
    { scope: root },
  );

  return (
    <section className="skills" id="skills" ref={root} data-theme="dark" tabIndex={-1} aria-labelledby="skills-title">
      <div className="skills__head">
        <h2 className="skills__title" id="skills-title"><span>What I </span><span>build with</span></h2>
        <div className="skills__picker">
          <p id="picker-label">Pick a project to see what went into it.</p>
          <div role="group" aria-labelledby="picker-label">
            {builds.map((b) => (
              <button key={b.name} type="button" aria-pressed={active === b.name} onClick={() => setActive(active === b.name ? null : b.name)}>{b.name}</button>
            ))}
          </div>
        </div>
      </div>
      <div className={build ? 'skills__groups is-filtered' : 'skills__groups'}>
        {skillGroups.map((g) => (
          <div className="skills__group" key={g.name}>
            <h3>{g.name}</h3>
            <ul>
              {g.skills.map((s) => <li key={s} className={build?.uses.includes(s) ? 'is-used' : undefined}>{s}</li>)}
            </ul>
          </div>
        ))}
      </div>
      <p className="skills__result" aria-live="polite">{build ? `${build.name} is built with ${list.format(build.uses)}.` : '\u00a0'}</p>
    </section>
  );
}
