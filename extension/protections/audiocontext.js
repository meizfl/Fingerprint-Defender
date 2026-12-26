// SPDX-License-Identifier: MPL-2.0
{
  const context = {
    "BUFFER": null,
    "getChannelData": function (e) {
      e.prototype.getChannelData = new Proxy(e.prototype.getChannelData, {
        apply(target, self, args) {
          const results_1 = Reflect.apply(target, self, args);
          //
          if (context.BUFFER !== results_1) {
            context.BUFFER = results_1;
            window.postMessage("audiocontext-defender-alert", '*');
            //
            const length = results_1.length;
            for (let i = 0; i < length; i += 100) {
              const index = Math.floor(Math.random() * length);
              if (index < length) {
                results_1[index] = results_1[index] + Math.random() * 0.0000001;
              }
            }
          }
          //
          return results_1;
        }
      });
    },
    "createAnalyser": function (e) {
      e.prototype.__proto__.createAnalyser = new Proxy(e.prototype.__proto__.createAnalyser, {
        apply(target, self, args) {
          const results_2 = Reflect.apply(target, self, args);
          //
          results_2.__proto__.getFloatFrequencyData = new Proxy(results_2.__proto__.getFloatFrequencyData, {
            apply(target, self, args) {
              const results_3 = Reflect.apply(target, self, args);
              window.postMessage("audiocontext-defender-alert", '*');
              //
              const data = args[0];
              const length = data.length;
              for (let i = 0; i < length; i += 100) {
                const index = Math.floor(Math.random() * length);
                if (index < length) {
                  data[index] = data[index] + Math.random() * 0.1;
                }
              }
              //
              return results_3;
            }
          });
          //
          return results_2;
        }
      });
    }
  };
  //
  if (globalThis.AudioBuffer) context.getChannelData(AudioBuffer);
  const patchedPrototypes = new Set();
  for (const audioContext of [globalThis.AudioContext, globalThis.OfflineAudioContext]) {
    if (!audioContext) continue;
    const prototype = Object.getPrototypeOf(audioContext.prototype);
    if (!prototype?.createAnalyser || patchedPrototypes.has(prototype)) continue;
    context.createAnalyser(audioContext);
    patchedPrototypes.add(prototype);
  }
}
