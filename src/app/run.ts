export type Step =
  | { type: 'compare'; a: number; b: number; line: number }
  | { type: 'swap'; a: number; b: number; line: number }
  | { type: 'set'; a: number; value: number; line: number };

/** A finished sort, recorded so that any moment of it can be shown instantly. */
export interface Run {
  size: number;
  steps: Step[];
  /** `steps.length + 1` snapshots of the array, `size` values each. */
  frames: Uint16Array;
  /** Running totals: entry `n` is the count after `n` steps. */
  compares: Uint32Array;
  writes: Uint32Array;
}

/** The array an algorithm sorts. Every operation on it becomes a step. */
export class Recorder {
  readonly steps: Step[] = [];

  constructor(readonly values: number[]) {}

  get size(): number {
    return this.values.length;
  }

  /** Negative when a sorts before b, 0 when equal, positive when after. */
  compare(a: number, b: number, line: number): number {
    this.steps.push({ type: 'compare', a, b, line });
    return this.values[a] - this.values[b];
  }

  swap(a: number, b: number, line: number): void {
    this.steps.push({ type: 'swap', a, b, line });
    [this.values[a], this.values[b]] = [this.values[b], this.values[a]];
  }

  set(a: number, value: number, line: number): void {
    this.steps.push({ type: 'set', a, value, line });
    this.values[a] = value;
  }
}

export function record(sort: (r: Recorder) => void, input: readonly number[]): Run {
  const recorder = new Recorder([...input]);
  sort(recorder);

  const { steps, size } = recorder;
  const frames = new Uint16Array((steps.length + 1) * size);
  const compares = new Uint32Array(steps.length + 1);
  const writes = new Uint32Array(steps.length + 1);
  const current = Uint16Array.from(input);
  frames.set(current);

  steps.forEach((step, i) => {
    if (step.type === 'swap') {
      [current[step.a], current[step.b]] = [current[step.b], current[step.a]];
    } else if (step.type === 'set') {
      current[step.a] = step.value;
    }
    const isCompare = step.type === 'compare';
    compares[i + 1] = compares[i] + (isCompare ? 1 : 0);
    writes[i + 1] = writes[i] + (isCompare ? 0 : 1);
    frames.set(current, (i + 1) * size);
  });

  return { size, steps, frames, compares, writes };
}

export function frameAt(run: Run, position: number): Uint16Array {
  const row = Math.min(position, run.steps.length);
  return run.frames.subarray(row * run.size, (row + 1) * run.size);
}
