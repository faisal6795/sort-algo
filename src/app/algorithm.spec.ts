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
};

for (const { name, sort } of ALGORITHMS) {
  describe(name, () => {
    for (const [kind, input] of Object.entries(INPUTS)) {
      it(`sorts ${kind} values`, () => {
        const run = record(sort, input);
        expect([...frameAt(run, 0)]).toEqual(input);
        expect([...frameAt(run, run.steps.length)]).toEqual([...input].sort((a, b) => a - b));
      });
    }
  });
}
