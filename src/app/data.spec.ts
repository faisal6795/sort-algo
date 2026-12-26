import { PRESETS, fromHash, makeValues, parseValues, toHash } from './data';

describe('makeValues', () => {
  for (const { id } of PRESETS) {
    it(`makes usable ${id} values at every size`, () => {
      for (const size of [2, 3, 44, 100]) {
        const values = makeValues(id, size);
        expect(values.length).toBe(size);
        expect(values.every((v) => Number.isInteger(v) && v >= 1 && v <= 100)).toBe(true);
      }
    });
  }

  it('repeats values only when asked for duplicates', () => {
    expect(new Set(makeValues('random', 100)).size).toBe(100);
    expect(new Set(makeValues('duplicates', 100)).size).toBe(5);
  });
});

describe('parseValues', () => {
  it('accepts commas, spaces and new lines', () => {
    expect(parseValues(' 5, 3 9\n1,')).toEqual([5, 3, 9, 1]);
  });

  it.each(['', '5', '1 -2', '1 2.5', '0 1', '1000 1', '1 abc', '1 1e2', '1 '.repeat(101)])(
    'explains why %j is rejected',
    (text) => expect(typeof parseValues(text)).toBe('string'),
  );
});

describe('shared links', () => {
  it('restores what was shared', () => {
    const setup = { values: [5, 3, 999], algorithms: ['heap', 'radix'] };
    expect(fromHash(toHash(setup))).toEqual(setup);
  });

  it.each([
    '',
    '#values=1,2',
    '#values=1,2&algorithms=nope',
    '#values=1,x&algorithms=heap',
    '#values=1,2&algorithms=heap,quick,merge,radix,shell',
  ])('rejects %j', (hash) => expect(fromHash(hash)).toBeNull());
});
