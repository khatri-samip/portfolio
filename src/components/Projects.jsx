import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap, media, useGSAP } from '../animations/gsapAnimations';
import { projects } from '../data/projects';

const img = (file) => `${import.meta.env.BASE_URL}work/${file}`;

function ProjectFacts({ project }) {
  return (
    <div className="facts">
      <p className="facts__summary">{project.summary}</p>
      <ul className="facts__tech" aria-label="Built with">
        {project.tech.map((t) => <li key={t}>{t}</li>)}
      </ul>
      <p className="facts__links">
        {project.live ? (
          <a href={project.live} target="_blank" rel="noreferrer">Visit the site <ArrowUpRight size={18} aria-hidden="true" /></a>
        ) : (
          <span className="facts__pending">Live link to come</span>
        )}
        {project.repo ? (
          <a href={project.repo} target="_blank" rel="noreferrer">View the code <ArrowUpRight size={18} aria-hidden="true" /></a>
        ) : (
          <span className="facts__pending">Code link to come</span>
        )}
      </p>
    </div>
  );
}

/** Rides sideways. On touch screens it becomes a native swipe. */
function Motohub() {
  const root = useRef(null);
  const track = useRef(null);
  const p = projects.motohub;
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(media.desktop, () => {
        const distance = () => track.current.scrollWidth - window.innerWidth;
        const ride = gsap.to(track.current, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${distance() * 1.15}`, pin: true, scrub: true, invalidateOnRefresh: true },
        });
        gsap.fromTo(
          '.motohub__name',
          { scaleX: 0.4, transformOrigin: '0% 50%' },
          { scaleX: 1, ease: 'power1.out', scrollTrigger: { trigger: root.current, start: 'top 90%', end: 'top top', scrub: true } },
        );
        gsap.utils.toArray('.motohub__frame').forEach((frame) => {
          gsap.fromTo(
            frame.querySelector('.motohub__shot'),
            { clipPath: 'inset(0% 100% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out', scrollTrigger: { trigger: frame, containerAnimation: ride, start: 'left 96%', end: 'left 48%', scrub: true } },
          );
          gsap.fromTo(
            frame.querySelector('img'),
            { xPercent: 12 },
            { xPercent: 0, ease: 'none', scrollTrigger: { trigger: frame, containerAnimation: ride, start: 'left right', end: 'left 50%', scrub: true } },
          );
        });
      });
    },
    { scope: root },
  );
  return (
    <article className="motohub" ref={root} data-theme="light" aria-labelledby="motohub-title">
      <div className="motohub__track" ref={track}>
        <div className="motohub__intro">
          <h3 className="motohub__name" id="motohub-title">Motohub</h3>
          <ProjectFacts project={p} />
        </div>
        {p.frames.map((f) => (
          <figure className={`motohub__frame is-${f.size}`} key={f.src}>
            <div className="motohub__shot"><img src={img(f.src)} width={f.w} height={f.h} alt={f.alt} loading="lazy" decoding="async" /></div>
            <figcaption>{f.caption}</figcaption>
          </figure>
        ))}
      </div>
    </article>
  );
}

/** A long menu, read top to bottom on two screens at once. */
function Peacock() {
  const root = useRef(null);
  const p = projects.peacock;
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ desktop: media.desktop, mobile: media.mobile }, (ctx) => {
        const { desktop } = ctx.conditions;
        const run = (frame) => {
          const image = frame.querySelector('img');
          return () => -(image.offsetHeight - frame.clientHeight);
        };
        const [wide, phone] = gsap.utils.toArray('.peacock__screen');
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: desktop
            ? { trigger: root.current, start: 'top top', end: '+=260%', pin: true, scrub: true, invalidateOnRefresh: true }
            : { trigger: '.peacock__screens', start: 'top 75%', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
        });
        tl.to(wide.querySelector('img'), { y: run(wide), duration: 1 }, 0).to(phone.querySelector('img'), { y: run(phone), duration: 1 }, 0);
        gsap.fromTo(phone, { yPercent: 30 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top top', scrub: true } });
      });
    },
    { scope: root },
  );
  return (
    <article className="peacock" ref={root} data-theme="light" aria-labelledby="peacock-title">
      <div className="peacock__text">
        <h3 className="peacock__name" id="peacock-title">Peacock Cafe</h3>
        <ProjectFacts project={p} />
      </div>
      <div className="peacock__screens">
        <div className="peacock__screen is-wide"><img src={img('peacock-full.webp')} width="1200" height="3000" loading="lazy" decoding="async" alt="Peacock Cafe website on a desktop screen: a searchable menu with categories down the left" /></div>
        <div className="peacock__screen is-phone"><img src={img('peacock-mobile.webp')} width="480" height="4103" loading="lazy" decoding="async" alt="The same menu on a phone, in a single column" /></div>
      </div>
    </article>
  );
}

export default function Projects() {
  const root = useRef(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(media.motion, () => {
        gsap.fromTo(
          '.work__title span',
          { scaleX: 0.35, transformOrigin: '0% 50%' },
          { scaleX: 1, ease: 'power1.out', stagger: 0.12, scrollTrigger: { trigger: '.work__title', start: 'top 100%', end: 'top 30%', scrub: true } },
        );
      });
    },
    { scope: root },
  );
  return (
    <section className="work" id="work" ref={root} data-theme="dark" tabIndex={-1} aria-labelledby="work-title">
      <header className="work__head">
        <h2 className="work__title" id="work-title"><span>Selected </span><span>projects</span></h2>
        <p>A motorcycle rental shop and a cafe. Two websites with two different jobs to do.</p>
      </header>
      <Motohub />
      <Peacock />
    </section>
  );
}
