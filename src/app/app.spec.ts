import { DeferBlockBehavior, TestBed } from '@angular/core/testing';
import { App } from './app';
import { Player } from './player';

async function render() {
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  return { fixture, page: fixture.nativeElement as HTMLElement };
}

const barHeights = (lane: Element) =>
  [...lane.querySelectorAll<HTMLElement>('.bar')].map(
    (bar) => +bar.style.getPropertyValue('--ratio') * 100,
  );

describe('App', () => {
  // The test page has no WebGL, so 3D never loads and the flat bars stand in for it.
  beforeEach(() =>
    TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual }),
  );
  afterEach(() => history.replaceState(null, '', location.pathname));

  it('starts with one algorithm and 44 bars', async () => {
    const { page } = await render();
    expect(page.querySelectorAll('.lane').length).toBe(1);
    expect(page.querySelectorAll('.bar').length).toBe(44);
  });

  it('races the linked algorithms on the same numbers and ranks them', async () => {
    history.replaceState(null, '', '#values=4,1,3,2&algorithms=bubble,merge');
    const { fixture, page } = await render();
    const lanes = [...page.querySelectorAll('.lane')];
    expect(lanes.map(barHeights)).toEqual([
      [100, 25, 75, 50],
      [100, 25, 75, 50],
    ]);
    const player = TestBed.inject(Player);
    player.seek(player.length());
    await fixture.whenStable();
    expect(lanes.map(barHeights)).toEqual([
      [25, 50, 75, 100],
      [25, 50, 75, 100],
    ]);
    // Bubble: 6 comparisons and 4 swaps. Merge: 5 comparisons and 8 overwrites.
    const text = (lane: Element, part: string) =>
      lane.querySelector(part)!.textContent.replace(/\s+/g, ' ').trim();
    expect(lanes.map((lane) => text(lane, '.place'))).toEqual(['1st place', '2nd place']);
    expect(lanes.map((lane) => text(lane, '.stats li:last-child'))).toEqual([
      '10 steps',
      '13 steps',
    ]);
    // Only the winner gets confetti.
    expect(lanes.map((lane) => lane.querySelectorAll('.place i').length > 0)).toEqual([
      true,
      false,
    ]);
  });

  it('keeps the first algorithm selected when a race ends', async () => {
    const { fixture, page } = await render();
    const pick = async (name: string) => {
      const button = [...page.querySelectorAll('button')].find(
        (b) => b.textContent.trim() === name,
      )!;
      button.click();
      await fixture.whenStable();
    };
    const checked = () =>
      [...page.querySelectorAll('.algorithms input:checked')].map((i) =>
        i.closest('label')!.textContent.trim(),
      );
    await pick('Race');
    expect(checked()).toEqual(['Heap', 'Quick']);
    const status = page.querySelector('[role=status]')!;
    expect(status.textContent).toContain('Pick up to 4');
    page.querySelector<HTMLInputElement>('.algorithms input:not(:checked)')!.click();
    await fixture.whenStable();
    expect(status.textContent).toBe('');
    await pick('Race');
    expect(checked()).toEqual(['Heap']);
  });

  it('falls back to random numbers when a link is broken', async () => {
    history.replaceState(null, '', '#values=<b>&algorithms=heap');
    const { page } = await render();
    expect(page.querySelectorAll('.bar').length).toBe(44);
    expect(page.querySelector('[role=status]')!.textContent).toContain("doesn't work");
  });
});
