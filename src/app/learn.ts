import { NgTemplateOutlet } from '@angular/common';
import { Component, ElementRef, afterRenderEffect, computed, inject, input } from '@angular/core';
import { Racer } from './algorithm';
import { Player } from './player';

/** Explains the algorithm on screen, or compares the ones in a race. */
@Component({
  imports: [NgTemplateOutlet],
  selector: 'app-learn',
  templateUrl: './learn.html',
  styleUrl: './learn.scss',
})
export class Learn {
  readonly racers = input.required<Racer[]>();

  protected readonly player = inject(Player);
  protected readonly notSpace = /\S/;
  protected readonly algorithm = computed(() => this.racers()[0].algorithm);
  protected readonly line = computed(
    () => this.racers()[0].run.steps[this.player.position() - 1]?.line,
  );

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    afterRenderEffect(() => {
      const panel = host.closest('.pane');
      const active = this.line() !== undefined && host.querySelector('[aria-current]');
      if (!active || !panel) return;
      // Leave the panel alone once the reader has scrolled past the pseudocode.
      const { top, height } = panel.getBoundingClientRect();
      const passed = active.parentElement!.getBoundingClientRect().bottom < top + height / 3;
      if (!passed) active.scrollIntoView({ block: 'nearest' });
    });
  }
}
