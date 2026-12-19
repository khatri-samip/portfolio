import { cities } from '../data/profile';
import { timeIn, useNow } from './Clock';

const KTM_OFFSET = 345;

/** Minutes east of UTC for a zone right now, daylight saving included. */
function offsetOf(zone, now) {
  const part = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'longOffset' })
    .formatToParts(now)
    .find((p) => p.type === 'timeZoneName').value;
  const m = part.match(/GMT([+-])(\d+):(\d+)/);
  return m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) : 0;
}

function describe(zone, now) {
  const diff = offsetOf(zone, now) - KTM_OFFSET;
  if (diff === 0) return 'Where I am';
  const h = Math.floor(Math.abs(diff) / 60);
  const m = Math.abs(diff) % 60;
  return `${h}h${m ? ` ${m}m` : ''} ${diff > 0 ? 'ahead' : 'behind'}`;
}

export default function WorldClocks() {
  const now = useNow();
  const minute = Math.floor(now / 60_000) * 60_000;
  return (
    <div className="clocks">
      <h3>When to reach me</h3>
      <p>Nepal sits 45 minutes off the usual hour, so here’s the sum already done.</p>
      <ul>
        {cities.map((c) => (
          <li key={c.zone}>
            <span className="clocks__city">{c.name}</span>
            <time>{timeIn(c.zone, now)}</time>
            <span className="clocks__diff">{describe(c.zone, minute)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
