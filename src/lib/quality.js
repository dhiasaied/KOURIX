/** Rendering tiers. The app picks one at start and steps down if the frame rate drops. */
export const QUALITY = {
  high: { dpr: 1.75, shadows: 4096, crowd: 1.25, effects: true, samples: 4, segments: 640 },
  medium: { dpr: 1, shadows: 2048, crowd: 1.7, effects: true, samples: 0, segments: 480 },
  low: { dpr: 0.8, shadows: 1024, crowd: 2.6, effects: false, samples: 0, segments: 320, locked: true },
};

/** `?quality=high|medium|low` pins a tier, which is handy for testing. */
const forced = new URLSearchParams(location.search).get('quality');
if (QUALITY[forced]) QUALITY[forced].locked = true;

export const stepDown = (q) => (q === 'high' ? 'medium' : 'low');

/** Integrated GPUs are fill-rate bound here, so they render a little under native resolution. */
export const integratedGpu = () => /intel|mali|adreno [3-5]|swiftshader|basic render/i.test(gpuName());
let scale;
export const resolutionScale = () => (scale ??= integratedGpu() && innerWidth * innerHeight > 900000 ? 0.8 : 1);

export function detectQuality() {
  if (QUALITY[forced]) return forced;
  const touch = matchMedia('(pointer: coarse)').matches;
  const integrated = /intel|mali|adreno [3-5]|swiftshader|basic render/i.test(gpuName());
  const weak = (navigator.hardwareConcurrency ?? 8) <= 4 || (navigator.deviceMemory ?? 8) <= 4;
  if (touch && weak) return 'low';
  return touch || weak || integrated ? 'medium' : 'high';
}

function gpuName() {
  const gl = document.createElement('canvas').getContext('webgl2');
  const info = gl?.getExtension('WEBGL_debug_renderer_info');
  const name = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return name;
}

export function hasWebGL() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}
