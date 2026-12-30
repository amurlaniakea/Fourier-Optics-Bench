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

/**
 * Two-dimensional radix-2 FFT for row-major square or rectangular arrays.
 * The inverse is normalized by width * height through the two 1D passes.
 */
export function fft2D(realInput, imagInput, width, height, inverse = false) {
  if (!isPowerOfTwo(width) || !isPowerOfTwo(height)) {
    throw new RangeError("2D FFT dimensions must be positive powers of two.");
  }
  if (realInput.length !== width * height || imagInput.length !== width * height) {
    throw new RangeError("2D FFT arrays must match width * height.");
  }

  const real = Float64Array.from(realInput);
  const imag = Float64Array.from(imagInput);

  for (let y = 0; y < height; y += 1) {
    const offset = y * width;
    const row = fft(real.subarray(offset, offset + width), imag.subarray(offset, offset + width), inverse);
    real.set(row.real, offset);
    imag.set(row.imag, offset);
  }

  const columnReal = new Float64Array(height);
  const columnImag = new Float64Array(height);
  for (let x = 0; x < width; x += 1) {
    for (let y = 0; y < height; y += 1) {
      const index = y * width + x;
      columnReal[y] = real[index];
      columnImag[y] = imag[index];
    }
    const column = fft(columnReal, columnImag, inverse);
    for (let y = 0; y < height; y += 1) {
      const index = y * width + x;
      real[index] = column.real[y];
      imag[index] = column.imag[y];
    }
  }
  return { real, imag };
}

/** Create a centered 2D binary aperture for the teaching Fourier bench. */
export function create2DAperture(config = {}) {
  const samples = config.samples ?? 256;
  const shape = config.shape ?? "circle";
  const size = config.size ?? 0.62;
  const aspect = config.aspect ?? 0.62;
  if (!isPowerOfTwo(samples) || samples < 32 || samples > 512) {
    throw new RangeError("2D aperture samples must be a power of two from 32 to 512.");
  }
  if (!["circle", "square", "rectangle", "hexagon"].includes(shape)) {
    throw new RangeError("Unsupported 2D aperture shape.");
  }
  if (!(size > 0 && size <= 1) || !(aspect > 0 && aspect <= 1)) {
    throw new RangeError("Aperture size and aspect ratio must be in (0, 1].");
  }

  const real = new Float64Array(samples * samples);
  const imag = new Float64Array(samples * samples);
  const half = size / 2;
  let openPixels = 0;
  for (let y = 0; y < samples; y += 1) {
    const ny = ((y + 0.5) / samples - 0.5) * 2;
    for (let x = 0; x < samples; x += 1) {
      const nx = ((x + 0.5) / samples - 0.5) * 2;
      let open = false;
      if (shape === "circle") open = nx * nx + ny * ny <= half * half;
      if (shape === "square") open = Math.abs(nx) <= half && Math.abs(ny) <= half;
      if (shape === "rectangle") open = Math.abs(nx) <= half && Math.abs(ny) <= half * aspect;
      if (shape === "hexagon") {
        open = Math.max(
          Math.abs(nx),
          Math.abs(0.5 * nx + Math.sqrt(3) * 0.5 * ny),
          Math.abs(0.5 * nx - Math.sqrt(3) * 0.5 * ny)
        ) <= half;
      }
      if (open) {
        real[y * samples + x] = 1;
        openPixels += 1;
      }
    }
  }
  if (openPixels === 0) throw new RangeError("The selected aperture contains no transmitted samples.");
  return { real, imag, width: samples, height: samples, openPixels, shape };
}

/**
 * 2D coherent Fraunhofer spectrum with an optional ideal 4f Fourier-plane
 * amplitude filter. Frequencies are normalized to the axial Nyquist limit.
 */
