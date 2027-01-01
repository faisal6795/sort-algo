import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  Signal,
  afterNextRender,
  computed,
  effect,
  inject,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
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
import { Select } from './select';
import { record } from './run';

const TABS = ['Explain', 'Code', 'Options'] as const;

/** Screens where the details are a bottom sheet. Keep in step with the sheet mixin in app.scss. */
const SHEET =
  '(max-width: 48rem), (max-width: 64rem) and (orientation: portrait), (max-height: 30rem)';

/** The speeds that the slower and faster buttons stop at. */
const SPEEDS = [1, 2, 5, 10, 20, 30, 50, 100, 200, 500, 1000];

/** How far each piece is thrown from the winner's badge, before gravity. */
const CONFETTI = Array.from({ length: 72 }, (_, i) => ({
  x: (i % 2 ? 1 : -1) * (48 + Math.random() * 240),
  y: -80 - Math.random() * 240,
  turn: 360 + Math.random() * 720,
  wait: Math.random() * 80,
  colour: i % 6 ? barColour((i % 12) / 11) : 'var(--gold)',
}));

@Component({
  imports: [Bars, Code, History3d, Learn, Select],
  selector: 'app-root',
  templateUrl: './app.html',
  host: {
    '(document:keydown)': 'onKey($event)',
    '(document:keyup)': 'onKey($event)',
    '(window:resize)': 'closeMenu()',
    '[class.open]': 'open()',
  },
  styleUrl: './app.scss',
})
export class App {
  protected readonly player = inject(Player);
  protected readonly algorithms = ALGORITHMS;
  protected readonly presets = [...PRESETS, { id: 'custom', name: 'Your own' }];
  protected readonly minSize = MIN_SIZE;
  protected readonly maxSize = MAX_SIZE;
  protected readonly maxRacers = MAX_RACERS;

  /** Ids of the algorithms on screen. More than one makes it a race. */
  protected readonly selected = signal(['heap']);
  protected readonly logoSorting = signal(false);
  protected readonly racing = computed(() => this.selected().length > 1);
  protected readonly view = signal<'2d' | '3d'>('3d');
  /** What is on the page. Both views are while 3D loads, and while one turns into the other. */
  protected readonly shown = signal<'loading' | 'turning' | '2d' | '3d'>('loading');
  /** Starts the 3D download now rather than after the first render. */
  private readonly download3d = import('./history-3d');
  protected readonly tabs = TABS;
  protected readonly tab = signal<(typeof TABS)[number]>('Explain');
  protected readonly open = signal(false);
  protected readonly sheet = this.media(SHEET);
  /** An open sheet lies over everything else. */
  protected readonly covered = computed(() => this.open() && this.sheet());
  private readonly details = viewChild.required<ElementRef<HTMLElement>>('details');
  private readonly menu = viewChild.required<ElementRef<HTMLElement>>('menu');
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly injector = inject(Injector);

  private readonly theme = signal(document.documentElement.style.colorScheme);
  private readonly systemDark = this.media('(prefers-color-scheme: dark)');
  protected readonly dark = computed(() =>
    this.theme() ? this.theme() === 'dark' : this.systemDark(),
  );

