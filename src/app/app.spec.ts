import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { Player } from './player';

async function render() {
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  return { fixture, page: fixture.nativeElement as HTMLElement };
}

const barHeights = (lane: Element) =>
  [...lane.querySelectorAll<HTMLElement>('.bar')].map((bar) => parseFloat(bar.style.height));

describe('App', () => {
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
    expect(lanes[0].textContent).toContain('Place 1, 10 steps');
    expect(lanes[1].textContent).toContain('Place 2, 13 steps');
  });

  it('keeps the first algorithm selected when a race ends', async () => {
    const { fixture, page } = await render();
    const pick = async (name: string) => {
      const label = [...page.querySelectorAll('label')].find((l) => l.textContent.trim() === name)!;
      label.querySelector('input')!.click();
      await fixture.whenStable();
    };
    const checked = () =>
      [...page.querySelectorAll('.setup input:checked')].map((i) =>
        i.closest('label')!.textContent.trim(),
      );
    await pick('Race');
    expect(checked()).toEqual(['Heap', 'Quick']);
    await pick('Single');
    expect(checked()).toEqual(['Heap']);
  });

  it('falls back to random numbers when a link is broken', async () => {
    history.replaceState(null, '', '#values=<b>&algorithms=heap');
    const { page } = await render();
    expect(page.querySelectorAll('.bar').length).toBe(44);
    expect(page.querySelector('[role=status]')!.textContent).toContain("doesn't work");
  });
});
