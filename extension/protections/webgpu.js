{
  const limitNames = [
    'maxBufferSize',
    'maxUniformBufferBindingSize',
    'maxStorageBufferBindingSize',
    'maxComputeWorkgroupStorageSize',
  ];
  const limitOffsets = limitNames.map(() => 4 * (1 + Math.floor(Math.random() * 64)));
  const colorScales = Array.from({ length: 3 }, () => 0.99 + Math.random() * 0.02);
  const bufferScale = 0.9999 + Math.random() * 0.0002;
  const protectedLimits = new WeakSet();
  const alert = () => window.postMessage('webgpu-defender-alert', '*');

  for (const owner of [globalThis.GPUAdapter, globalThis.GPUDevice]) {
    const prototype = owner?.prototype;
    if (!prototype) continue;
    const descriptor = Object.getOwnPropertyDescriptor(prototype, 'limits');
    if (!descriptor?.get || !descriptor.configurable) continue;

    Object.defineProperty(prototype, 'limits', {
      ...descriptor,
      get: new Proxy(descriptor.get, {
        apply(target, self, args) {
          const limits = Reflect.apply(target, self, args);
          if (!protectedLimits.has(limits)) {
            protectedLimits.add(limits);
            for (const [index, name] of limitNames.entries()) {
              const value = limits[name];
              const offset = limitOffsets[index];
              if (Number.isSafeInteger(value) && value > offset) {
                Object.defineProperty(limits, name, {
                  configurable: true,
                  enumerable: true,
                  get: () => value - offset,
                });
              }
            }
          }
          alert();
          return limits;
        },
      }),
    });
  }

  const encoder = globalThis.GPUCommandEncoder?.prototype;
  if (encoder?.beginRenderPass) {
    encoder.beginRenderPass = new Proxy(encoder.beginRenderPass, {
      apply(target, self, args) {
        const descriptor = args[0];
        const attachments = descriptor?.colorAttachments;
        if (Array.isArray(attachments) && attachments[0]?.clearValue != null) {
          const first = attachments[0];
          const color = first.clearValue;
          const arrayColor = Array.isArray(color) || ArrayBuffer.isView(color);
          const components = arrayColor ? [0, 1, 2] : ['r', 'g', 'b'];
          const adjusted = arrayColor ? Array.from(color) : { ...color };
          for (const [index, key] of components.entries()) {
            const value = color[key];
            if (Number.isFinite(value)) adjusted[key] = value * colorScales[index];
          }
          args[0] = {
            ...descriptor,
            colorAttachments: [{ ...first, clearValue: adjusted }, ...attachments.slice(1)],
          };
          alert();
        }
        return Reflect.apply(target, self, args);
      },
    });
  }

  const queue = globalThis.GPUQueue?.prototype;
  if (queue?.writeBuffer) {
    queue.writeBuffer = new Proxy(queue.writeBuffer, {
      apply(target, self, args) {
        const data = args[2];
        const offset = args[3] ?? 0;
        const size = args[4] ?? data?.length - offset;
        if (data instanceof Float32Array && Number.isSafeInteger(offset) &&
            Number.isSafeInteger(size) && offset >= 0 && size > 0 && offset + size <= data.length) {
          const copy = new Float32Array(data);
          copy[offset + Math.floor(size / 2)] *= bufferScale;
          args[2] = copy;
          alert();
        }
        return Reflect.apply(target, self, args);
      },
    });
  }
}
