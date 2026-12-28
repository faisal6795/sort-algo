import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';

export interface Option {
  id: string;
  name: string;
}

let count = 0;

/** A labelled dropdown that looks the same in every browser. */
@Component({
  selector: 'app-select',
  templateUrl: './select.html',
  styleUrl: './select.scss',
  host: { '(window:resize)': 'close()' },
})
export class Select {
  readonly label = input.required<string>();
  readonly options = input.required<readonly Option[]>();
  readonly value = model.required<string>();

  protected readonly id = `select-${count++}`;
  protected readonly open = signal(false);
  /** The option the arrow keys are on. Focus itself stays on the button. */
  protected readonly active = signal(0);
  protected readonly chosen = computed(() =>
    this.options().findIndex((option) => option.id === this.value()),
  );
  private readonly button = viewChild.required<ElementRef<HTMLElement>>('button');
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly onScroll = ({ target }: Event) => {
    if (target !== this.list().nativeElement) this.close();
  };
  private typed = '';
  private typedAt = 0;

  constructor() {
    // Scrolling only reaches the page itself in the capture phase.
    document.addEventListener('scroll', this.onScroll, true);
    inject(DestroyRef).onDestroy(() => document.removeEventListener('scroll', this.onScroll, true));
  }

  protected onToggle(): void {
    if (!this.open()) return;
    // Safari doesn't focus a button that is clicked, and the keys are handled there.
    // Scrolling to it would close the list again.
    this.button().nativeElement.focus({ preventScroll: true });
    this.moveTo(this.active());
  }

  protected beforeToggle({ newState }: ToggleEvent): void {
    // Set here because the toggle event comes late enough to miss fast typing.
    this.open.set(newState === 'open');
    if (!this.open()) return;
    this.active.set(this.chosen());
    this.place();
  }

  /** The list is above everything on the page, so it has to be put next to its button. */
  private place(): void {
    const { top, bottom, right, width } = this.button().nativeElement.getBoundingClientRect();
    const { style } = this.list().nativeElement;
    // Not on screen yet, so its height has to come from the options, at most 3rem each.
    const height = Math.min(320, this.options().length * 48 + 18);
    const below = innerHeight - bottom;
    const up = below < height + 16 && top > below;
    style.top = up ? 'auto' : `${bottom + 4}px`;
    style.bottom = up ? `${innerHeight - top + 4}px` : 'auto';
    style.right = `${document.documentElement.clientWidth - right}px`;
    style.minWidth = `${width}px`;
    style.maxHeight = `${Math.min(320, (up ? top : below) - 12)}px`;
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const { key } = event;
    const last = this.options().length - 1;
    if (!this.open()) {
      if (key !== 'ArrowDown' && key !== 'ArrowUp') return;
      this.list().nativeElement.showPopover();
    } else if (key === 'Enter' || key === ' ') this.choose(this.active());
    else if (key === 'Escape') this.close();
    else if (key === 'ArrowDown') this.moveTo(Math.min(this.active() + 1, last));
    else if (key === 'ArrowUp') this.moveTo(Math.max(this.active() - 1, 0));
    else if (key === 'Home') this.moveTo(0);
    else if (key === 'End') this.moveTo(last);
    else if (key === 'Tab') return this.close();
    else if (key.length === 1) this.find(key);
    else return;
    // The page has its own uses for Space and Escape.
    event.preventDefault();
    event.stopPropagation();
  }

  protected choose(index: number): void {
    this.value.set(this.options()[index].id);
    this.close();
  }

  protected close(): void {
    if (this.open()) this.list().nativeElement.hidePopover();
  }

  /** Moves to the next name that starts with what was just typed. */
  private find(key: string): void {
    const now = Date.now();
    this.typed = (now - this.typedAt < 700 ? this.typed : '') + key.toLowerCase();
    this.typedAt = now;
    const index = this.options().findIndex(({ name }) => name.toLowerCase().startsWith(this.typed));
    if (index >= 0) this.moveTo(index);
  }

  private moveTo(index: number): void {
    this.active.set(index);
    this.list().nativeElement.children[index].scrollIntoView({ block: 'nearest' });
  }
}
