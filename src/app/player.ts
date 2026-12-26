import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';

/** Longest gap one frame may catch up on, so a stalled tab doesn't jump ahead. */
const MAX_FRAME_MS = 100;

/** Playback clock: a position between 0 and `length` steps. */
@Injectable({ providedIn: 'root' })
export class Player {
  readonly position = signal(0);
  readonly length = signal(0);
  readonly playing = signal(false);
  readonly stepsPerSecond = signal(30);
  readonly atEnd = computed(() => this.position() >= this.length());

  private frame = 0;
  private lastTime = 0;
  private pending = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.pause());
  }

  load(length: number): void {
    this.stop();
    this.length.set(length);
  }

  toggle(): void {
    if (this.playing()) this.pause();
    else this.play();
  }

  play(): void {
    if (this.playing() || !this.length()) return;
    if (this.atEnd()) this.position.set(0);
    this.playing.set(true);
    this.pending = 0;
    this.lastTime = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  pause(): void {
    cancelAnimationFrame(this.frame);
    this.playing.set(false);
  }

  stop(): void {
    this.pause();
    this.position.set(0);
  }

  seek(position: number): void {
    this.pause();
    this.position.set(Math.max(0, Math.min(position, this.length())));
  }

  step(by: number): void {
    this.seek(this.position() + by);
  }

  /** Move forward by the steps that fit in `ms`, carrying the remainder over. */
  advance(ms: number): void {
    this.pending += (Math.min(ms, MAX_FRAME_MS) * this.stepsPerSecond()) / 1000;
    const whole = Math.floor(this.pending);
    this.pending -= whole;
    if (whole) this.position.update((p) => Math.min(p + whole, this.length()));
    if (this.atEnd()) this.pause();
  }

  private readonly tick = (now: number): void => {
    // A frame's timestamp can precede the play() call that requested it.
    this.advance(Math.max(0, now - this.lastTime));
    this.lastTime = now;
    if (this.playing()) this.frame = requestAnimationFrame(this.tick);
  };
}
