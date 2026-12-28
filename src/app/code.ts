import { Component, computed, input, model, resource, signal } from '@angular/core';
import { Racer } from './algorithm';
import { Select } from './select';

/** Ids are the file extensions in public/code. */
export const LANGUAGES = [
  { id: 'js', name: 'JavaScript' },
  { id: 'ts', name: 'TypeScript' },
  { id: 'py', name: 'Python' },
  { id: 'java', name: 'Java' },
  { id: 'c', name: 'C' },
  { id: 'cpp', name: 'C++' },
  { id: 'cs', name: 'C#' },
  { id: 'go', name: 'Go' },
  { id: 'rs', name: 'Rust' },
  { id: 'swift', name: 'Swift' },
  { id: 'kt', name: 'Kotlin' },
  { id: 'php', name: 'PHP' },
];

const WORDS =
  'and array as bool break class const constexpr def downTo elif else elseif false final fn for foreach from fun func function i32 if in inout int int32 let loop mut new not number or public range readonly return static step struct true u32 uint32 until ushr usize val var vec void where while xor';
const token = (comment: string) =>
  new RegExp(
    `(?<comment>${comment}.*)|(?<number>\\b\\d\\w*)|(?<word>#include|\\b(?:${WORDS.replaceAll(' ', '|')})\\b)`,
    'g',
  );
/** In Python `//` divides. */
const PYTHON = token('#');
const OTHERS = token('//');

/** Splits source code into plain text, comments, numbers and keywords. */
export function highlight(source: string, language: string): { text: string; kind: string }[] {
  const parts = [];
  let end = 0;
  for (const match of source.matchAll(language === 'py' ? PYTHON : OTHERS)) {
    const kind = Object.entries(match.groups!).find(([, text]) => text !== undefined)![0];
    parts.push({ text: source.slice(end, match.index), kind: '' }, { text: match[0], kind });
    end = match.index + match[0].length;
  }
  return [...parts, { text: source.slice(end), kind: '' }].filter(({ text }) => text);
}

/** Shows an optimised version of the algorithm on screen in the chosen language. */
@Component({
  selector: 'app-code',
  imports: [Select],
  templateUrl: './code.html',
  styleUrl: './code.scss',
})
export class Code {
  readonly racers = input.required<Racer[]>();
  readonly language = model.required<string>();

  protected readonly languages = LANGUAGES;
  private readonly picked = signal('');
  protected readonly algorithm = computed(() => {
    const algorithms = this.racers().map((racer) => racer.algorithm);
    return algorithms.find(({ id }) => id === this.picked()) ?? algorithms[0];
  });
  protected readonly source = resource({
    params: () => `code/${this.algorithm().id}.${this.language()}`,
    loader: async ({ params, abortSignal }) => {
      const response = await fetch(params, { signal: abortSignal });
      if (!response.ok) throw new Error(`${params}: ${response.status}`);
      return response.text();
    },
  });
  protected readonly parts = computed(() =>
    this.source.hasValue() ? highlight(this.source.value(), this.language()) : [],
  );
  protected readonly copyStatus = signal('');
  private copyTimer?: ReturnType<typeof setTimeout>;

  protected pick(id: string): void {
    this.picked.set(id);
  }

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.source.value()!);
      this.copyStatus.set('Copied');
    } catch {
      this.copyStatus.set("Couldn't copy");
    }
    clearTimeout(this.copyTimer);
    this.copyTimer = setTimeout(() => this.copyStatus.set(''), 2000);
  }
}
