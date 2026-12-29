import {
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  viewChildren,
} from '@angular/core';
import { barColour, scale } from './colour';
import { Player } from './player';
import { Run, frameAt } from './run';

/** Swaps shorter than this are a blur, so they are shown without movement. */
const MIN_ANIMATION_MS = 50;
const MAX_ANIMATION_MS = 260;
/** How much of its space each bar fills, flat or in 3D. */
export const BAR_FILL = 0.86;

@Component({
  selector: 'app-bars',
  template: `
    @for (value of values(); track $index) {
      <div
        #bar
        class="bar"
        [class]="state($index)"
        [style.--ratio]="value / max()"
        [style.--bar]="colour(value)"
      ></div>
    }
  `,
  styleUrl: './bars.scss',
  host: { role: 'img', '[attr.aria-label]': 'label()', '[style.column-gap.%]': 'gap()' },
})
export class Bars {
  readonly run = input.required<Run>();
  readonly name = input.required<string>();

  private readonly player = inject(Player);
  private readonly elements = viewChildren<ElementRef<HTMLElement>>('bar');
  private readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  protected readonly values = computed(() => frameAt(this.run(), this.player.position()));
  /** Of the whole width, which has one gap fewer than it has bars. */
  protected readonly gap = computed(
    () => (100 * (1 - BAR_FILL)) / (this.run().size - 1 + BAR_FILL),
  );
  protected readonly max = computed(() => Math.max(...frameAt(this.run(), 0)));
  private readonly scale = computed(() => scale(frameAt(this.run(), 0)));
  private readonly done = computed(() => this.player.position() >= this.run().steps.length);
  private readonly step = computed(() => this.run().steps[this.player.position() - 1]);

  protected readonly label = computed(
    () => `${this.name()} sort, ${this.run().size} values, ${this.done() ? 'sorted' : 'unsorted'}`,
  );

  private lastPosition = 0;

  constructor() {
    afterRenderEffect(() => {
      const position = this.player.position();
      const movedOne = position === this.lastPosition + 1;
      this.lastPosition = position;
      if (movedOne) this.animateSwap();
    });
  }

  protected colour(value: number): string {
    return barColour(this.scale()(value));
  }

  protected state(index: number): string {
    if (this.done()) return '';
    const step = this.step();
    if (!step || (step.a !== index && (step.type === 'set' || step.b !== index))) return '';
    return step.type === 'compare' ? 'compare' : 'write';
  }

  /** Slide both bars from where they were. They already show their new values. */
  private animateSwap(): void {
    const step = this.step();
    const duration = Math.min(MAX_ANIMATION_MS, 900 / this.player.stepsPerSecond());
    if (step?.type !== 'swap' || duration < MIN_ANIMATION_MS || this.reducedMotion.matches) return;
    const a = this.elements()[step.a].nativeElement;
    const b = this.elements()[step.b].nativeElement;
    const distance = b.offsetLeft - a.offsetLeft;
    const slide = (element: HTMLElement, from: number) =>
      element.animate([{ transform: `translateX(${from}px)` }, { transform: 'none' }], {
        duration,
        easing: 'ease-out',
      });
    slide(a, distance);
    slide(b, -distance);
  }
}
