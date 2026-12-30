/* SPDX-License-Identifier: AGPL-3.0-or-later
 * Copyright (C) 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
 */

export const DEFAULT_CONFIG = Object.freeze({
  wavelengthNm: 532,
  slitWidthUm: 30,
  slitPeriodUm: 100,
  slitCount: 2,
  distanceM: 1,
  mode: "fraunhofer",
  samples: 8192,
  sampleSpacingUm: 0.5
});

const isPowerOfTwo = (value) => Number.isInteger(value) && value > 0 && (value & (value - 1)) === 0;

/** Radix-2 FFT. The inverse transform is normalized by N. */
export function fft(realInput, imagInput = new Float64Array(realInput.length), inverse = false) {
  const n = realInput.length;
  if (!isPowerOfTwo(n)) throw new RangeError("FFT length must be a positive power of two.");
  if (imagInput.length !== n) throw new RangeError("Real and imaginary arrays must have the same length.");

  const real = Float64Array.from(realInput);
  const imag = Float64Array.from(imagInput);

  for (let i = 1, j = 0; i < n; i += 1) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [real[i], real[j]] = [real[j], real[i]];
      [imag[i], imag[j]] = [imag[j], imag[i]];
    }
  }

  for (let size = 2; size <= n; size <<= 1) {
    const half = size >> 1;
    const angle = (inverse ? 2 : -2) * Math.PI / size;
    const stepReal = Math.cos(angle);
    const stepImag = Math.sin(angle);
    for (let start = 0; start < n; start += size) {
      let twiddleReal = 1;
      let twiddleImag = 0;
      for (let offset = 0; offset < half; offset += 1) {
        const even = start + offset;
        const odd = even + half;
        const oddReal = real[odd] * twiddleReal - imag[odd] * twiddleImag;
        const oddImag = real[odd] * twiddleImag + imag[odd] * twiddleReal;
        real[odd] = real[even] - oddReal;
        imag[odd] = imag[even] - oddImag;
        real[even] += oddReal;
        imag[even] += oddImag;
        const nextReal = twiddleReal * stepReal - twiddleImag * stepImag;
        twiddleImag = twiddleReal * stepImag + twiddleImag * stepReal;
        twiddleReal = nextReal;
      }
    }
  }

  if (inverse) {
    for (let i = 0; i < n; i += 1) {
      real[i] /= n;
      imag[i] /= n;
    }
  }
  return { real, imag };
}

/**
 * Return classroom-scale quantities derived from the current slit experiment.
 * The fringe spacing uses the small-angle Fraunhofer approximation. The
 * Fresnel number is a regime indicator, not a sharp boundary.
 */
export function calculateTeachingMetrics(config = {}) {
  const settings = { ...DEFAULT_CONFIG, ...config };
  const wavelengthM = settings.wavelengthNm * 1e-9;
  const slitWidthM = settings.slitWidthUm * 1e-6;
  const slitPeriodM = settings.slitPeriodUm * 1e-6;
  const distanceM = settings.distanceM;
  if (!(wavelengthM > 0) || !(slitWidthM > 0) || !(slitPeriodM > 0) || !(distanceM > 0)) {
    throw new RangeError("Wavelength, slit dimensions and distance must be positive.");
  }
  if (!Number.isInteger(settings.slitCount) || settings.slitCount < 1) {
    throw new RangeError("Slit count must be a positive integer.");
  }
  const fringeSpacingMm = settings.slitCount > 1
    ? wavelengthM * distanceM / slitPeriodM * 1e3
    : null;
  const firstMinimumMrad = wavelengthM / slitWidthM * 1e3;
  // The Fresnel-number convention uses the aperture half-width (a / 2).
  const fresnelNumber = (slitWidthM / 2) ** 2 / (wavelengthM * distanceM);
  const regime = fresnelNumber < 0.1 ? "fraunhofer" : fresnelNumber < 1 ? "transition" : "fresnel";
  return { fringeSpacingMm, firstMinimumMrad, fresnelNumber, regime };
}

/** Build a one-dimensional binary transmission mask for equally spaced slits. */
export function createSlitAperture(config = {}) {
  const samples = config.samples ?? DEFAULT_CONFIG.samples;
  const dx = (config.sampleSpacingUm ?? DEFAULT_CONFIG.sampleSpacingUm) * 1e-6;
  const slitWidth = (config.slitWidthUm ?? DEFAULT_CONFIG.slitWidthUm) * 1e-6;
  const slitPeriod = (config.slitPeriodUm ?? DEFAULT_CONFIG.slitPeriodUm) * 1e-6;
  const slitCount = config.slitCount ?? DEFAULT_CONFIG.slitCount;

  if (!isPowerOfTwo(samples)) throw new RangeError("Sample count must be a power of two.");
  if (!(dx > 0) || !(slitWidth > 0) || !(slitPeriod > 0)) throw new RangeError("Optical dimensions must be positive.");
  if (!Number.isInteger(slitCount) || slitCount < 1) throw new RangeError("Slit count must be a positive integer.");

  const real = new Float64Array(samples);
  const imag = new Float64Array(samples);
  const openSamples = [];
  for (let index = 0; index < samples; index += 1) {
    const x = (index - samples / 2) * dx;
    let transmitted = false;
    for (let slit = 0; slit < slitCount; slit += 1) {
      const center = (slit - (slitCount - 1) / 2) * slitPeriod;
      if (Math.abs(x - center) <= slitWidth / 2) {
        transmitted = true;
        break;
      }
    }
    if (transmitted) {
      real[index] = 1;
      openSamples.push(index);
    }
  }
  return { real, imag, dx, openSamples: openSamples.length };
}

