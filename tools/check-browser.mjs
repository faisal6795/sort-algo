// Checks what the unit tests can't, in Chrome and in WebKit, Safari's engine: `npm run check:browser`.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium, webkit } from 'playwright-core';

// Any path has to work, so this is one the build knows nothing about.
const site = 'http://localhost/some/path/';
const dist = fileURLToPath(new URL('../dist/', import.meta.url));

const checks = {
  async 'a finished racer keeps its picture and stops drawing'(page) {
    // Heap finishes long before bubble.
    await open(page, `#values=${values(40)}&algorithms=heap,bubble`);
    const position = page.getByLabel('Position');
    const end = +(await position.getAttribute('max'));
    const [heap, bubble] = await page.locator('canvas').all();
    await position.fill(`${end - 10}`);
    assert.equal(await page.locator('.place').count(), 1, 'only heap has finished');
    const before = await picture(heap);
    const drawsBefore = [await draws(heap), await draws(bubble)];
    await position.fill(`${end}`);
    await page.getByText('2nd').waitFor();
    assert.ok(before.equals(await picture(heap)), 'the finished racer changed');
    assert.equal(await draws(heap), drawsBefore[0], 'the finished racer was drawn again');
    assert.ok((await draws(bubble)) > drawsBefore[1], 'the other racer was not drawn');
  },

  async 'the 3D view comes back after the browser drops it'(page) {
    await open(page, `#values=${values(40)}&algorithms=heap`);
    const canvas = page.locator('canvas');
    const before = await picture(canvas);
    await canvas.evaluate(async (element) => {
      const context = element.getContext('webgl2').getExtension('WEBGL_lose_context');
      const event = (name) =>
        new Promise((resolve) => element.addEventListener(name, resolve, { once: true }));
      const lost = event('webglcontextlost');
      context.loseContext();
      await lost;
      // The browser refuses to restore it until the lost event is over.
      await new Promise((resolve) => setTimeout(resolve));
      const restored = event('webglcontextrestored');
      context.restoreContext();
      await restored;
    });
    assert.ok(before.equals(await picture(canvas)), 'the picture did not come back');
  },

  async 'flat bars and a message stand in when 3D cannot download'(page) {
    // The 3D view is the only script that the page doesn't name up front.
    const index = readFileSync(`${dist}index.html`, 'utf8');
    const lazy = readdirSync(dist).filter((file) => file.endsWith('.js') && !index.includes(file));
    assert.equal(lazy.length, 1, 'expected one script to load later');
    await page.route(`**/${lazy[0]}`, (route) => route.abort());
    await page.goto(site);
    const button = page.getByRole('button', { name: '3D', exact: true });
    const message = page.getByText("3D couldn't load");
    await message.waitFor();
    assert.equal(await button.getAttribute('aria-pressed'), 'false');
    assert.ok(await page.locator('.bar').first().isVisible(), 'no flat bars');
    // Choosing an algorithm clears the message, and asking for 3D again brings it back.
    await menuButton(page).click();
    await page.getByRole('radio', { name: 'Quick' }).click({ force: true });
    await message.waitFor({ state: 'detached' });
    await button.click();
    await message.waitFor();
    assert.equal(await button.getAttribute('aria-pressed'), 'false');
  },

  async 'the 3D view keeps following the sort after a click'(page) {
    await open(page, `#values=${values(40)}&algorithms=heap`);
    const canvas = page.locator('canvas');
    const reset = page.getByRole('button', { name: 'Reset view' });
    await canvas.click();
    await picture(canvas);
    assert.equal(await reset.count(), 0, 'a click counted as turning the view');
    const { x, y, width, height } = await canvas.boundingBox();
    await page.mouse.move(x + width / 2, y + height / 2);
    await page.mouse.down();
    await page.mouse.move(x + width / 2 + 80, y + height / 2, { steps: 5 });
    await page.mouse.up();
    await reset.click();
    await reset.waitFor({ state: 'detached' });
  },

  async 'switching between 3D and flat bars moves nothing else'(page) {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, `#values=${values(20)}&algorithms=heap,quick,merge`);
    const button = page.getByRole('button', { name: '3D', exact: true });
    const places = () =>
      page.locator('h2, .stats, footer button').evaluateAll((all) =>
        all.map((element) => {
          const { x, y } = element.getBoundingClientRect();
          return [x, y];
        }),
      );
    const before = await places();
    await button.click();
    assert.equal(await page.locator('canvas').count(), 3, 'the blocks left before they were flat');
    assert.deepEqual(await places(), before);
    await page.locator('canvas').first().waitFor({ state: 'detached' });
    assert.ok(await page.locator('.bar').first().isVisible(), 'no flat bars');
    assert.deepEqual(await places(), before);
    // A second click during the turn goes back.
    await button.click();
    await page.locator('canvas').first().waitFor();
    await button.click();
    await button.click();
    await page.locator('.bar').first().waitFor({ state: 'detached' });
    assert.equal(await page.locator('canvas').count(), 3);
    assert.deepEqual(await places(), before);
  },

  async 'the place fits beside the name on phones'(page) {
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 700 });
      await open(page, `#values=${values(20)}&algorithms=heap,selection,insertion,merge`);
      const position = page.getByLabel('Position');
      await position.fill(await position.getAttribute('max'));
      await page.locator('.place').nth(3).waitFor();
      const lanes = await page.locator('.lane').evaluateAll((all) =>
        all.map((lane) => {
          const [name, place, counts] = ['h2', '.place', '.stats'].map((selector) =>
            lane.querySelector(selector).getBoundingClientRect(),
          );
          return (
            place.left >= name.right && place.right <= counts.right && place.bottom <= counts.top
          );
        }),
      );
      assert.deepEqual(lanes, [true, true, true, true], `at ${width}px`);
      await page.goto('about:blank');
    }
  },

  async 'racers that leave give their graphics context back'(page) {
    await open(page, `#values=${values(10)}&algorithms=heap,quick,merge`);
    const leaving = page.locator('canvas').last();
    const context = await leaving.evaluateHandle((element) => element.getContext('webgl2'));
    await menuButton(page).click();
    await page.getByRole('checkbox', { name: 'Merge' }).click({ force: true });
    await page.waitForFunction((gl) => gl.isContextLost(), context);
  },

  async 'the algorithm menu answers to the mouse and the keyboard'(page) {
    await open(page, '');
    const button = menuButton(page);
    const menu = page.locator('#algorithms');
    await button.click();
    const colours = await menu
      .locator('.chip span')
      .evaluateAll((all) => all.map((name) => getComputedStyle(name).color));
    assert.equal(new Set(colours).size, 1, 'the chosen name has another colour');
    await menu.getByText('Shell').click({ force: true });
    await menu.waitFor({ state: 'hidden' });
    await page.getByText('Shell sort', { exact: true }).waitFor();

    // The arrow keys try one after another, and Enter closes.
    await button.click();
    await page.getByRole('radio', { name: 'Shell' }).focus();
    await page.keyboard.press('ArrowRight');
    await page.getByText('Merge sort').waitFor();
    assert.ok(await menu.isVisible(), 'an arrow key closed the menu');
    await page.keyboard.press('Enter');
    await menu.waitFor({ state: 'hidden' });

    await page.getByRole('button', { name: 'Details' }).click();
    // Starting a race opens the menu, ready to pick from.
    await page.getByRole('button', { name: 'Race' }).click();
    await menu.getByText('Pick 2 to 4 to race').waitFor();
    await page.waitForFunction(() => document.activeElement.closest('#algorithms'));
    await menu.getByText('Radix').click({ force: true });
    await page.getByRole('checkbox', { name: 'Heap' }).focus();
    await page.keyboard.press('Space');
    await page.getByText('Heap sort').waitFor();
    assert.equal(await page.locator('.lane').count(), 4);
    assert.ok(await page.getByRole('checkbox', { name: 'Bubble' }).isDisabled(), 'a fifth fits');
    assert.equal(await page.getByRole('button', { name: 'Pause' }).count(), 0, 'Space also played');
    await page.keyboard.press('Escape');
    await menu.waitFor({ state: 'hidden' });
    assert.ok(await page.locator('#panel').isVisible(), 'Escape closed the panel too');
  },

  async 'the algorithm menu fits on every screen'(page) {
    const sizes = [
      [320, 568],
      [360, 740],
      [390, 844],
      [568, 320],
      [844, 390],
      [768, 1024],
    ];
    for (const [width, height] of [...sizes, [820, 700], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      await open(page, `#values=${values(20)}&algorithms=heap,selection,insertion,merge`);
      for (const racing of [true, false]) {
        if (!racing) await page.getByRole('button', { name: 'Race' }).click();
        await menuButton(page).click();
        const [home, button, tools, menu, play, scrub] = await Promise.all(
          ['.home', '.picker', '.tools', '#algorithms', '.play', '.scrub'].map((s) =>
            page.locator(s).boundingBox(),
          ),
        );
        const at = `at ${width}x${height}`;
        assert.ok(home.x + home.width <= button.x, `the button covers the name ${at}`);
        const beside = tools.y < button.y + button.height;
        assert.ok(!beside || button.x + button.width <= tools.x, `it covers the tools ${at}`);
        assert.ok(tools.x + tools.width <= width, `the tools are cut off ${at}`);
        assert.ok(play.x + play.width <= scrub.x, `play is not before the timeline ${at}`);
        assert.ok(menu.x >= 0 && menu.x + menu.width <= width, `the menu is too wide ${at}`);
        assert.ok(menu.y + menu.height <= height, `the menu is too tall ${at}`);
        await page.keyboard.press('Escape');
      }
      await page.goto('about:blank');
    }
  },

  async 'the sheet springs back from a short pull and closes on a long one'(page) {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, '');
    await page.getByRole('button', { name: 'Details' }).click();
    const sheet = page.getByRole('dialog');
    await sheet.waitFor();
    await picture(sheet);
    const { x, y } = await sheet.boundingBox();
    const pull = async (distance) => {
      await page.mouse.move(x + 195, y + 10);
      await page.mouse.down();
      await page.mouse.move(x + 195, y + 10 + distance, { steps: 5 });
      // Slow enough not to count as a flick.
      await page.waitForTimeout(200);
      await page.mouse.up();
    };
    await pull(60);
    await picture(sheet);
    assert.equal((await sheet.boundingBox()).y, y, 'the sheet did not spring back');
    assert.equal(await page.evaluate(() => `${getSelection()}`), '', 'the pull selected text');
    await pull(300);
    await sheet.waitFor({ state: 'detached' });
  },

  async 'the app runs without a slash at the end of its address'(page) {
    await page.goto(site.slice(0, -1));
    await page.locator('canvas').waitFor();
    await page.getByRole('button', { name: 'Details' }).click();
    await page.getByRole('tab', { name: 'Code' }).click();
    await page.getByText('function siftDown').waitFor();
  },

  async 'a dropdown answers to the mouse and the keyboard'(page) {
    await open(page, '');
    await page.getByRole('button', { name: 'Details' }).click();
    await page.getByRole('tab', { name: 'Code' }).click();
    const button = page.getByRole('combobox', { name: 'Language' });
    const list = page.getByRole('listbox');
    await button.click();
    await list.getByRole('option', { name: 'Python' }).click();
    await page.getByText('def sift_down').waitFor();
    await list.waitFor({ state: 'hidden' });

    await button.press('ArrowDown');
    await list.waitFor();
    await page.keyboard.type('ru');
    await page.keyboard.press('Space');
    await page.getByText('fn sift_down').waitFor();
    assert.equal(await page.getByRole('button', { name: 'Pause' }).count(), 0, 'Space also played');

    await button.press('ArrowDown');
    await list.waitFor();
    await page.keyboard.press('Escape');
    await list.waitFor({ state: 'hidden' });
    assert.ok(await button.isVisible(), 'Escape closed the panel too');
  },

  async 'a dropdown that is half scrolled away stays open'(page) {
    await page.setViewportSize({ width: 844, height: 390 });
    await open(page, '');
    await page.getByRole('button', { name: 'Details' }).click();
    await page.getByRole('tab', { name: 'Options' }).click();
    const button = page.getByRole('combobox', { name: 'Numbers' });
    await button.evaluate((element) => {
      const pane = element.closest('.pane');
      pane.scrollTop += element.getBoundingClientRect().top - pane.getBoundingClientRect().top + 24;
    });
    await picture(page.locator('.pane'));
    const { x, y, height } = await button.boundingBox();
    await page.mouse.click(x + 40, y + height - 8);
    await picture(page.locator('.pane'));
    assert.ok(await page.getByRole('listbox').isVisible(), 'the list closed');
  },
};

