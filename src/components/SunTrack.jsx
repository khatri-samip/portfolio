import { useMemo } from 'react';
import { RotateCcw } from 'lucide-react';
import { MINUTES_IN_DAY, degrees, formatMinutes, sunAt, sunTimes } from '../lib/sun';

const W = 480;
const H = 96;

/** Today's real path of the sun over Kathmandu, with the sun as a slider handle. */
export default function SunTrack({ minutes, live, onChange, onReset }) {
  const { path, top, horizon, times } = useMemo(() => {
    const samples = Array.from({ length: 97 }, (_, i) => degrees(sunAt(Math.min(i * 15, MINUTES_IN_DAY - 1)).altitude));
    const max = Math.max(...samples);
    const min = Math.min(...samples);
    const toY = (alt) => 12 + ((max - alt) / (max - min)) * (H - 24);
    return {
      path: samples.map((a, i) => `${i ? 'L' : 'M'}${((i / 96) * W).toFixed(1)} ${toY(a).toFixed(1)}`).join(''),
      top: toY,
      horizon: toY(0),
      times: sunTimes(),
    };
  }, []);
  const alt = degrees(sunAt(minutes).altitude);
  const up = alt > -0.833;
  const x = (minutes / MINUTES_IN_DAY) * 100;

  return (
    <div className="track">
      <div className="track__plot" style={{ '--x': `${x}%`, '--y': `${(top(alt) / H) * 100}%` }}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <line x1="0" x2={W} y1={horizon} y2={horizon} />
          <path d={path} />
        </svg>
        <i className={up ? 'track__sun' : 'track__sun is-down'} aria-hidden="true" />
        <input
          type="range"
          min="0"
          max={MINUTES_IN_DAY - 1}
          step="5"
          value={Math.round(minutes)}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label="Time of day in Kathmandu"
          aria-valuetext={`${formatMinutes(minutes)}, sun ${Math.abs(Math.round(alt))} degrees ${up ? 'above' : 'below'} the horizon`}
        />
      </div>
      <div className="track__labels">
        <span>Sunrise {formatMinutes(times.sunrise)}</span>
        {live ? (
          <span>Drag the sun</span>
        ) : (
          <button type="button" onClick={onReset}><RotateCcw size={14} aria-hidden="true" /> {formatMinutes(minutes)}, back to now</button>
        )}
        <span>Sunset {formatMinutes(times.sunset)}</span>
      </div>
    </div>
  );
}
