// Checks what the unit tests can't, the 3D view and dragging, in Chrome: `npm run check:browser`.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const site = 'http://localhost/sorting/';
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
    await pull(300);
    await sheet.waitFor({ state: 'detached' });
  },
};

const values = (n) => Array.from({ length: n }, (_, i) => ((i * 17) % n) + 1).join(',');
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
const browser = await chromium.launch({
  channel: 'chrome',
  // Machines without a graphics card, such as GitHub's, draw in software.
  args: ['--enable-unsafe-swiftshader'],
});
for (const [name, check] of Object.entries(checks)) {
  // Without motion there is no animation to wait for.
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(15_000);
  await page.route(`${site}**`, (route) => {
    const path = new URL(route.request().url()).pathname.replace('/sorting/', '') || 'index.html';
    return route.fulfill({ path: dist + path });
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
    console.log(`ok: ${name}`);
  } catch (error) {
    process.exitCode = 1;
    console.error(`FAILED: ${name}\n${error.message}`);
  }
  await page.close();
}
await browser.close();