const values = (n) => Array.from({ length: n }, (_, i) => ((i * 17) % n) + 1).join(',');
const menuButton = (page) => page.getByRole('button', { name: /^Algorithm/ });
const draws = (canvas) => canvas.evaluate((element) => element.draws);

/** The element once two frames have passed, so every pending drawing is in it. */
async function picture(element) {
  await element.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );
  return element.screenshot();
}

async function open(page, hash) {
  await page.goto(site + hash);
  await page.locator('canvas').first().waitFor();
}

assert.ok(existsSync(`${dist}index.html`), 'Build the app first: npm run build');
const browsers = {
  // Machines without a graphics card, such as GitHub's, draw in software.
  Chrome: () => chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] }),
  WebKit: () => webkit.launch(),
};
for (const [browserName, launch] of Object.entries(browsers)) {
  const browser = await launch();
  for (const [name, check] of Object.entries(checks)) {
    // Without motion there is no animation to wait for.
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    page.setDefaultTimeout(15_000);
    await page.route('http://localhost/**', (route) => {
      const { pathname } = new URL(route.request().url());
      const file = dist + (pathname.slice('/some/path/'.length) || 'index.html');
      const found = pathname.startsWith('/some/path') && existsSync(file);
      return route.fulfill(found ? { path: file } : { status: 404 });
    });
    await page.addInitScript(() => {
      const { drawElementsInstanced } = WebGL2RenderingContext.prototype;
      WebGL2RenderingContext.prototype.drawElementsInstanced = function (...args) {
        this.canvas.draws = (this.canvas.draws ?? 0) + 1;
        return drawElementsInstanced.apply(this, args);
      };
    });
    try {
      await check(page);
      console.log(`ok in ${browserName}: ${name}`);
    } catch (error) {
      process.exitCode = 1;
      console.error(`FAILED in ${browserName}: ${name}\n${error.message}`);
    }
    await page.close();
  }
  await browser.close();
}
