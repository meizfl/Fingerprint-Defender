{
  const installed = Symbol.for('fingerprint-defender.canvas.installed');

  function protect(realm) {
    const canvas = realm?.HTMLCanvasElement?.prototype;
    const context = realm?.CanvasRenderingContext2D?.prototype;
    if (!canvas || !context || Object.hasOwn(canvas, installed)) return;
    Object.defineProperty(canvas, installed, { value: true });

    const { getImageData, drawImage, fillRect } = context;
    const seed = Math.floor(Math.random() * 0x100000000);

    function addNoise(image, x, y) {
      const { data, width } = image;
      if (!(data instanceof realm.Uint8ClampedArray)) return image;
      for (let index = 0; index < data.length; index += 4) {
        if (data[index + 3] === 0) continue;
        const column = x + (index / 4) % width;
        const row = y + Math.floor(index / 4 / width);
        let sample = seed ^ Math.imul(column, 0x9e3779b1) ^ Math.imul(row, 0x85ebca77);
        sample = Math.imul(sample ^ (sample >>> 16), 0x7feb352d);
        sample ^= sample >>> 15;
        if ((sample & 31) !== 0) continue;
        for (let channel = 0; channel < 3; channel++) {
          const value = data[index + channel];
          const shift = ((sample >>> (channel * 4)) & 3) - 1;
          data[index + channel] = value > 252 ? value - Math.abs(shift) : value + shift;
        }
      }
      realm.postMessage('canvas-defender-alert', '*');
      return image;
    }

    function copyWithNoise(source) {
      if (!source.width || !source.height) return source;
      try {
        const copy = source.ownerDocument.createElement('canvas');
        copy.width = source.width;
        copy.height = source.height;
        const drawing = copy.getContext('2d');
        if (!drawing) return source;
        Reflect.apply(drawImage, drawing, [source, 0, 0]);
        // Blend on the copy without reading pixels back through the browser's
        // Canvas readback protection before the actual export.
        drawing.globalCompositeOperation = 'source-atop';
        drawing.globalAlpha = 1 / 64;
        let sample = seed;
        for (let index = 0; index < 128; index++) {
          sample = (Math.imul(sample, 1664525) + 1013904223) >>> 0;
          const x = Math.floor(sample / 0x100000000 * copy.width);
          sample = (Math.imul(sample, 1664525) + 1013904223) >>> 0;
          const y = Math.floor(sample / 0x100000000 * copy.height);
          drawing.fillStyle = sample < 0x80000000 ? '#000' : '#fff';
          Reflect.apply(fillRect, drawing, [x, y, 1, 1]);
        }
        realm.postMessage('canvas-defender-alert', '*');
        return copy;
      } catch {
        // Leave native handling in place for tainted canvases or failed allocations.
        return source;
      }
    }

    for (const method of ['toDataURL', 'toBlob']) {
      canvas[method] = new Proxy(canvas[method], {
        apply(target, source, args) {
          return Reflect.apply(target, copyWithNoise(source), args);
        },
      });
    }

    context.getImageData = new Proxy(getImageData, {
      apply(target, drawing, args) {
        const image = Reflect.apply(target, drawing, args);
        const x = Math.trunc(Number(args[0])) + Math.min(0, Math.trunc(Number(args[2])));
        const y = Math.trunc(Number(args[1])) + Math.min(0, Math.trunc(Number(args[3])));
        return addNoise(image, x, y);
      },
    });
  }

  protect(window);

  // The initial same-origin iframe document can be used synchronously before
  // Firefox runs its manifest content script.
  const iframe = HTMLIFrameElement.prototype;
  const getDocument = Object.getOwnPropertyDescriptor(iframe, 'contentDocument').get;
  for (const property of ['contentDocument', 'contentWindow']) {
    const descriptor = Object.getOwnPropertyDescriptor(iframe, property);
    if (!descriptor.configurable) continue;
    Object.defineProperty(iframe, property, {
      ...descriptor,
      get: new Proxy(descriptor.get, {
        apply(target, frame, args) {
          const result = Reflect.apply(target, frame, args);
          const frameDocument = property === 'contentDocument'
            ? result
            : Reflect.apply(getDocument, frame, []);
          if (frameDocument?.URL === 'about:blank' || frameDocument?.URL === 'about:srcdoc') {
            protect(frameDocument.defaultView);
          }
          return result;
        },
      }),
    });
  }

}
