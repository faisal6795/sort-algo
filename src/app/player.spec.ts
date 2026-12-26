import { TestBed } from '@angular/core/testing';
import { Player } from './player';

describe('Player', () => {
  let player: Player;

  beforeEach(() => {
    player = TestBed.inject(Player);
    player.load(10);
  });

  afterEach(() => player.pause());

  it('advances at the chosen speed and carries part steps over', () => {
    player.stepsPerSecond.set(15);
    player.advance(100);
    expect(player.position()).toBe(1);
    player.advance(100);
    expect(player.position()).toBe(3);
  });

  it('keeps its position when paused and resumes from it', () => {
    player.seek(4);
    player.play();
    player.pause();
    expect(player.position()).toBe(4);
    player.play();
    expect(player.position()).toBe(4);
  });

  it('stops at the end, then replays from the start', () => {
    player.stepsPerSecond.set(1000);
    player.play();
    player.advance(100);
    expect(player.position()).toBe(10);
    expect(player.playing()).toBe(false);
    player.play();
    expect(player.position()).toBe(0);
  });

  it('keeps stepping and seeking inside the run', () => {
    player.step(-1);
    expect(player.position()).toBe(0);
    player.seek(99);
    expect(player.position()).toBe(10);
    player.step(-1);
    expect(player.position()).toBe(9);
  });

  it('goes back to the start when stopped or loaded', () => {
    player.seek(5);
    player.stop();
    expect(player.position()).toBe(0);
    player.seek(5);
    player.load(3);
    expect([player.position(), player.length()]).toEqual([0, 3]);
  });
});
