import { useEffect, useState } from 'react';

/** Re-renders once a second, in step with the wall clock. */
export function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    let id;
    const tick = () => {
      setNow(Date.now());
      id = setTimeout(tick, 1000 - (Date.now() % 1000));
    };
    tick();
    return () => clearTimeout(id);
  }, []);
  return now;
}

const formatters = new Map();
export function timeIn(zone, now, seconds = true) {
  const key = zone + seconds;
  if (!formatters.has(key)) {
    formatters.set(
      key,
      new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', second: seconds ? '2-digit' : undefined }),
    );
  }
  return formatters.get(key).format(now);
}

export default function Clock({ zone = 'Asia/Kathmandu', seconds = true }) {
  const now = useNow();
  return <time className="clock">{timeIn(zone, now, seconds)}</time>;
}
