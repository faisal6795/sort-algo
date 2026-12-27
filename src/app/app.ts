import { Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { ALGORITHMS } from './algorithm';
import { Bars } from './bars';
import { Code } from './code';
import { barColour } from './colour';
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
import { Learn } from './learn';
import { Player } from './player';
import { record } from './run';

type Panel = 'explain' | 'code' | 'options';

/** Pieces fly out to both sides of the winner's badge, then fall. */
const CONFETTI = Array.from({ length: 28 }, (_, i) => ({
  x: (i % 2 ? 1 : -1) * (24 + ((i * 37) % 104)),
  y: -8 - ((i * 23) % 56),
  turn: 180 + ((i * 97) % 540),
  colour: barColour(i / 27),
}));

@Component({
  imports: [Bars, Code, History3d, Learn],
  selector: 'app-root',
  templateUrl: './app.html',
  host: {
    '(keydown.escape)': 'panel.set(null)',
    '[class.open]': 'panel()',
    '[class.wide]': "panel() === 'code'",
  },
  styleUrl: './app.scss',
})
export class App {
  protected readonly player = inject(Player);
  protected readonly algorithms = ALGORITHMS;
  protected readonly presets = PRESETS;
  protected readonly minSize = MIN_SIZE;
  protected readonly maxSize = MAX_SIZE;

  /** Ids of the algorithms on screen. More than one makes it a race. */
  protected readonly selected = signal(['heap']);
  protected readonly racing = computed(() => this.selected().length > 1);
  protected readonly view = signal<'2d' | '3d'>('3d');
  protected readonly panel = signal<Panel | null>(null);
  protected readonly panelNames = { explain: 'Explain', code: 'Code', options: 'Options' };
  protected readonly language = signal('js');
  protected readonly confetti = CONFETTI;
  protected readonly ordinals = ['1st', '2nd', '3rd', '4th'];
  protected readonly preset = signal<Preset | 'custom'>('random');
  protected readonly values = signal(makeValues('random', 44));
  protected readonly customError = signal('');
  protected readonly message = signal('');
  private messageTimer?: ReturnType<typeof setTimeout>;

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
        steps: at,
        compares: run.compares[at],
        writes: run.writes[at],
        place: at === total ? totals.filter((other) => other < total).length + 1 : null,
      };
    });
  });

  /** The speed slider is logarithmic: 0 to 3 is 1 to 1000 steps a second. */
  protected readonly speedLevel = computed(() => Math.log10(this.player.stepsPerSecond()));

  constructor() {
    this.openLink();
    const onHashChange = () => this.openLink();
    addEventListener('hashchange', onHashChange);
    inject(DestroyRef).onDestroy(() => {
      removeEventListener('hashchange', onHashChange);
      clearTimeout(this.messageTimer);
    });
    effect(() => this.player.load(Math.max(...this.runs().map(({ run }) => run.steps.length))));
  }

  protected setSpeed(level: number): void {
    this.player.stepsPerSecond.set(Math.round(10 ** level));
  }

  protected nextTheme(): 'light' | 'dark' {
    const current =
      document.documentElement.style.colorScheme ||
      (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    return current === 'dark' ? 'light' : 'dark';
  }

  protected toggleTheme(): void {
    const next = this.nextTheme();
    document.documentElement.style.colorScheme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Storage can be blocked. The theme then lasts until the page is reloaded.
    }
  }

  protected setRacing(racing: boolean): void {
    if (racing === this.racing()) return;
    const [first] = this.selected();
    const rival = first === 'quick' ? 'heap' : 'quick';
    this.selected.set(racing ? [first, rival] : [first]);
    this.say(racing ? `Pick up to ${MAX_RACERS} algorithms` : '');
  }

  protected choose(id: string): void {
    this.message.set('');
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
      this.say('Link copied');
    } catch {
      this.say('Copy the link from the address bar');
    }
  }

  protected leave3d(): void {
    this.view.set('2d');
    this.say("This browser can't show 3D, so here are the flat bars");
  }

  protected togglePanel(panel: Panel): void {
    this.panel.update((open) => (open === panel ? null : panel));
  }

  private say(text: string): void {
    clearTimeout(this.messageTimer);
    this.message.set(text);
    this.messageTimer = setTimeout(() => this.message.set(''), 5000);
  }

  private openLink(): void {
    if (!location.hash) return;
    const setup = fromHash(location.hash);
    if (!setup) {
      this.say("This link doesn't work, so you're seeing random numbers");
      return;
    }
    this.selected.set(setup.algorithms);
    this.preset.set('custom');
    this.values.set(setup.values);
    this.message.set('');
  }
}
