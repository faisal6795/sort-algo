import { Component, computed, inject, input } from '@angular/core';
import { Racer } from './algorithm';
import { Player } from './player';

/** Explains the algorithm on screen, or compares the ones in a race. */
@Component({
  selector: 'app-learn',
  templateUrl: './learn.html',
  styleUrl: './learn.scss',
})
export class Learn {
  readonly racers = input.required<Racer[]>();

  private readonly player = inject(Player);
  protected readonly algorithm = computed(() => this.racers()[0].algorithm);
  protected readonly line = computed(
    () => this.racers()[0].run.steps[this.player.position() - 1]?.line,
  );
}
