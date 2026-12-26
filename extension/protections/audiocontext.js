// SPDX-License-Identifier: GPL-3.0-only
(() => {
  const phase = Math.random() * Math.PI * 2;
  const modifiedChannels = new WeakSet();
  const typedArrayLength = Object.getOwnPropertyDescriptor(
    Object.getPrototypeOf(Float32Array.prototype), 'length',
  ).get;

  function perturbSamples(samples, length, amplitude) {
    for (let index = 0; index < length; index += 64) {
      const sample = samples[index];
      if (Number.isFinite(sample)) {
        samples[index] = sample + Math.sin(phase + index * 0.61803398875) * amplitude;
      }
    }
  }

  function reportUse() {
    window.postMessage('audiocontext-defender-alert', '*');
  }

  const buffer = globalThis.AudioBuffer?.prototype;
  if (buffer?.getChannelData) {
    const readChannel = buffer.getChannelData;
    buffer.getChannelData = {
      getChannelData(channel) {
        const samples = Reflect.apply(readChannel, this, arguments);
        if (!modifiedChannels.has(samples)) {
          modifiedChannels.add(samples);
          perturbSamples(samples, Reflect.apply(typedArrayLength, samples, []), 2e-7);
        }
        reportUse();
        return samples;
      },
    }.getChannelData;
  }

  const analyser = globalThis.AnalyserNode?.prototype;
  if (analyser?.getFloatFrequencyData) {
    const readSpectrum = analyser.getFloatFrequencyData;
    const binCount = Object.getOwnPropertyDescriptor(analyser, 'frequencyBinCount').get;
    analyser.getFloatFrequencyData = {
      getFloatFrequencyData(destination) {
        Reflect.apply(readSpectrum, this, arguments);
        const length = Reflect.apply(typedArrayLength, destination, []);
        const written = Math.min(length, Reflect.apply(binCount, this, []));
        perturbSamples(destination, written, 0.025);
        reportUse();
      },
    }.getFloatFrequencyData;
  }
})();
