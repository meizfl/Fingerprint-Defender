(() => {
  const alerts = new Set([
    'canvas-defender-alert',
    'audiocontext-defender-alert',
    'font-defender-alert',
    'webgl-defender-alert',
    'webgpu-defender-alert',
  ]);
  let lastSent = -Infinity;

  window.addEventListener('message', (event) => {
    if (event.source !== window || !alerts.has(event.data)) return;
    const now = performance.now();
    if (now - lastSent < 1000) return;
    lastSent = now;
    chrome.runtime.sendMessage({ type: 'fingerprint-defender-alert' }, () => {
      void chrome.runtime.lastError;
    });
  });
})();