  protected readonly canShare = 'share' in navigator;
  protected readonly language = signal('js');
  protected readonly confetti = CONFETTI;
  protected readonly ordinals = ['1st', '2nd', '3rd', '4th'];
  protected readonly preset = signal<Preset | 'custom'>('random');
  protected readonly values = signal(makeValues('random', 44));
  protected readonly customError = signal('');
  /** Says how sharing went, until the numbers or algorithms change. */
  protected readonly shareStatus = linkedSignal({
    source: () => [this.values(), this.selected()],
    computation: () => '',
  });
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
    this.need3d();
    this.openLink();
    const onHashChange = () => this.openLink();
    addEventListener('hashchange', onHashChange);
    inject(DestroyRef).onDestroy(() => {
      removeEventListener('hashchange', onHashChange);
      clearTimeout(this.messageTimer);
    });
    effect(() => this.player.load(Math.max(...this.runs().map(({ run }) => run.steps.length))));
    // Once the setup differs from the link that was opened, the address would share the wrong one.
    effect(() => {
      const current = toHash({ values: this.values(), algorithms: this.selected() });
      const linked = fromHash(location.hash);
      if (linked && toHash(linked) !== current) {
        history.replaceState(null, '', location.pathname + location.search);
      }
    });
  }

  protected setSpeed(level: number): void {
    this.player.stepsPerSecond.set(Math.round(10 ** level));
  }

  protected nudgeSpeed(by: 1 | -1): void {
    const now = this.player.stepsPerSecond();
    const next = by > 0 ? SPEEDS.find((s) => s > now) : SPEEDS.filter((s) => s < now).at(-1);
    if (next) this.player.stepsPerSecond.set(next);
  }

  protected toggleTheme(): void {
    const next = this.dark() ? 'light' : 'dark';
    document.documentElement.style.colorScheme = next;
    this.theme.set(next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Storage can be blocked. The theme then lasts until the page is reloaded.
    }
  }

  /** Space plays or pauses and Escape closes the panel, unless the algorithm menu needs them. */
  protected onKey(event: KeyboardEvent): void {
    if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement;
    const pressed = event.type === 'keydown' && !event.repeat;
    const menu = this.menu().nativeElement;
    if (event.key === ' ' && menu.contains(target)) return;
    if (event.key === 'Escape' && menu.matches(':popover-open')) return;
    if (event.key === ' ' && !target.matches('[type=text]')) {
      // Stopping both events keeps Space from also pressing the focused button.
      event.preventDefault();
      if (pressed) this.player.toggle();
    } else if (event.key === 'Enter' && pressed && target.matches('[type=checkbox]')) {
      // Checkboxes normally answer only to Space.
      target.click();
    } else if (event.key === 'Enter' && pressed && menu.contains(target)) {
      // Closing gives the focus back to a button, which would take this Enter as well.
      event.preventDefault();
      this.closeMenu();
    } else if (event.key === 'Escape' && pressed && this.open()) {
      this.setOpen(false);
    }
  }

  protected setRacing(racing: boolean): void {
    if (racing === this.racing()) return;
    const [first] = this.selected();
    const rival = first === 'quick' ? 'heap' : 'quick';
    this.selected.set(racing ? [first, rival] : [first]);
    this.message.set('');
    // The boxes to tick have to be on the page before the menu can open on them.
    if (racing) {
      afterNextRender(() => this.menu().nativeElement.showPopover(), { injector: this.injector });
    }
  }

  protected choose(id: string): void {
    this.message.set('');
    if (!this.racing()) this.selected.set([id]);
    else if (!this.selected().includes(id)) this.selected.update((ids) => [...ids, id]);
    else this.selected.update((ids) => ids.filter((other) => other !== id));
  }

  /** The menu is above everything on the page, so it has to be put under its button. */
  protected placeMenu(button: HTMLElement, { style }: HTMLElement): void {
    const { bottom, right } = button.getBoundingClientRect();
    style.top = `${bottom + 4}px`;
    // 21rem wide, and 1rem from either side of the window.
    style.right = `clamp(1rem, ${document.documentElement.clientWidth - right}px, 100vw - 22rem)`;
  }

  /** Safari doesn't do this by itself. Closing gives the focus back. */
  protected focusMenu(): void {
    // The two boxes ticked at the start of a race are locked, and can't take it.
    const first = ':popover-open :is([type=radio]:checked, [type=checkbox]:enabled)';
    this.menu().nativeElement.querySelector<HTMLElement>(first)?.focus();
  }

  /** One algorithm is one click. A race needs several, and the arrow keys (no detail) move on. */
  protected onMenuClick({ detail, target }: MouseEvent): void {
    if (detail && !this.racing() && (target as HTMLElement).closest('.chip')) this.closeMenu();
  }

  protected closeMenu(): void {
    this.menu().nativeElement.hidePopover();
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

  protected useCustom(text: string): void {
    const values = parseValues(text);
    if (typeof values === 'string') {
      this.customError.set(values);
    } else {
      this.customError.set('');
      this.values.set(values);
    }
  }

  /** The address of the numbers and algorithms on screen. */
  private link(): string {
    const hash = toHash({ values: this.values(), algorithms: this.selected() });
    return new URL(hash, location.href).href;
  }

  protected async copyLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.link());
      this.shareStatus.set('Link copied');
    } catch {
      // Unlike setting location.hash, this doesn't fire hashchange and restart the sort.
      history.replaceState(null, '', this.link());
      this.shareStatus.set('Copy it from the address bar');
    }
  }

  /** Opens the system's own share sheet. */
  protected async shareLink(): Promise<void> {
    this.shareStatus.set('');
    try {
      await navigator.share({ title: document.title, url: this.link() });
    } catch (error) {
      // Closing the share sheet also lands here.
      if ((error as Error).name !== 'AbortError') this.shareStatus.set("Couldn't share");
    }
  }

  protected toggleView(): void {
    this.view.update((view) => (view === '3d' ? '2d' : '3d'));
    this.shown.set('turning');
    if (this.view() === '3d') this.need3d();
  }

  /** Angular doesn't retry a failed download either, so only a reload helps. */
  private need3d(): void {
    this.download3d.catch(() =>
      this.leave3d("3D couldn't load, so here are the flat bars. Reload the page to try again"),
    );
  }

  protected leave3d(reason = "This browser can't show 3D, so here are the flat bars"): void {
    this.view.set('2d');
    this.shown.set('2d');
    this.say(reason);
  }

  protected setOpen(open: boolean): void {
    this.open.set(open);
    this.shareStatus.set('');
    if (open && !this.sheet()) return;
    // The sheet takes the focus, and closing gives it back.
    afterNextRender(() => (open ? this.focusTab() : this.details().nativeElement.focus()), {
      injector: this.injector,
    });
  }

  protected moveTab(event: KeyboardEvent): void {
    const last = TABS.length - 1;
    const at = TABS.indexOf(this.tab());
    const to = {
      ArrowLeft: at ? at - 1 : last,
      ArrowRight: at < last ? at + 1 : 0,
      Home: 0,
      End: last,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    this.tab.set(TABS[to]);
    this.focusTab();
  }

  private focusTab(): void {
    this.panel()!.nativeElement.querySelector<HTMLElement>(`#tab-${this.tab()}`)!.focus();
  }

  /** Lets the sheet follow a finger down, and closes it after a long or quick pull. */
  protected drag(down: PointerEvent, grip: HTMLElement, panel: HTMLElement): void {
    if (!this.sheet() || !down.isPrimary) return;
    let moved = 0;
    const listening = new AbortController();
    const move = (event: PointerEvent) => {
      moved = Math.max(0, event.clientY - down.clientY);
      // Less than this is still a tap on a tab.
      if (moved < 8 && !panel.classList.contains('dragging')) return;
      grip.setPointerCapture(down.pointerId);
      panel.classList.add('dragging');
      panel.style.setProperty('--drag', `${moved}px`);
    };
    const end = (event: PointerEvent) => {
      listening.abort();
      if (!panel.classList.contains('dragging')) return;
      panel.classList.remove('dragging');
      const speed = moved / (event.timeStamp - down.timeStamp);
      const far = moved > panel.clientHeight / 4 || (moved > 40 && speed > 0.5);
      if (event.type === 'pointerup' && far) this.setOpen(false);
      else panel.style.removeProperty('--drag');
    };
    const { signal } = listening;
    addEventListener('pointermove', move, { signal });
    addEventListener('pointerup', end, { signal });
    addEventListener('pointercancel', end, { signal });
  }

  private media(query: string): Signal<boolean> {
    const list = matchMedia(query);
    const matches = signal(list.matches);
    const update = () => matches.set(list.matches);
    list.addEventListener('change', update);
    inject(DestroyRef).onDestroy(() => list.removeEventListener('change', update));
    return matches;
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
      this.say("This link doesn't work");
      return;
    }
    this.selected.set(setup.algorithms);
    this.preset.set('custom');
    this.values.set(setup.values);
    this.customError.set('');
    this.message.set('');
  }
}
