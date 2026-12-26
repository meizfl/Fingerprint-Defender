(() => {
  if (location.pathname !== '/chrome') return;

  // BrowserLeaks uses this property to decide whether to start its scan.
  if (Object.getOwnPropertyDescriptor(window, 'chrome')?.writable) {
    window.chrome = undefined;
  }
})();