/** Analytic Fraunhofer intensity for N identical, equally spaced slits. */
export function fraunhoferIntensity(thetaRad, wavelengthM, slitWidthM, slitPeriodM, slitCount) {
  if (!(wavelengthM > 0) || !(slitWidthM > 0) || !(slitPeriodM > 0)) {
    throw new RangeError("Wavelength and slit dimensions must be positive.");
  }
  if (!Number.isInteger(slitCount) || slitCount < 1) throw new RangeError("Slit count must be a positive integer.");
  const alpha = Math.PI * slitWidthM * Math.sin(thetaRad) / wavelengthM;
  const beta = Math.PI * slitPeriodM * Math.sin(thetaRad) / wavelengthM;
  const envelope = Math.abs(alpha) < 1e-12 ? 1 : (Math.sin(alpha) / alpha) ** 2;
  const nearestOrder = Math.round(beta / Math.PI);
  const atPrincipalOrder = Math.abs(beta - nearestOrder * Math.PI) < 1e-10;
  const arrayFactor = atPrincipalOrder ? slitCount : Math.sin(slitCount * beta) / Math.sin(beta);
  return envelope * (arrayFactor / slitCount) ** 2;
}

function shiftedSpectrum(real, imag, dx, wavelengthM, distanceM) {
  const n = real.length;
  const x = new Float64Array(n);
  const frequency = new Float64Array(n);
  const intensity = new Float64Array(n);
  let maximum = 0;
  for (let out = 0; out < n; out += 1) {
    const frequencyIndex = out - n / 2;
    const sourceIndex = (frequencyIndex + n) % n;
    const spatialFrequency = frequencyIndex / (n * dx);
    frequency[out] = spatialFrequency;
    const sineTheta = wavelengthM * spatialFrequency;
    const safeSine = Math.max(-0.999999, Math.min(0.999999, sineTheta));
    const tangentTheta = safeSine / Math.sqrt(1 - safeSine * safeSine);
    x[out] = distanceM * tangentTheta;
    const value = real[sourceIndex] ** 2 + imag[sourceIndex] ** 2;
    intensity[out] = value;
    if (value > maximum) maximum = value;
  }
  if (maximum > 0) for (let i = 0; i < n; i += 1) intensity[i] /= maximum;
  return { x, frequency, intensity };
}

/**
 * Calculate either the Fraunhofer far field (aperture FFT) or paraxial
 * Fresnel propagation using the transfer-function method.
 */
export function simulate(config = {}) {
  const settings = { ...DEFAULT_CONFIG, ...config };
  const wavelengthM = settings.wavelengthNm * 1e-9;
  const distanceM = settings.distanceM;
  if (!(wavelengthM > 0) || !(distanceM > 0)) throw new RangeError("Wavelength and propagation distance must be positive.");

  const aperture = createSlitAperture(settings);
  const spectrum = fft(aperture.real, aperture.imag);
  const n = settings.samples;
  let field;
  let graph;

  if (settings.mode === "fresnel") {
    const propagatedReal = Float64Array.from(spectrum.real);
    const propagatedImag = Float64Array.from(spectrum.imag);
    for (let index = 0; index < n; index += 1) {
      const frequencyIndex = index <= n / 2 ? index : index - n;
      const spatialFrequency = frequencyIndex / (n * aperture.dx);
      const phase = -Math.PI * wavelengthM * distanceM * spatialFrequency ** 2;
      const cosine = Math.cos(phase);
      const sine = Math.sin(phase);
      const oldReal = propagatedReal[index];
      const oldImag = propagatedImag[index];
      propagatedReal[index] = oldReal * cosine - oldImag * sine;
      propagatedImag[index] = oldReal * sine + oldImag * cosine;
    }
    field = fft(propagatedReal, propagatedImag, true);
    const x = new Float64Array(n);
    const intensity = new Float64Array(n);
    let maximum = 0;
    for (let index = 0; index < n; index += 1) {
      x[index] = (index - n / 2) * aperture.dx;
      const value = field.real[index] ** 2 + field.imag[index] ** 2;
      intensity[index] = value;
      if (value > maximum) maximum = value;
    }
    if (maximum > 0) for (let i = 0; i < n; i += 1) intensity[i] /= maximum;
    graph = { x, intensity };
  } else {
    field = spectrum;
    graph = shiftedSpectrum(spectrum.real, spectrum.imag, aperture.dx, wavelengthM, distanceM);
  }

  const shifted = shiftedSpectrum(spectrum.real, spectrum.imag, aperture.dx, wavelengthM, distanceM);
  return {
    aperture,
    spectrum: shifted,
    field,
    graph,
    wavelengthM,
    sampleSpacingM: aperture.dx,
    mode: settings.mode
  };
}
