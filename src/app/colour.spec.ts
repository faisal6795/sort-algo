import { barColour, fieldColour, scale } from './colour';

function luminance(colour: string): number {
  const [r, g, b] = colour.match(/\d+/g)!.map((c) => {
    const s = +c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const steps = Array.from({ length: 101 }, (_, i) => i / 100);

describe('colours', () => {
  it('keeps white text readable on every field', () => {
    const worst = Math.min(...steps.map((t) => 1.05 / (luminance(fieldColour(t)) + 0.05)));
    expect(worst).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps every bar distinct from its own field', () => {
    const worst = Math.min(
      ...steps.map((t) => (luminance(barColour(t)) + 0.05) / (luminance(fieldColour(t)) + 0.05)),
    );
    expect(worst).toBeGreaterThanOrEqual(3);
  });

  it('spans the values, including when they are all equal', () => {
    expect([5, 10, 15].map(scale([5, 10, 15]))).toEqual([0, 0.5, 1]);
    expect(scale([4, 4])(4)).toBe(0);
  });
});
