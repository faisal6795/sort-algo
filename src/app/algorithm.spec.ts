import { ALGORITHMS } from './algorithm';
import { frameAt, record } from './run';

const INPUTS: Record<string, number[]> = {
  shuffled: [5, 3, 9, 1, 7, 2, 8, 6, 4],
  sorted: [1, 2, 3, 4, 5],
  reversed: [9, 7, 5, 3, 1],
  duplicates: [3, 1, 3, 1, 2, 2, 3],
  equal: [4, 4, 4, 4],
  pair: [2, 1],
  single: [1],
  'multi-digit': [100, 7, 999, 42, 10, 305, 1],
};

for (const { name, sort, pseudocode, writes } of ALGORITHMS) {
  describe(name, () => {
    for (const [kind, input] of Object.entries(INPUTS)) {
      it(`sorts ${kind} values`, () => {
        const run = record(sort, input);
        expect([...frameAt(run, 0)]).toEqual(input);
        expect([...frameAt(run, run.steps.length)]).toEqual([...input].sort((a, b) => a - b));
      });
    }

    it('records steps that match its pseudocode and write type', () => {
      const { steps, compares, writes: written } = record(sort, INPUTS['shuffled']);
      const type = writes === 'Swaps' ? 'swap' : 'set';
      expect(steps.every((s) => s.type === 'compare' || s.type === type)).toBe(true);
      expect(steps.every((s) => s.line < pseudocode.length)).toBe(true);
      expect(compares.at(-1)! + written.at(-1)!).toBe(steps.length);
    });
  });
}

describe('step counts', () => {
  const count = (id: string, input: number[]) =>
    record(ALGORITHMS.find((a) => a.id === id)!.sort, input).compares.at(-1);

  it('counts every comparison selection sort makes', () => {
    expect(count('selection', INPUTS['shuffled'])).toBe(36);
  });

  it('finishes bubble and insertion sort in one pass on sorted values', () => {
    expect(count('bubble', INPUTS['sorted'])).toBe(4);
    expect(count('insertion', INPUTS['sorted'])).toBe(4);
  });

  it('needs no comparisons for radix sort', () => {
    expect(count('radix', INPUTS['shuffled'])).toBe(0);
  });
});

describe('heap sort', () => {
  it('points at the building line until the heap is built', () => {
    const { steps } = record(ALGORITHMS.find((a) => a.id === 'heap')!.sort, INPUTS['shuffled']);
    const built = steps.findIndex((step) => step.line === 2);
    expect(built).toBeGreaterThan(0);
    expect(steps.slice(0, built).every((step) => step.line === 0)).toBe(true);
    expect(steps.slice(built).some((step) => step.line === 0)).toBe(false);
  });
});
