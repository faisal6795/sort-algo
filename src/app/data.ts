import { ALGORITHMS } from './algorithm';

export const MIN_SIZE = 2;
export const MAX_SIZE = 100;
export const MAX_VALUE = 999;
export const MAX_RACERS = 4;

export const PRESETS = [
  { id: 'random', name: 'Random' },
  { id: 'nearly', name: 'Nearly sorted' },
  { id: 'reversed', name: 'Reversed' },
  { id: 'duplicates', name: 'Many duplicates' },
] as const;

export type Preset = (typeof PRESETS)[number]['id'];

export function makeValues(preset: Preset, size: number): number[] {
  // Evenly spaced from low to 100.
  const levels = preset === 'duplicates' ? Math.min(5, size) : size;
  const values = Array.from({ length: size }, (_, i) =>
    Math.round((Math.floor((i * levels) / size + 1) * 100) / levels),
  );
  if (preset === 'reversed') return values.reverse();
  if (preset === 'nearly') {
    // Swap close neighbours in about a tenth of the positions.
    for (let n = Math.ceil(size / 10); n > 0; n--) {
      const i = Math.floor(Math.random() * (size - 1));
      const j = Math.min(size - 1, i + 1 + Math.floor(Math.random() * 3));
      [values[i], values[j]] = [values[j], values[i]];
    }
    return values;
  }
  for (let i = size - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

/** Read numbers separated by commas or spaces. Returns a message if they can't be used. */
export function parseValues(text: string): number[] | string {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  const invalid = parts.find((part) => !/^\d{1,3}$/.test(part) || +part < 1);
  if (invalid) {
    return `"${invalid.slice(0, 12)}" can't be used. Enter whole numbers from 1 to ${MAX_VALUE}.`;
  }
  if (parts.length < MIN_SIZE || parts.length > MAX_SIZE) {
    return `Enter ${MIN_SIZE} to ${MAX_SIZE} numbers. You have ${parts.length}.`;
  }
  return parts.map(Number);
}

export interface Setup {
  values: number[];
  /** One algorithm id, or several for a race. */
  algorithms: string[];
}

export function toHash({ values, algorithms }: Setup): string {
  return `#values=${values.join(',')}&algorithms=${algorithms.join(',')}`;
}

/** Links can be edited by anyone, so anything unexpected is rejected. */
export function fromHash(hash: string): Setup | null {
  const params = new URLSearchParams(hash.slice(1));
  const values = parseValues(params.get('values') ?? '');
  const algorithms = [...new Set((params.get('algorithms') ?? '').split(','))];
  const known = algorithms.every((id) => ALGORITHMS.some((a) => a.id === id));
  if (typeof values === 'string' || !known || algorithms.length > MAX_RACERS) return null;
  return { values, algorithms };
}
