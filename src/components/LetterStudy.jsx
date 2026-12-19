import { useMemo, useRef } from 'react';
import { gsap, media, useGSAP } from '../animations/gsapAnimations';
import glyphData from '../data/glyphs.json';

const PAD = 110;

/**
 * The S from the hero, drawn twice from the same data: as the coordinates the
 * browser receives, and as the finished letter. Scrolling moves the divide.
 */
export default function LetterStudy() {
  const root = useRef(null);
  const { d, points, handles, box } = useMemo(() => {
    const glyph = glyphData.wide.flatMap((row) => row.glyphs).find((g) => g.char === 'S');
    const cap = glyphData.cap;
    const flip = (y) => cap - y;
    let path = '';
    const on = [];
    const off = [];
    let last = null;
    for (const [op, ...n] of glyph.cmds) {
      if (op === 'Z') {
        path += 'Z';
      } else if (op === 'Q') {
        path += `Q${n[0]} ${flip(n[1])} ${n[2]} ${flip(n[3])}`;
        off.push([last, [n[0], flip(n[1])], [n[2], flip(n[3])]]);
        last = [n[2], flip(n[3])];
        on.push(last);
      } else {
        path += `${op}${n[0]} ${flip(n[1])}`;
        last = [n[0], flip(n[1])];
        on.push(last);
      }
    }
    const xs = on.map((p) => p[0]);
    const ys = on.map((p) => p[1]);
    const x = Math.min(...xs) - PAD;
    const y = Math.min(...ys) - PAD;
    return { d: path, points: on, handles: off, box: [x, y, Math.max(...xs) - x + PAD * 2.4, Math.max(...ys) - y + PAD * 2.4] };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(media.motion, () => {
        // The window slides one way and its contents the other, so the letter holds still.
        gsap
          .timeline({ defaults: { ease: 'none', duration: 1 }, scrollTrigger: { trigger: root.current, start: 'top 75%', end: 'center 45%', scrub: true } })
          .fromTo('.study__window', { x: 0, xPercent: 100 }, { x: 0, xPercent: 0 }, 0)
          .fromTo('.study__ink', { x: 0, xPercent: -100 }, { x: 0, xPercent: 0 }, 0);
      });
    },
    { scope: root },
  );

  return (
    <figure className="study" ref={root}>
      <div className="study__stage">
        <svg viewBox={box.join(' ')} aria-hidden="true" className="study__code">
          {handles.map(([a, c, b], i) => <path key={i} d={`M${a}L${c}L${b}`} className="study__handle" />)}
          <path d={d} className="study__line" />
          {handles.map(([, c], i) => <circle key={i} cx={c[0]} cy={c[1]} r="8" className="study__off" />)}
          {points.map((p, i) => <rect key={i} x={p[0] - 11} y={p[1] - 11} width="22" height="22" className="study__on" />)}
          {points.filter((_, i) => i % 5 === 0).map((p, i) => <text key={i} x={p[0] + 24} y={p[1] - 20}>{p[0]}, {glyphData.cap - p[1]}</text>)}
        </svg>
        <div className="study__window">
          <svg viewBox={box.join(' ')} aria-hidden="true" className="study__ink">
          {Array.from({ length: 24 }, (_, i) => <path key={i} d={d} transform={`translate(${(24 - i) * 6} ${(24 - i) * 6})`} className="study__shade" />)}
          <path d={d} className="study__fill" />
        </svg>
        </div>
      </div>
      <figcaption>The S from the top of this page. {points.length} points to a browser, one letter to you.</figcaption>
    </figure>
  );
}
