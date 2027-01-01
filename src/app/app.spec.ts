import { DeferBlockBehavior, TestBed } from '@angular/core/testing';
import { App } from './app';
import { Player } from './player';

async function render() {
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  return { fixture, page: fixture.nativeElement as HTMLElement };
}

const option = (page: Element, name: string) =>
  [...page.querySelectorAll<HTMLElement>('[role=option]')].find(
    (o) => o.textContent.trim() === name,
  )!;

const barHeights = (lane: Element) =>
  [...lane.querySelectorAll<HTMLElement>('.bar')].map(
    (bar) => +bar.style.getPropertyValue('--ratio') * 100,
  );

describe('App', () => {
  // The test page has no WebGL, so 3D never loads and the flat bars stand in for it.
  beforeEach(() =>
    TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual }),
  );
  // Nor does it have popovers.
  beforeAll(() => (HTMLElement.prototype.showPopover ??= () => undefined));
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
    expect(page.querySelector('.algorithms')!.textContent).toContain('Pick 2 to 4 to race');
    page.querySelector<HTMLInputElement>('.algorithms input:not(:checked)')!.click();
    await fixture.whenStable();
    expect(checked().length).toBe(3);
    await pick('Race');
    expect(checked()).toEqual(['Heap']);
  });

  it('falls back to random numbers when a link is broken', async () => {
    history.replaceState(null, '', '#values=<b>&algorithms=heap');
    const { page } = await render();
    expect(page.querySelectorAll('.bar').length).toBe(44);
    expect(page.querySelector('[role=status]')!.textContent).toContain("doesn't work");
  });

  it('plays with Space, except while typing, and closes the panel with Escape', async () => {
    const { fixture, page } = await render();
    const player = TestBed.inject(Player);
    const button = (name: string) =>
      [...page.querySelectorAll('button')].find((b) => b.textContent.trim() === name)!;
    const press = (target: Element, key: string) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      target.dispatchEvent(event);
      return event;
    };
    document.body.append(page);

    // Stopping the event keeps the focused button from being pressed as well.
    expect(press(button('Race'), ' ').defaultPrevented).toBe(true);
    expect(player.playing()).toBe(true);
    press(page, ' ');
    expect(player.playing()).toBe(false);

    button('Details').click();
    await fixture.whenStable();
    button('Options').click();
    await fixture.whenStable();
    option(page, 'Your own').click();
    await fixture.whenStable();
    expect(press(page.querySelector('[type=text]')!, ' ').defaultPrevented).toBe(false);
    expect(player.playing()).toBe(false);

    press(page, 'Escape');
    await fixture.whenStable();
    expect(button('Details').getAttribute('aria-expanded')).toBe('false');
    press(page, 'Escape');
    await fixture.whenStable();
    expect(button('Details').getAttribute('aria-expanded')).toBe('false');
  });

  it('moves between the tabs with the arrow keys', async () => {
    const { fixture, page } = await render();
    page.querySelector<HTMLButtonElement>('.details')!.click();
    await fixture.whenStable();
    const selected = () => page.querySelector('[role=tab][aria-selected=true]')!;
    const press = async (key: string) => {
      selected().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      await fixture.whenStable();
    };
    expect(selected().textContent.trim()).toBe('Explain');
    await press('ArrowLeft');
    expect(selected().textContent.trim()).toBe('Options');
    await press('ArrowRight');
    await press('ArrowRight');
    expect(selected().textContent.trim()).toBe('Code');
    expect(page.querySelector('[role=tabpanel] app-code')).toBeTruthy();
  });

  it('offers to randomize only lists that can change', async () => {
    const { fixture, page } = await render();
    const click = async (name: string) => {
      [...page.querySelectorAll('button')].find((b) => b.textContent.trim() === name)!.click();
      await fixture.whenStable();
    };
    await click('Details');
    await click('Options');
    expect(page.textContent).toContain('Randomize List');
    option(page, 'Reversed').click();
    await fixture.whenStable();
    expect(page.textContent).not.toContain('Randomize List');
  });

  it('copies a link without touching the address, and forgets it when the numbers change', async () => {
    let copied = '';
    const writeText = async (text: string) => void (copied = text);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const { fixture, page } = await render();
    const click = async (name: string) => {
      [...page.querySelectorAll('button')].find((b) => b.textContent.trim() === name)!.click();
      await fixture.whenStable();
    };
    await click('Details');
    await click('Options');
    await click('Copy link');
    const status = page.querySelector('aside [role=status]')!;
    expect(copied).toMatch(/#values=[\d,]+&algorithms=heap$/);
    expect(location.hash).toBe('');
    expect(status.textContent).toBe('Link copied');
    await click('Randomize List');
    expect(status.textContent).toBe('');
  });

  it('drops an opened link from the address once the setup changes', async () => {
    history.replaceState(null, '', '#values=5,3,9,1&algorithms=heap');
    const { fixture, page } = await render();
    await fixture.whenStable();
    expect(location.hash).toBe('#values=5,3,9,1&algorithms=heap');
    page.querySelector<HTMLInputElement>('.algorithms input:not(:checked)')!.click();
    await fixture.whenStable();
    expect(location.hash).toBe('');
  });

  it('forgets a typing mistake when a link is opened', async () => {
    const { fixture, page } = await render();
    page.querySelector<HTMLButtonElement>('.details')!.click();
    await fixture.whenStable();
    page.querySelector<HTMLButtonElement>('#tab-Options')!.click();
    await fixture.whenStable();
    option(page, 'Your own').click();
    await fixture.whenStable();
    page.querySelector<HTMLInputElement>('[type=text]')!.value = 'abc';
    page.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    expect(page.querySelector('#custom-error')!.textContent).toContain('abc');
    history.replaceState(null, '', '#values=5,3,9,1&algorithms=heap');
    dispatchEvent(new Event('hashchange'));
    await fixture.whenStable();
    expect(page.querySelector('#custom-error')!.textContent).toBe('');
  });
});
