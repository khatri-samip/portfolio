// Solar position over Kathmandu. Standard low-precision formulas, good to a
// fraction of a degree, which is far finer than anyone can read off a shadow.
const LAT = 27.7172;
const LON = 85.324;
const RAD = Math.PI / 180;
const DAY = 86_400_000;
const OFFSET = (5 * 60 + 45) * 60_000; // Nepal is UTC+5:45, with no daylight saving.

export const MINUTES_IN_DAY = 1440;

/** Minutes since midnight in Kathmandu. */
export function kathmanduMinutes(now = Date.now()) {
  return ((now + OFFSET) % DAY) / 60_000;
}

/** Timestamp for a given minute of today's date in Kathmandu. */
function atMinute(minutes, now = Date.now()) {
  return Math.floor((now + OFFSET) / DAY) * DAY - OFFSET + minutes * 60_000;
}

/** Altitude above the horizon and azimuth clockwise from north, in radians. */
export function sunAt(minutes) {
  const d = atMinute(minutes) / DAY - 0.5 + 2440588 - 2451545;
  const M = RAD * (357.5291 + 0.98560028 * d);
  const C = RAD * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
  const L = M + C + RAD * 102.9372 + Math.PI;
  const e = RAD * 23.4397;
  const dec = Math.asin(Math.sin(L) * Math.sin(e));
  const ra = Math.atan2(Math.sin(L) * Math.cos(e), Math.cos(L));
  const H = RAD * (280.16 + 360.9856235 * d) + RAD * LON - ra;
  const phi = RAD * LAT;
  return {
    altitude: Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H)),
    azimuth: Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(dec) * Math.cos(phi)) + Math.PI,
  };
}

export const degrees = (r) => r / RAD;

const HORIZON = -0.833; // Accounts for refraction and the sun's own radius.

/** Today's sunrise and sunset, in Kathmandu minutes. */
export function sunTimes() {
  const up = (m) => degrees(sunAt(m).altitude) > HORIZON;
  let sunrise = 0;
  let sunset = 0;
  for (let m = 1; m < MINUTES_IN_DAY; m++) {
    if (up(m) && !up(m - 1)) sunrise = m;
    if (!up(m) && up(m - 1)) sunset = m;
  }
  return { sunrise, sunset };
}

export function formatMinutes(minutes) {
  const m = Math.floor(((minutes % MINUTES_IN_DAY) + MINUTES_IN_DAY) % MINUTES_IN_DAY);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
