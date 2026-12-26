// SPDX-License-Identifier: GPL-3.0-only
(() => {
  const element = globalThis.HTMLElement?.prototype;
  if (!element) return;

  const seed = Math.floor(Math.random() * 0x100000000);

  for (const [dimension, salt] of [
    ['offsetWidth', 0x9e3779b9],
    ['offsetHeight', 0x85ebca6b],
  ]) {
    const descriptor = Object.getOwnPropertyDescriptor(element, dimension);
    if (!descriptor?.get || !descriptor.configurable) continue;

    const measure = descriptor.get;
    Object.defineProperty(element, dimension, {
      ...descriptor,
      get() {
        const pixels = Reflect.apply(measure, this, []);
        if (pixels <= 1) return pixels;

        // Equal measurements in one document receive the same adjustment.
        // Using the native offset first preserves layout and rounding semantics.
        const mixed = Math.imul((seed ^ pixels) >>> 0, salt);
        const adjustment = ((mixed >>> 24) % 3) - 1;
        if (adjustment !== 0) window.postMessage('font-defender-alert', '*');
        return pixels + adjustment;
      },
    });
  }
})();
