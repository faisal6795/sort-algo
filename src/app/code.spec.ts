import { existsSync } from 'node:fs';
import { ALGORITHMS } from './algorithm';
import { LANGUAGES, highlight } from './code';

describe('highlight', () => {
  const marked = (source: string, language: string) =>
    highlight(source, language).filter(({ kind }) => kind);

  it('marks comments, numbers and keywords and keeps every character', () => {
    const source = '#include <vector>\n// for 2\nint i2 = 0x80u;';
    expect(
      highlight(source, 'cpp')
        .map(({ text }) => text)
        .join(''),
    ).toBe(source);
    expect(marked(source, 'cpp')).toEqual([
      { text: '#include', kind: 'word' },
      { text: '// for 2', kind: 'comment' },
      { text: 'int', kind: 'word' },
      { text: '0x80u', kind: 'number' },
    ]);
  });

  it('leaves a variable called from alone', () => {
    expect(marked('let from = a;', 'js')).toEqual([{ text: 'let', kind: 'word' }]);
  });

  it('reads // as division in Python', () => {
    expect(marked('n // 2  # half', 'py')).toEqual([
      { text: '2', kind: 'number' },
      { text: '# half', kind: 'comment' },
    ]);
  });
});

describe('code samples', () => {
  it('exist for every algorithm in every language', () => {
    const files = ALGORITHMS.flatMap((a) => LANGUAGES.map((l) => `public/code/${a.id}.${l.id}`));
    expect(files.filter((file) => !existsSync(file))).toEqual([]);
  });
});
