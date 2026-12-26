{
  const pick = (values) => values[Math.floor(Math.random() * values.length)];
  const alert = () => window.postMessage('webgl-defender-alert', '*');
  const bufferScale = 1 + Math.random() * 0.1;
  const vendor = pick(['WebKit', 'Mozilla', 'Google Inc.']);
  const renderer = pick(['WebKit WebGL', 'ANGLE', 'OpenGL']);
  const unmaskedVendor = pick(['Intel', 'AMD', 'NVIDIA', 'Google Inc.']);
  const unmaskedRenderer = pick(['Graphics', 'HD Graphics', 'OpenGL Renderer', 'ANGLE Renderer']);
  const parameterOverrides = new Map([
    [7936, vendor],
    [7937, renderer],
    [37445, unmaskedVendor],
    [37446, unmaskedRenderer],
  ]);

  for (const context of [globalThis.WebGLRenderingContext, globalThis.WebGL2RenderingContext]) {
    if (!context) continue;
    const prototype = context.prototype;

    prototype.getParameter = new Proxy(prototype.getParameter, {
      apply(target, self, args) {
        const value = Reflect.apply(target, self, args);
        const parameter = Number(args[0]);
        alert();
        if (typeof value === 'string' && parameterOverrides.has(parameter)) {
          return parameterOverrides.get(parameter);
        }
        return value;
      },
    });

    prototype.bufferData = new Proxy(prototype.bufferData, {
      apply(target, self, args) {
        const data = args[1];
        const offset = args[3] ?? 0;
        const count = args[4] || data?.length - offset;
        if (data instanceof Float32Array && Number.isSafeInteger(offset) &&
            Number.isSafeInteger(count) && offset >= 0 && count > 0 && offset + count <= data.length) {
          const copy = new Float32Array(data);
          copy[offset + Math.floor(count / 2)] *= bufferScale;
          args[1] = copy;
          alert();
        }
        return Reflect.apply(target, self, args);
      },
    });
  }
}