export function simulateFourier2D(config = {}) {
  const samples = config.samples ?? 256;
  const shape = config.shape ?? "circle";
  const filter = config.filter ?? "none";
  const cutoff = config.cutoff ?? 0.24;
  if (!["none", "lowpass", "highpass", "bandpass"].includes(filter)) {
    throw new RangeError("Unsupported spatial filter.");
  }
  if (!(cutoff > 0 && cutoff <= 1)) throw new RangeError("Filter cutoff must be in (0, 1].");

  const aperture = create2DAperture({ ...config, samples, shape });
  const spectrum = fft2D(aperture.real, aperture.imag, samples, samples);
  const filteredReal = Float64Array.from(spectrum.real);
  const filteredImag = Float64Array.from(spectrum.imag);
  const spectrumIntensity = new Float64Array(samples * samples);
  const filterMask = new Uint8Array(samples * samples);
  let maximum = 0;

  for (let y = 0; y < samples; y += 1) {
    const fy = y <= samples / 2 ? y : y - samples;
    for (let x = 0; x < samples; x += 1) {
      const fx = x <= samples / 2 ? x : x - samples;
      const index = y * samples + x;
      const radius = Math.hypot(fx / (samples / 2), fy / (samples / 2));
      const intensity = spectrum.real[index] ** 2 + spectrum.imag[index] ** 2;
      spectrumIntensity[index] = intensity;
      if (intensity > maximum) maximum = intensity;

      const pass = filter === "none"
        || (filter === "lowpass" && radius <= cutoff)
        || (filter === "highpass" && radius >= cutoff)
        || (filter === "bandpass" && radius >= cutoff * 0.45 && radius <= cutoff);
      filterMask[index] = pass ? 1 : 0;
      if (!pass) {
        filteredReal[index] = 0;
        filteredImag[index] = 0;
      }
    }
  }

  const filteredField = fft2D(filteredReal, filteredImag, samples, samples, true);
  const reconstructedIntensity = new Float64Array(samples * samples);
  let reconstructionMaximum = 0;
  for (let index = 0; index < reconstructedIntensity.length; index += 1) {
    const value = filteredField.real[index] ** 2 + filteredField.imag[index] ** 2;
    reconstructedIntensity[index] = value;
    if (value > reconstructionMaximum) reconstructionMaximum = value;
  }
  if (reconstructionMaximum > 0) {
    for (let index = 0; index < reconstructedIntensity.length; index += 1) {
      reconstructedIntensity[index] /= reconstructionMaximum;
    }
  }
  if (maximum > 0) {
    for (let index = 0; index < spectrumIntensity.length; index += 1) spectrumIntensity[index] /= maximum;
  }

  // Center the plotted spectrum so its zero-frequency component is at the origin.
  const centeredSpectrum = new Float64Array(samples * samples);
  for (let y = 0; y < samples; y += 1) {
    for (let x = 0; x < samples; x += 1) {
      const sourceY = (y + samples / 2) % samples;
      const sourceX = (x + samples / 2) % samples;
      centeredSpectrum[y * samples + x] = spectrumIntensity[sourceY * samples + sourceX];
    }
  }
  return {
    aperture,
    spectrumIntensity: centeredSpectrum,
    reconstructedIntensity,
    filterMask,
    width: samples,
    height: samples,
    filter,
    cutoff
  };
}

/** Bessel function J1(x): power series near the origin and asymptotic series in the far field. */
export function besselJ1(value) {
  if (!Number.isFinite(value)) throw new RangeError("Bessel argument must be finite.");
  if (value === 0) return 0;
  const sign = Math.sign(value);
  const x = Math.abs(value);
  if (x <= 22) {
    const quarterSquare = (x * x) / 4;
    let term = x / 2;
    let sum = term;
    for (let order = 1; order <= 80; order += 1) {
      term *= -quarterSquare / (order * (order + 1));
      sum += term;
      if (Math.abs(term) < 1e-16 * Math.max(1, Math.abs(sum))) break;
    }
    return sign * sum;
  }

  // DLMF large-x expansion for J_1. Eight terms keep the error tiny at x > 22.
  const coefficients = [1];
  for (let order = 1; order <= 8; order += 1) {
    coefficients.push(coefficients[order - 1] * (4 - (2 * order - 1) ** 2) / (8 * order));
  }
  let even = 0;
  let odd = 0;
  for (let order = 0; order <= 8; order += 1) {
    const term = coefficients[order] / x ** order;
    if (order % 2 === 0) even += (-1) ** (order / 2) * term;
    else odd += (-1) ** ((order - 1) / 2) * term;
  }
  const phase = x - 3 * Math.PI / 4;
  return sign * Math.sqrt(2 / (Math.PI * x)) * (Math.cos(phase) * even - Math.sin(phase) * odd);
}

/** Normalized Airy intensity; radius is measured in first-zero (Airy) radii. */
export function airyIntensityNormalized(radiusAiry) {
  if (!(radiusAiry >= 0) || !Number.isFinite(radiusAiry)) {
    throw new RangeError("Airy radius must be finite and non-negative.");
  }
  const argument = 3.8317059702075125 * radiusAiry;
  if (argument < 1e-8) return 1;
  const amplitude = 2 * besselJ1(argument) / argument;
  return amplitude * amplitude;
}

/** Rayleigh angular separation for a circular, diffraction-limited pupil. */
export function calculateRayleigh(wavelengthNm, apertureDiameterMm, separationArcsec) {
  if (!(wavelengthNm > 0) || !(apertureDiameterMm > 0) || !(separationArcsec > 0)
    || ![wavelengthNm, apertureDiameterMm, separationArcsec].every(Number.isFinite)) {
    throw new RangeError("Wavelength, aperture diameter and source separation must be positive and finite.");
  }
  const wavelengthM = wavelengthNm * 1e-9;
  const diameterM = apertureDiameterMm * 1e-3;
  const angularResolutionRad = 1.22 * wavelengthM / diameterM;
  const angularResolutionArcsec = angularResolutionRad * 206264.80624709636;
  const ratio = separationArcsec / angularResolutionArcsec;
  return {
    angularResolutionRad,
    angularResolutionArcsec,
    separationArcsec,
    ratio,
    resolved: ratio >= 1
  };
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
