// SPDX-License-Identifier: MPL-2.0
{
  const rand = {
    "sign": function () {
      return Math.random() < 0.5 ? -1 : 1;
    },
    "noise": function () {
      const r = Math.random();
      return r < 0.7 ? 0 : (r < 0.85 ? 1 : -1);
    }
  };
  //
  Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
    "get": new Proxy(Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetHeight").get, {
      apply(target, self, args) {
        try {
          const height = Math.floor(self.getBoundingClientRect().height);
          const valid = height && rand.sign() === 1;
          const result = valid ? height + rand.noise() : height;
          //
          if (valid && result !== height) {
            window.postMessage("font-defender-alert", '*');
          }
          //
          return Math.max(0, result);
        } catch (e) {
          //return Reflect.apply(target, self, args);
        }
      }
    })
  });
  //
  Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
    "get": new Proxy(Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetWidth").get, {
      apply(target, self, args) {
        try {
          const width = Math.floor(self.getBoundingClientRect().width);
          const valid = width && rand.sign() === 1;
          const result = valid ? width + rand.noise() : width;
          //
          if (valid && result !== width) {
            window.postMessage("font-defender-alert", '*');
          }
          //
          return Math.max(0, result);
        } catch (e) {
          //return Reflect.apply(target, self, args);
        }
      }
    })
  });
}
