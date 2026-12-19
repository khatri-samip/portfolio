// Colours of the hero by solar altitude (degrees).
const STOPS = [
  { alt: -12, ground: '#12163f', letter: '#3545bd', side: '#1f2a82', shadow: '#060821' },
  { alt: -5, ground: '#262c6e', letter: '#b3224f', side: '#6f1c52', shadow: '#0f1338' },
  { alt: 1, ground: '#ffae86', letter: '#d21f49', side: '#8e1642', shadow: '#e27a7c' },
  { alt: 14, ground: '#ffd489', letter: '#d21f49', side: '#981540', shadow: '#df9160' },
  { alt: 23, ground: '#e6dbb6', letter: '#d21f49', side: '#981540', shadow: '#9096bb' },
  { alt: 32, ground: '#cfdfe6', letter: '#d21f49', side: '#981540', shadow: '#2a3684' },
];

const parse = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const TABLE = STOPS.map((s) => ({
  alt: s.alt,
  ground: parse(s.ground),
  letter: parse(s.letter),
  side: parse(s.side),
  shadow: parse(s.shadow),
}));

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const luminance = (c) =>
  c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);

export const clamp01 = (v) => Math.min(1, Math.max(0, v));

export function paletteAt(altitudeDeg) {
  let i = TABLE.findIndex((s) => s.alt >= altitudeDeg);
  if (i === -1) i = TABLE.length - 1;
  const b = TABLE[i];
  const a = TABLE[Math.max(0, i - 1)];
  const t = a === b ? 0 : clamp01((altitudeDeg - a.alt) / (b.alt - a.alt));
  const ground = mix(a.ground, b.ground, t);
  return {
    ground,
    letter: mix(a.letter, b.letter, t),
    side: mix(a.side, b.side, t),
    shadow: mix(a.shadow, b.shadow, t),
    // Pick whichever text colour reads better against this ground.
    dark: luminance(ground) < 0.19,
  };
}

export const toCss = (c) => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})`;
