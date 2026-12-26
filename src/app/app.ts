import { Component, computed, effect, inject, signal } from '@angular/core';
import { ALGORITHMS } from './algorithm';
import { Bars } from './bars';
import { Player } from './player';
import { record } from './run';

@Component({
  imports: [Bars],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly player = inject(Player);
  protected readonly algorithms = ALGORITHMS;
  protected readonly selected = signal(0);
  protected readonly values = signal(randomValues(44));
  protected readonly run = computed(() => record(ALGORITHMS[this.selected()].sort, this.values()));
  protected readonly algorithm = computed(() => ALGORITHMS[this.selected()]);
  protected readonly counts = computed(() => {
    const { compares, writes } = this.run();
    const position = Math.min(this.player.position(), compares.length - 1);
    return { compares: compares[position], writes: writes[position] };
  });

  constructor() {
    effect(() => this.player.load(this.run().steps.length));
  }

  protected resize(size: string): void {
    this.values.set(randomValues(+size));
  }
}

/** Evenly spaced heights from 1 to 100 in random order. */
function randomValues(size: number): number[] {
  const values = Array.from({ length: size }, (_, i) => Math.round(((i + 1) * 100) / size));
  for (let i = size - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}
