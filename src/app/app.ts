import { Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { ALGORITHMS } from './algorithm';
import { Bars } from './bars';
import {
  MAX_RACERS,
  MAX_SIZE,
  MIN_SIZE,
  PRESETS,
  Preset,
  fromHash,
  makeValues,
  parseValues,
  toHash,
} from './data';
import { History3d } from './history-3d';
import { Player } from './player';
import { record } from './run';

@Component({
  imports: [Bars, History3d],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly player = inject(Player);
  protected readonly algorithms = ALGORITHMS;
  protected readonly presets = PRESETS;
  protected readonly minSize = MIN_SIZE;
  protected readonly maxSize = MAX_SIZE;
  protected readonly maxRacers = MAX_RACERS;

  /** Ids of the algorithms on screen. More than one makes it a race. */
  protected readonly selected = signal(['heap']);
  protected readonly racing = computed(() => this.selected().length > 1);
  protected readonly view = signal<'2d' | '3d'>('2d');
  protected readonly preset = signal<Preset | 'custom'>('random');
  protected readonly values = signal(makeValues('random', 44));
  protected readonly customError = signal('');
  protected readonly message = signal('');

  protected readonly runs = computed(() =>
    ALGORITHMS.filter((a) => this.selected().includes(a.id)).map((algorithm) => ({
      algorithm,
      run: record(algorithm.sort, this.values()),
    })),
  );

  protected readonly lanes = computed(() => {
    const position = this.player.position();
    const totals = this.runs().map(({ run }) => run.steps.length);
    return this.runs().map(({ algorithm, run }) => {
      const total = run.steps.length;
      const at = Math.min(position, total);
      return {
        algorithm,
        run,
        total,
        compares: run.compares[at],
        writes: run.writes[at],
        place: at === total ? totals.filter((other) => other < total).length + 1 : null,
      };
    });
  });

  constructor() {
    this.openLink();
    const onHashChange = () => this.openLink();
    addEventListener('hashchange', onHashChange);
    inject(DestroyRef).onDestroy(() => removeEventListener('hashchange', onHashChange));
    effect(() => this.player.load(Math.max(...this.runs().map(({ run }) => run.steps.length))));
  }

  protected setRacing(racing: boolean): void {
    if (racing === this.racing()) return;
    const [first] = this.selected();
    const rival = first === 'quick' ? 'heap' : 'quick';
    this.selected.set(racing ? [first, rival] : [first]);
  }

  protected choose(id: string): void {
    if (!this.racing()) this.selected.set([id]);
    else if (!this.selected().includes(id)) this.selected.update((ids) => [...ids, id]);
    else this.selected.update((ids) => ids.filter((other) => other !== id));
  }

  /** A race needs at least 2 algorithms and has room for 4. */
  protected locked(id: string): boolean {
    const count = this.selected().length;
    return this.racing() && (this.selected().includes(id) ? count === 2 : count === MAX_RACERS);
  }

  protected newData(preset = this.preset(), size = this.values().length): void {
    this.preset.set(preset);
    this.customError.set('');
    if (preset !== 'custom') this.values.set(makeValues(preset, size));
  }

  protected resize(size: number): void {
    const preset = this.preset();
    this.newData(preset === 'custom' ? 'random' : preset, size);
  }

  protected useCustom(text: string): void {
    const values = parseValues(text);
    if (typeof values === 'string') {
      this.customError.set(values);
    } else {
      this.customError.set('');
      this.values.set(values);
    }
  }

  protected async copyLink(): Promise<void> {
    const hash = toHash({ values: this.values(), algorithms: this.selected() });
    // Unlike setting location.hash, this doesn't fire hashchange and restart the sort.
    history.replaceState(null, '', location.pathname + location.search + hash);
    try {
      await navigator.clipboard.writeText(location.href);
      this.message.set('Link copied');
    } catch {
      this.message.set('Copy the link from the address bar');
    }
    setTimeout(() => this.message.set(''), 4000);
  }

  private openLink(): void {
    if (!location.hash) return;
    const setup = fromHash(location.hash);
    if (!setup) {
      this.message.set("This link doesn't work, so you're seeing random numbers");
      return;
    }
    this.selected.set(setup.algorithms);
    this.preset.set('custom');
    this.values.set(setup.values);
    this.message.set('');
  }
}
