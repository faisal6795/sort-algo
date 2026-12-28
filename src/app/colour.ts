/**
 * Bars run through these from the smallest value to the largest. All are mid-tones, so they stand
 * out from both the light and the dark background.
 */
const BAR = ['#d0702a', '#dc574c', '#cf4f88', '#9a63cf', '#4f7fdc', '#1f8fa6', '#2b9470'];

export const barColour = (t: number): string => mix(BAR, t);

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
