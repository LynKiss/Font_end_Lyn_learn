import { test, expect } from '@playwright/test';

for (const viewport of [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
]) {
  test(`homepage 3d canvas renders on ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);
    const result = await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      if (!canvas) return { hasCanvas: false, width: 0, height: 0, varied: 0 };
      const rect = canvas.getBoundingClientRect();
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) return { hasCanvas: true, width: rect.width, height: rect.height, varied: 0 };
      const points = [
        [0.5, 0.5],
        [0.35, 0.42],
        [0.65, 0.42],
        [0.38, 0.62],
        [0.68, 0.62],
        [0.5, 0.25],
        [0.5, 0.75],
      ];
      const seen = new Set<string>();
      for (const [px, py] of points) {
        const data = new Uint8Array(4);
        gl.readPixels(
          Math.floor(canvas.width * px),
          Math.floor(canvas.height * py),
          1,
          1,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          data,
        );
        seen.add(`${data[0]},${data[1]},${data[2]},${data[3]}`);
      }
      return { hasCanvas: true, width: rect.width, height: rect.height, varied: seen.size };
    });
    expect(result.hasCanvas).toBe(true);
    expect(result.width).toBeGreaterThan(100);
    expect(result.height).toBeGreaterThan(100);
    expect(result.varied).toBeGreaterThan(1);
  });
}
