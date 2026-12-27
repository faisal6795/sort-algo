/** Bars run through these from the smallest value to the largest. */
const BAR = [
  '#ffe11f',
  '#ffb000',
  '#ff7a2e',
  '#ff5470',
  '#e07be8',
  '#8fa2ff',
  '#3fc4f5',
  '#35dcae',
];
/** The space above a bar. Dark enough for white text to sit on. */
const FIELD = [
  '#00695c',
  '#00639a',
  '#1f3fa6',
  '#4527a0',
  '#6a1b7d',
  '#96104f',
  '#b71232',
  '#b03000',
];

export const barColour = (t: number): string => mix(BAR, t);
export const fieldColour = (t: number): string => mix(FIELD, t);

/** Where a value sits between the smallest (0) and the largest (1). */
export function scale(values: ArrayLike<number>): (value: number) => number {
  const all = Array.from(values);
  const min = Math.min(...all);
  const range = Math.max(...all) - min || 1;
  return (value) => (value - min) / range;
}

function mix(stops: string[], t: number): string {
  const at = t * (stops.length - 1);
  const i = Math.min(Math.floor(at), stops.length - 2);
  const channel = (stop: string, c: number) => parseInt(stop.slice(1 + c * 2, 3 + c * 2), 16);
  const rgb = [0, 1, 2].map((c) => {
    const from = channel(stops[i], c);
    return Math.round(from + (channel(stops[i + 1], c) - from) * (at - i));
  });
  return `rgb(${rgb.join(', ')})`;
}

/** The field colours in order, as wide columns. The calm ground behind the 3D view. */
export const SORTED_FIELD = `linear-gradient(to right, ${Array.from({ length: 24 }, (_, i) => {
  const edge = (n: number) => `${(n / 24) * 100}%`;
  return `${fieldColour(i / 23)} ${edge(i)} ${edge(i + 1)}`;
}).join(', ')})`;
