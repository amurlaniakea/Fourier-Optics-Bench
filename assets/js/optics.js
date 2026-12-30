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


const SPEED_OF_LIGHT_M_S = 299_792_458;

/**
 * Ideal Michelson interferometer at one output port. Mirror displacement is
 * doubled on the round trip, so OPD = 2 n Δx and I/Imax = cos²(π OPD/λ).
 */
export function calculateMichelson(wavelengthNm, mirrorDisplacementUm, refractiveIndex = 1) {
  if (![wavelengthNm, mirrorDisplacementUm, refractiveIndex].every(Number.isFinite)
    || !(wavelengthNm > 0) || mirrorDisplacementUm < 0 || !(refractiveIndex > 0)) {
    throw new RangeError("Wavelength and refractive index must be positive; mirror displacement must be non-negative.");
  }
  const wavelengthM = wavelengthNm * 1e-9;
  const displacementM = mirrorDisplacementUm * 1e-6;
  const opticalPathDifferenceM = 2 * refractiveIndex * displacementM;
  const phaseRad = 2 * Math.PI * opticalPathDifferenceM / wavelengthM;
  const fringeCount = opticalPathDifferenceM / wavelengthM;
  const intensityNormalized = (1 + Math.cos(phaseRad)) / 2;
  return {
    opticalPathDifferenceNm: opticalPathDifferenceM * 1e9,
    phaseRad,
    phaseCycles: phaseRad / (2 * Math.PI),
    fringeCount,
    intensityNormalized: Math.max(0, Math.min(1, intensityNormalized)),
    displacementPeriodUm: wavelengthM / (2 * refractiveIndex) * 1e6
  };
}

/** Generate a local Michelson output-intensity trace around the selected mirror position. */
export function simulateMichelsonProfile(wavelengthNm, centerDisplacementUm, refractiveIndex = 1, samples = 501) {
  if (!Number.isInteger(samples) || samples < 2 || samples > 20_001) {
    throw new RangeError("Michelson profile needs between 2 and 20001 samples.");
  }
  const selected = calculateMichelson(wavelengthNm, centerDisplacementUm, refractiveIndex);
  const span = 3 * selected.displacementPeriodUm;
  const displacementUm = new Float64Array(samples);
  const intensity = new Float64Array(samples);
  const wavelengthM = wavelengthNm * 1e-9;
  for (let index = 0; index < samples; index += 1) {
    const position = centerDisplacementUm - span + 2 * span * index / (samples - 1);
    const phase = 4 * Math.PI * refractiveIndex * position * 1e-6 / wavelengthM;
    displacementUm[index] = position;
    intensity[index] = (1 + Math.cos(phase)) / 2;
  }
  return { displacementUm, intensity, center: selected };
}

/**
 * Ideal lossless, symmetric Fabry–Pérot etalon at normal incidence.
 * Reflectivity is an intensity reflectance, shared by both mirrors.
 */
export function calculateFabryPerot(wavelengthNm, cavityLengthUm, reflectivity, refractiveIndex = 1) {
  if (![wavelengthNm, cavityLengthUm, reflectivity, refractiveIndex].every(Number.isFinite)
    || !(wavelengthNm > 0) || !(cavityLengthUm > 0) || reflectivity < 0 || reflectivity >= 1
    || !(refractiveIndex > 0)) {
    throw new RangeError("Wavelength, cavity length and refractive index must be positive; reflectivity must be in [0, 1).");
  }
  const wavelengthM = wavelengthNm * 1e-9;
  const cavityLengthM = cavityLengthUm * 1e-6;
  const phaseRad = 4 * Math.PI * refractiveIndex * cavityLengthM / wavelengthM;
  const coefficientOfFinesse = 4 * reflectivity / (1 - reflectivity) ** 2;
  const transmission = 1 / (1 + coefficientOfFinesse * Math.sin(phaseRad / 2) ** 2);
  const finesse = reflectivity === 0 ? 0 : Math.PI * Math.sqrt(reflectivity) / (1 - reflectivity);
  const freeSpectralRangeHz = SPEED_OF_LIGHT_M_S / (2 * refractiveIndex * cavityLengthM);
  const freeSpectralRangeNm = wavelengthNm ** 2 / (2 * refractiveIndex * cavityLengthUm * 1000);
  return {
    phaseRad,
    transmission,
    coefficientOfFinesse,
    finesse,
    freeSpectralRangeHz,
    freeSpectralRangeNm,
    approximateLinewidthNm: finesse > 0 ? freeSpectralRangeNm / finesse : null,
    interferenceOrder: 2 * refractiveIndex * cavityLengthM / wavelengthM
  };
}

/** Sample an ideal Fabry–Pérot transmission spectrum over approximately five FSRs. */
export function simulateFabryPerotSpectrum(wavelengthNm, cavityLengthUm, reflectivity, refractiveIndex = 1, samples = 2401) {
  if (!Number.isInteger(samples) || samples < 101 || samples > 20_001) {
    throw new RangeError("Fabry–Pérot spectrum needs between 101 and 20001 samples.");
  }
  const metrics = calculateFabryPerot(wavelengthNm, cavityLengthUm, reflectivity, refractiveIndex);
  const halfSpanNm = Math.min(wavelengthNm * 0.08, Math.max(0.15, 2.5 * metrics.freeSpectralRangeNm));
  const wavelength = new Float64Array(samples);
  const transmission = new Float64Array(samples);
  for (let index = 0; index < samples; index += 1) {
    const lambdaNm = wavelengthNm - halfSpanNm + 2 * halfSpanNm * index / (samples - 1);
    wavelength[index] = lambdaNm;
    transmission[index] = calculateFabryPerot(lambdaNm, cavityLengthUm, reflectivity, refractiveIndex).transmission;
  }
  return { wavelengthNm: wavelength, transmission, metrics };
}

/**
 * Jones-calculus model: linearly polarized input, an optional ideal retarder,
 * and a linear analyzer. Complex-field convention is E(t)=Re{E exp(-iωt)}.
 */
export function calculatePolarization(config = {}) {
  const inputAngleDeg = config.inputAngleDeg ?? 45;
  const waveplate = config.waveplate ?? "quarter";
  const waveplateAngleDeg = config.waveplateAngleDeg ?? 0;
  const analyzerAngleDeg = config.analyzerAngleDeg ?? 0;
  if (![inputAngleDeg, waveplateAngleDeg, analyzerAngleDeg].every(Number.isFinite)) {
    throw new RangeError("Polarization angles must be finite.");
  }
  if (!["none", "quarter", "half"].includes(waveplate)) {
    throw new RangeError("Waveplate must be none, quarter or half.");
  }

  const toRad = (degrees) => degrees * Math.PI / 180;
  const input = toRad(inputAngleDeg);
  const axis = toRad(waveplateAngleDeg);
  const analyzer = toRad(analyzerAngleDeg);
  const retardance = waveplate === "quarter" ? Math.PI / 2 : waveplate === "half" ? Math.PI : 0;
  const inputX = Math.cos(input);
  const inputY = Math.sin(input);
  const localFast = Math.cos(axis) * inputX + Math.sin(axis) * inputY;
  const localSlow = -Math.sin(axis) * inputX + Math.cos(axis) * inputY;
  const slowReal = localSlow * Math.cos(retardance);
  const slowImag = localSlow * Math.sin(retardance);
  const exReal = Math.cos(axis) * localFast - Math.sin(axis) * slowReal;
  const exImag = -Math.sin(axis) * slowImag;
  const eyReal = Math.sin(axis) * localFast + Math.cos(axis) * slowReal;
  const eyImag = Math.cos(axis) * slowImag;

  const intensityX = exReal ** 2 + exImag ** 2;
  const intensityY = eyReal ** 2 + eyImag ** 2;
  const crossReal = exReal * eyReal + exImag * eyImag;
  const crossImag = exImag * eyReal - exReal * eyImag;
  const s0 = intensityX + intensityY;
  const s1 = intensityX - intensityY;
  const s2 = 2 * crossReal;
  const s3 = 2 * crossImag;
  const normalization = s0 || 1;
  const normalizedStokes = { s1: s1 / normalization, s2: s2 / normalization, s3: s3 / normalization };
  const circularMagnitude = Math.abs(normalizedStokes.s3);
  const polarizationState = circularMagnitude >= 0.98 ? "circular" : circularMagnitude > 0.02 ? "elliptical" : "linear";

  const analyzerX = Math.cos(analyzer);
  const analyzerY = Math.sin(analyzer);
  const amplitudeReal = analyzerX * exReal + analyzerY * eyReal;
  const amplitudeImag = analyzerX * exImag + analyzerY * eyImag;
  const transmission = (amplitudeReal ** 2 + amplitudeImag ** 2) / normalization;
  return {
    jones: { exReal, exImag, eyReal, eyImag },
    stokes: normalizedStokes,
    polarizationState,
    transmission: Math.max(0, Math.min(1, transmission)),
    retardanceRad: retardance
  };
}


/**
 * Simulate an off-axis digital hologram and recover the object field by
 * selecting one Fourier sideband. The reference is a tilted unit-amplitude
 * plane wave; the selected cross term is low-pass filtered before demodulation.
 */
export function simulateDigitalHologram(config = {}) {
  const samples = config.samples ?? 128;
  const shape = config.shape ?? "cross";
  const carrierBins = config.carrierBins ?? 26;
  const filterRadiusBins = config.filterRadiusBins ?? 10;
  const referencePhaseDeg = config.referencePhaseDeg ?? 0;
  const phaseStepRad = config.phaseStepRad ?? Math.PI / 2;
  if (!isPowerOfTwo(samples) || samples < 64 || samples > 256) {
    throw new RangeError("Hologram samples must be a power of two from 64 to 256.");
  }
  if (!["cross", "rings", "bars", "phase-step"].includes(shape)) {
    throw new RangeError("Unsupported hologram object shape.");
  }
  if (!Number.isInteger(carrierBins) || !Number.isInteger(filterRadiusBins)
      || filterRadiusBins < 2 || carrierBins <= 2 * filterRadiusBins
      || carrierBins >= samples / 2 - filterRadiusBins) {
    throw new RangeError("The off-axis carrier must be separated from DC and Nyquist by the filter radius.");
  }
  if (![referencePhaseDeg, phaseStepRad].every(Number.isFinite)) {
    throw new RangeError("Hologram phase parameters must be finite.");
  }

  const objectReal = new Float64Array(samples * samples);
  const objectImag = new Float64Array(samples * samples);
  const referenceReal = new Float64Array(samples * samples);
  const referenceImag = new Float64Array(samples * samples);
  const hologramIntensity = new Float64Array(samples * samples);
  const referencePhase = referencePhaseDeg * Math.PI / 180;
  let hologramMaximum = 0;

  for (let y = 0; y < samples; y += 1) {
    const ny = (y + 0.5) / samples - 0.5;
    for (let x = 0; x < samples; x += 1) {
      const nx = (x + 0.5) / samples - 0.5;
      const index = y * samples + x;
      let amplitude = 0;
      let objectPhase = 0;
      if (shape === "cross") {
        amplitude = (Math.abs(nx) < 0.055 && Math.abs(ny) < 0.34)
          || (Math.abs(ny) < 0.055 && Math.abs(nx) < 0.34) ? 1 : 0;
      } else if (shape === "rings") {
        const radius = Math.hypot(nx, ny);
        amplitude = [0.12, 0.22, 0.32].some((ring) => Math.abs(radius - ring) < 0.018) ? 1 : 0;
      } else if (shape === "bars") {
        amplitude = Math.abs(nx) < 0.34 && [0.12, 0, -0.12].some((bar) => Math.abs(ny - bar) < 0.035) ? 1 : 0;
      } else {
        amplitude = Math.abs(nx) < 0.36 && Math.abs(ny) < 0.36 ? 1 : 0;
        objectPhase = nx >= 0 ? phaseStepRad : 0;
      }
      const objectAngle = objectPhase;
      objectReal[index] = amplitude * Math.cos(objectAngle);
      objectImag[index] = amplitude * Math.sin(objectAngle);
      const refAngle = 2 * Math.PI * carrierBins * x / samples + referencePhase;
      referenceReal[index] = Math.cos(refAngle);
      referenceImag[index] = Math.sin(refAngle);
      const sumReal = objectReal[index] + referenceReal[index];
      const sumImag = objectImag[index] + referenceImag[index];
      const intensity = sumReal * sumReal + sumImag * sumImag;
      hologramIntensity[index] = intensity;
      if (intensity > hologramMaximum) hologramMaximum = intensity;
    }
  }

  const hologramSpectrum = fft2D(hologramIntensity, new Float64Array(samples * samples), samples, samples);
  const sidebandReal = new Float64Array(samples * samples);
  const sidebandImag = new Float64Array(samples * samples);
  let retainedBins = 0;
  for (let y = 0; y < samples; y += 1) {
    const fy = y <= samples / 2 ? y : y - samples;
    for (let x = 0; x < samples; x += 1) {
      const fx = x <= samples / 2 ? x : x - samples;
      const distance = Math.hypot(fx + carrierBins, fy);
      if (distance <= filterRadiusBins) {
        const index = y * samples + x;
        sidebandReal[index] = hologramSpectrum.real[index];
        sidebandImag[index] = hologramSpectrum.imag[index];
        retainedBins += 1;
      }
    }
  }
  const selectedSideband = fft2D(sidebandReal, sidebandImag, samples, samples, true);
  const reconstructedAmplitude = new Float64Array(samples * samples);
  const reconstructedPhase = new Float64Array(samples * samples);
  let amplitudeMaximum = 0;
  for (let index = 0; index < reconstructedAmplitude.length; index += 1) {
    // The selected -carrier sideband is O * conj(R); multiply by R to recover O.
    const recoveredReal = selectedSideband.real[index] * referenceReal[index]
      - selectedSideband.imag[index] * referenceImag[index];
    const recoveredImag = selectedSideband.real[index] * referenceImag[index]
      + selectedSideband.imag[index] * referenceReal[index];
    const amplitude = Math.hypot(recoveredReal, recoveredImag);
    reconstructedAmplitude[index] = amplitude;
    reconstructedPhase[index] = Math.atan2(recoveredImag, recoveredReal);
    if (amplitude > amplitudeMaximum) amplitudeMaximum = amplitude;
  }
  if (amplitudeMaximum > 0) {
    for (let index = 0; index < reconstructedAmplitude.length; index += 1) {
      reconstructedAmplitude[index] /= amplitudeMaximum;
    }
  }
  if (hologramMaximum > 0) {
    for (let index = 0; index < hologramIntensity.length; index += 1) {
      hologramIntensity[index] /= hologramMaximum;
    }
  }
  return {
    width: samples,
    height: samples,
    shape,
    carrierBins,
    filterRadiusBins,
    retainedBins,
    hologramIntensity,
    objectAmplitude: Float64Array.from(objectReal, (value, index) => Math.hypot(value, objectImag[index])),
    reconstructedAmplitude,
    reconstructedPhase
  };
}

/** Calculate angular dispersion and a finite-grating two-line resolution demo. */
export function calculateGratingSpectrometer(config = {}) {
  const wavelengthNm = config.wavelengthNm ?? 532;
  const lineSeparationNm = config.lineSeparationNm ?? 0.9;
  const groovesPerMm = config.groovesPerMm ?? 600;
  const illuminatedGrooves = config.illuminatedGrooves ?? 600;
  const order = config.order ?? 1;
  const incidenceAngleDeg = config.incidenceAngleDeg ?? 0;
  const samples = config.samples ?? 1601;
  const values = [wavelengthNm, lineSeparationNm, groovesPerMm, incidenceAngleDeg];
  if (!values.every(Number.isFinite) || !(wavelengthNm > lineSeparationNm / 2)
      || !(lineSeparationNm > 0) || !(groovesPerMm > 0)) {
    throw new RangeError("Wavelength, line separation and groove density must be finite and physical.");
  }
  if (!Number.isInteger(illuminatedGrooves) || illuminatedGrooves < 2) {
    throw new RangeError("At least two illuminated grating grooves are required.");
  }
  if (!Number.isInteger(order) || order < 1 || order > 10) {
    throw new RangeError("Diffraction order must be an integer from 1 to 10.");
  }
  if (!Number.isInteger(samples) || samples < 101 || samples > 10001) {
    throw new RangeError("Spectral sample count must be between 101 and 10001.");
  }
  const gratingSpacingNm = 1e6 / groovesPerMm;
  const incidenceRad = incidenceAngleDeg * Math.PI / 180;
  const minimumSeparationNm = wavelengthNm / (order * illuminatedGrooves);
  const lineWavelengthsNm = [wavelengthNm - lineSeparationNm / 2, wavelengthNm + lineSeparationNm / 2];
  const lineAnglesDeg = lineWavelengthsNm.map((lineWavelength) => {
    const sine = order * lineWavelength / gratingSpacingNm - Math.sin(incidenceRad);
    if (Math.abs(sine) > 1) throw new RangeError("The selected diffraction order is not propagating for this wavelength.");
    return Math.asin(sine) * 180 / Math.PI;
  });
  const centralSine = order * wavelengthNm / gratingSpacingNm - Math.sin(incidenceRad);
  if (Math.abs(centralSine) > 1) throw new RangeError("The selected diffraction order is not propagating for the central wavelength.");
  const centralAngleRad = Math.asin(centralSine);
  const angularDispersionRadPerNm = order / (gratingSpacingNm * Math.cos(centralAngleRad));
  const angularSeparationDeg = Math.abs(lineAnglesDeg[1] - lineAnglesDeg[0]);
  const extentNm = Math.max(4 * minimumSeparationNm, 1.8 * lineSeparationNm, 0.05);
  const wavelengthAxisNm = new Float64Array(samples);
  const intensity = new Float64Array(samples);
  const lineResponse = (deltaNm) => {
    const phase = Math.PI * deltaNm / minimumSeparationNm;
    const denominator = illuminatedGrooves * Math.sin(phase / illuminatedGrooves);
    if (Math.abs(denominator) < 1e-12) return 1;
    return Math.min(1, Math.max(0, (Math.sin(phase) / denominator) ** 2));
  };
  let maximum = 0;
  for (let index = 0; index < samples; index += 1) {
    const wavelength = wavelengthNm - extentNm + 2 * extentNm * index / (samples - 1);
    wavelengthAxisNm[index] = wavelength;
    const value = lineResponse(wavelength - lineWavelengthsNm[0]) + lineResponse(wavelength - lineWavelengthsNm[1]);
    intensity[index] = value;
    if (value > maximum) maximum = value;
  }
  if (maximum > 0) for (let index = 0; index < intensity.length; index += 1) intensity[index] /= maximum;
  const resolvingPower = order * illuminatedGrooves;
  return {
    wavelengthNm,
    lineSeparationNm,
    lineWavelengthsNm,
    lineAnglesDeg,
    centralAngleDeg: centralAngleRad * 180 / Math.PI,
    angularDispersionDegPerNm: angularDispersionRadPerNm * 180 / Math.PI,
    angularSeparationDeg,
    gratingSpacingNm,
    resolvingPower,
    minimumSeparationNm,
    resolved: lineSeparationNm >= minimumSeparationNm,
    wavelengthAxisNm,
    intensity
  };
}

/** Fundamental paraxial Gaussian-beam quantities using an M-squared factor. */
export function calculateGaussianBeam(config = {}) {
  const wavelengthNm = config.wavelengthNm ?? 532;
  const waistUm = config.waistUm ?? 120;
  const zMm = config.zMm ?? 0;
  const m2 = config.m2 ?? 1;
  if (![wavelengthNm, waistUm, zMm, m2].every(Number.isFinite)
      || !(wavelengthNm > 0) || !(waistUm > 0) || !(m2 >= 1)) {
    throw new RangeError("Gaussian-beam wavelength and waist must be positive; M² must be at least one.");
  }
  const wavelengthUm = wavelengthNm / 1000;
  const rayleighRangeMm = Math.PI * waistUm ** 2 / (m2 * wavelengthUm) / 1000;
  const beamRadiusUm = waistUm * Math.sqrt(1 + (zMm / rayleighRangeMm) ** 2);
  const divergenceMrad = m2 * wavelengthUm / (Math.PI * waistUm) * 1000;
  const wavefrontRadiusMm = Math.abs(zMm) < 1e-12
    ? Infinity
    : zMm * (1 + (rayleighRangeMm / zMm) ** 2);
  const gouyPhaseDeg = Math.atan(zMm / rayleighRangeMm) * 180 / Math.PI;
  const onAxisRelativeIntensity = (waistUm / beamRadiusUm) ** 2;
  const radialPositionUm = new Float64Array(201);
  const radialIntensity = new Float64Array(201);
  for (let index = 0; index < radialPositionUm.length; index += 1) {
    const radius = 3 * beamRadiusUm * index / (radialPositionUm.length - 1);
    radialPositionUm[index] = radius;
    radialIntensity[index] = Math.exp(-2 * (radius / beamRadiusUm) ** 2);
  }
  const extentMm = Math.max(2.5 * rayleighRangeMm, Math.abs(zMm) * 1.1, 1);
  const propagationZMm = new Float64Array(241);
  const propagationRadiusUm = new Float64Array(241);
  for (let index = 0; index < propagationZMm.length; index += 1) {
    const z = -extentMm + 2 * extentMm * index / (propagationZMm.length - 1);
    propagationZMm[index] = z;
    propagationRadiusUm[index] = waistUm * Math.sqrt(1 + (z / rayleighRangeMm) ** 2);
  }
  return {
    wavelengthNm,
    waistUm,
    zMm,
    m2,
    rayleighRangeMm,
    beamRadiusUm,
    divergenceMrad,
    wavefrontRadiusMm,
    gouyPhaseDeg,
    onAxisRelativeIntensity,
    radialPositionUm,
    radialIntensity,
    propagationZMm,
    propagationRadiusUm
  };
}


const SPEED_OF_LIGHT = 299792458;

/**
 * Gaussian-spectrum first-order temporal coherence. bandwidthNm is the
 * spectral-intensity FWHM; the narrow-band approximation converts it to Δν.
 * coherenceLengthUm is defined at |g¹| = exp(-1), not as a universal FWHM.
 */
export function calculateOpticalCoherence(config = {}) {
  const wavelengthNm = config.wavelengthNm ?? 532;
  const bandwidthNm = config.bandwidthNm ?? 5;
  const opticalPathDifferenceUm = config.opticalPathDifferenceUm ?? 0;
  const armIntensityRatio = config.armIntensityRatio ?? 1;
  if (![wavelengthNm, bandwidthNm, opticalPathDifferenceUm, armIntensityRatio].every(Number.isFinite)
      || !(wavelengthNm > 0) || !(bandwidthNm > 0 && bandwidthNm < wavelengthNm * 0.25)
      || !(armIntensityRatio > 0 && armIntensityRatio <= 1)) {
    throw new RangeError("Coherence parameters must be finite and physically positive; bandwidth must be narrow-band.");
  }
  const wavelengthM = wavelengthNm * 1e-9;
  const bandwidthM = bandwidthNm * 1e-9;
  const frequencyBandwidthHz = SPEED_OF_LIGHT * bandwidthM / (wavelengthM ** 2);
  const coherenceTimeS = 2 * Math.sqrt(Math.LN2) / (Math.PI * frequencyBandwidthHz);
  const coherenceLengthM = SPEED_OF_LIGHT * coherenceTimeS;
  const opticalPathDifferenceM = opticalPathDifferenceUm * 1e-6;
  const coherenceMagnitude = Math.exp(-((opticalPathDifferenceM / coherenceLengthM) ** 2));
  const balanceFactor = 2 * Math.sqrt(armIntensityRatio) / (1 + armIntensityRatio);
  const visibility = balanceFactor * coherenceMagnitude;
  const phaseRad = 2 * Math.PI * opticalPathDifferenceM / wavelengthM;
  const normalizedIntensity = 1 + visibility * Math.cos(phaseRad);
  return {
    wavelengthNm,
    bandwidthNm,
    frequencyBandwidthHz,
    coherenceTimeFs: coherenceTimeS * 1e15,
    coherenceLengthUm: coherenceLengthM * 1e6,
    opticalPathDifferenceUm,
    coherenceMagnitude,
    balanceFactor,
    visibility,
    phaseRad,
    normalizedIntensity
  };
}

/**
 * Balanced single-photon Mach-Zehnder with a pure path-marker model.
 * D is path distinguishability and V = sqrt(1-D²) is fringe visibility.
 * The resulting equality is the ideal pure-marker limit of Englert's bound.
 */
export function calculateSinglePhotonInterference(config = {}) {
  const phaseDeg = config.phaseDeg ?? 0;
  const distinguishability = config.distinguishability ?? 0;
  if (![phaseDeg, distinguishability].every(Number.isFinite)
      || distinguishability < 0 || distinguishability > 1) {
    throw new RangeError("Path distinguishability must be between zero and one and phase must be finite.");
  }
  const visibility = Math.sqrt(Math.max(0, 1 - distinguishability ** 2));
  const phaseRad = phaseDeg * Math.PI / 180;
  const detector0Probability = (1 + visibility * Math.cos(phaseRad)) / 2;
  const detector1Probability = 1 - detector0Probability;
  return {
    phaseDeg,
    phaseRad,
    distinguishability,
    visibility,
    detector0Probability,
    detector1Probability,
    complementaritySum: distinguishability ** 2 + visibility ** 2
  };
}

/**
 * Ideal single-mode photon-number statistics. Thermal means a single thermal
 * mode (geometric/Bose-Einstein distribution); multimode thermal light differs.
 */
export function calculatePhotonStatistics(config = {}) {
  const model = config.model ?? "coherent";
  const meanPhotons = config.meanPhotons ?? 4;
  const maxPhotons = config.maxPhotons ?? 128;
  if (!["coherent", "thermal", "fock"].includes(model)) {
    throw new RangeError("Photon statistics model must be coherent, thermal, or fock.");
  }
  if (!Number.isInteger(meanPhotons) || meanPhotons < 1 || meanPhotons > 20) {
    throw new RangeError("Mean photon number must be an integer from 1 to 20.");
  }
  if (!Number.isInteger(maxPhotons) || maxPhotons < meanPhotons || maxPhotons > 512) {
    throw new RangeError("Photon histogram range must be an integer covering the mean and not exceed 512.");
  }
  const probabilities = new Float64Array(maxPhotons + 1);
  if (model === "coherent") {
    probabilities[0] = Math.exp(-meanPhotons);
    for (let n = 1; n <= maxPhotons; n += 1) probabilities[n] = probabilities[n - 1] * meanPhotons / n;
  } else if (model === "thermal") {
    probabilities[0] = 1 / (1 + meanPhotons);
    const ratio = meanPhotons / (1 + meanPhotons);
    for (let n = 1; n <= maxPhotons; n += 1) probabilities[n] = probabilities[n - 1] * ratio;
  } else {
    probabilities[meanPhotons] = 1;
  }
  const variance = model === "thermal" ? meanPhotons * (meanPhotons + 1) : model === "coherent" ? meanPhotons : 0;
  const fanoFactor = variance / meanPhotons;
  const g2Zero = model === "thermal" ? 2 : model === "coherent" ? 1 : 1 - 1 / meanPhotons;
  return {
    model,
    meanPhotons,
    probabilities,
    probabilityMass: probabilities.reduce((sum, value) => sum + value, 0),
    variance,
    fanoFactor,
    g2Zero
  };
}

/**
 * Educational second-harmonic phase matching and instantaneous Kerr response.
 * SHG uses the undepleted-pump plane-wave envelope: I_2w is proportional to
 * L² sinc²(Delta-k L/2). The returned signal is a relative proxy, not an
 * absolute conversion efficiency. Kerr quantities use n(I)=n0+n2 I.
 */
export function calculateNonlinearOptics(config = {}) {
  const wavelengthNm = config.wavelengthNm ?? 532;
  const crystalLengthMm = config.crystalLengthMm ?? 5;
  const phaseMismatchPerMm = config.phaseMismatchPerMm ?? 0;
  const intensityGWcm2 = config.intensityGWcm2 ?? 1;
  const n2Scale = config.n2Scale ?? 1.5;
  if (![wavelengthNm, crystalLengthMm, phaseMismatchPerMm, intensityGWcm2, n2Scale].every(Number.isFinite)
      || wavelengthNm <= 0 || crystalLengthMm <= 0 || intensityGWcm2 < 0 || n2Scale < 0) {
    throw new RangeError("Nonlinear-optics parameters must be finite; wavelength and length must be positive and intensity and n2 non-negative.");
  }
  const argument = phaseMismatchPerMm * crystalLengthMm / 2;
  const sinc = Math.abs(argument) < 1e-12 ? 1 : Math.sin(argument) / argument;
  const phaseMatching = sinc ** 2;
  const relativeSHGSignalMm2 = crystalLengthMm ** 2 * phaseMatching;
  const intensityWm2 = intensityGWcm2 * 1e13;
  const nonlinearIndex = n2Scale * 1e-20 * intensityWm2;
  const nonlinearPhaseRad = 2 * Math.PI / (wavelengthNm * 1e-9)
    * nonlinearIndex * crystalLengthMm * 1e-3;
  const mismatchAxisPerMm = new Float64Array(401);
  const phaseMatchingCurve = new Float64Array(401);
  const mismatchLimit = 4 * Math.PI / crystalLengthMm;
  for (let index = 0; index < mismatchAxisPerMm.length; index += 1) {
    const mismatch = -mismatchLimit + 2 * mismatchLimit * index / (mismatchAxisPerMm.length - 1);
    const x = mismatch * crystalLengthMm / 2;
    const value = Math.abs(x) < 1e-12 ? 1 : (Math.sin(x) / x) ** 2;
    mismatchAxisPerMm[index] = mismatch;
    phaseMatchingCurve[index] = value;
  }
  return {
    wavelengthNm,
    crystalLengthMm,
    phaseMismatchPerMm,
    intensityGWcm2,
    n2Scale,
    phaseMatching,
    relativeSHGSignalMm2,
    nonlinearIndex,
    nonlinearPhaseRad,
    mismatchAxisPerMm,
    phaseMatchingCurve
  };
}

/** Complex multiplication for the lossless normal-incidence transfer matrix. */
function multiplyComplex(a, b) {
  return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
}

function addComplex(a, b) {
  return [a[0] + b[0], a[1] + b[1]];
}

function multiplyMatrix2(left, right) {
  const result = Array.from({ length: 4 }, () => [0, 0]);
  const [a, b, c, d] = left;
  const [e, f, g, h] = right;
  result[0] = addComplex(multiplyComplex(a, e), multiplyComplex(b, g));
  result[1] = addComplex(multiplyComplex(a, f), multiplyComplex(b, h));
  result[2] = addComplex(multiplyComplex(c, e), multiplyComplex(d, g));
  result[3] = addComplex(multiplyComplex(c, f), multiplyComplex(d, h));
  return result;
}

function layerCharacteristicMatrix(refractiveIndex, phase) {
  const cosine = Math.cos(phase);
  const sine = Math.sin(phase);
  return [
    [cosine, 0], [0, sine / refractiveIndex],
    [0, refractiveIndex * sine], [cosine, 0]
  ];
}

/**
 * Normal-incidence, lossless 1D dielectric bilayer photonic crystal.
 * Bloch half-trace classifies allowed bands (|Tr(M)/2| <= 1) and gaps;
 * finite-stack transmission is computed with characteristic matrices.
 */
export function calculatePhotonicCrystal(config = {}) {
  const nA = config.nA ?? 1.45;
  const nB = config.nB ?? 2.1;
  const thicknessANm = config.thicknessANm ?? 95;
  const thicknessBNm = config.thicknessBNm ?? 65;
  const periods = config.periods ?? 6;
  const wavelengthMinNm = config.wavelengthMinNm ?? 350;
  const wavelengthMaxNm = config.wavelengthMaxNm ?? 950;
  const samples = config.samples ?? 401;
  if (![nA, nB, thicknessANm, thicknessBNm, wavelengthMinNm, wavelengthMaxNm].every(Number.isFinite)
      || nA < 1 || nB < 1 || thicknessANm <= 0 || thicknessBNm <= 0
      || wavelengthMinNm <= 0 || wavelengthMaxNm <= wavelengthMinNm) {
    throw new RangeError("Photonic-crystal indices, thicknesses and wavelength range must be finite and physical.");
  }
  if (!Number.isInteger(periods) || periods < 1 || periods > 30) {
    throw new RangeError("Photonic-crystal periods must be an integer from 1 to 30.");
  }
  if (!Number.isInteger(samples) || samples < 101 || samples > 2001) {
    throw new RangeError("Photonic-crystal samples must be an integer from 101 to 2001.");
  }
  const wavelengthNm = new Float64Array(samples);
  const blochHalfTrace = new Float64Array(samples);
  const transmittance = new Float64Array(samples);
  const stopBand = new Uint8Array(samples);
  const periodNm = thicknessANm + thicknessBNm;
  const designWavelengthNm = 2 * (nA * thicknessANm + nB * thicknessBNm);
  let stopBandSamples = 0;
  for (let index = 0; index < samples; index += 1) {
    const wavelength = wavelengthMinNm + (wavelengthMaxNm - wavelengthMinNm) * index / (samples - 1);
    const phaseA = 2 * Math.PI * nA * thicknessANm / wavelength;
    const phaseB = 2 * Math.PI * nB * thicknessBNm / wavelength;
    const cosA = Math.cos(phaseA);
    const cosB = Math.cos(phaseB);
    const sinA = Math.sin(phaseA);
    const sinB = Math.sin(phaseB);
    const bloch = cosA * cosB - 0.5 * (nA / nB + nB / nA) * sinA * sinB;
    const isStopBand = Math.abs(bloch) > 1 + 1e-10;
    wavelengthNm[index] = wavelength;
    blochHalfTrace[index] = bloch;
    stopBand[index] = isStopBand ? 1 : 0;
    if (isStopBand) stopBandSamples += 1;

    const matrixA = layerCharacteristicMatrix(nA, phaseA);
    const matrixB = layerCharacteristicMatrix(nB, phaseB);
    let total = [[1, 0], [0, 0], [0, 0], [1, 0]];
    for (let cell = 0; cell < periods; cell += 1) {
      total = multiplyMatrix2(total, matrixA);
      total = multiplyMatrix2(total, matrixB);
    }
    const denominator = total.reduce((sum, entry) => addComplex(sum, entry), [0, 0]);
    const denominatorMagnitudeSquared = denominator[0] ** 2 + denominator[1] ** 2;
    const value = denominatorMagnitudeSquared > 0 ? 4 / denominatorMagnitudeSquared : 0;
    transmittance[index] = Math.min(1, Math.max(0, value));
  }
  const centerIndex = Math.round((samples - 1) * (designWavelengthNm - wavelengthMinNm) / (wavelengthMaxNm - wavelengthMinNm));
  const safeCenterIndex = Math.max(0, Math.min(samples - 1, centerIndex));
  return {
    nA,
    nB,
    thicknessANm,
    thicknessBNm,
    periods,
    periodNm,
    designWavelengthNm,
    wavelengthNm,
    blochHalfTrace,
    transmittance,
    stopBand,
    stopBandFraction: stopBandSamples / samples,
    designPointInRange: designWavelengthNm >= wavelengthMinNm && designWavelengthNm <= wavelengthMaxNm,
    designPointBlochHalfTrace: blochHalfTrace[safeCenterIndex],
    designPointTransmittance: transmittance[safeCenterIndex]
  };
}

/**
 * Single-mode squeezed thermal covariance in dimensionless quadratures with
 * vacuum variance 1/2 and [X,P]=i. A pure squeezed vacuum saturates det(V)=1/4.
 */
export function calculateSqueezedState(config = {}) {
  const squeezeDb = config.squeezeDb ?? 6;
  const thermalPhotons = config.thermalPhotons ?? 0;
  const angleDeg = config.angleDeg ?? 0;
  if (![squeezeDb, thermalPhotons, angleDeg].every(Number.isFinite)
      || squeezeDb < 0 || squeezeDb > 15 || thermalPhotons < 0 || thermalPhotons > 5) {
    throw new RangeError("Squeezing must be 0–15 dB and thermal occupancy 0–5, with finite angle.");
  }
  const r = squeezeDb * Math.LN10 / 20;
  const thermalScale = thermalPhotons + 0.5;
  const minVariance = thermalScale * Math.exp(-2 * r);
  const maxVariance = thermalScale * Math.exp(2 * r);
  const angleRad = angleDeg * Math.PI / 180;
  const cosine = Math.cos(angleRad);
  const sine = Math.sin(angleRad);
  const varianceXX = minVariance * cosine ** 2 + maxVariance * sine ** 2;
  const variancePP = minVariance * sine ** 2 + maxVariance * cosine ** 2;
  const covarianceXP = (minVariance - maxVariance) * sine * cosine;
  const determinant = varianceXX * variancePP - covarianceXP ** 2;
  const quadratureAngleDeg = new Float64Array(181);
  const quadratureVariance = new Float64Array(181);
  for (let index = 0; index < quadratureAngleDeg.length; index += 1) {
    const theta = index * Math.PI / 180 - angleRad;
    quadratureAngleDeg[index] = index;
    quadratureVariance[index] = minVariance * Math.cos(theta) ** 2 + maxVariance * Math.sin(theta) ** 2;
  }
  return {
    squeezeDb,
    thermalPhotons,
    angleDeg,
    squeezeParameter: r,
    minVariance,
    maxVariance,
    normalizedMinVariance: minVariance / 0.5,
    normalizedMaxVariance: maxVariance / 0.5,
    achievedSqueezingDb: -10 * Math.log10(minVariance / 0.5),
    varianceXX,
    variancePP,
    covarianceXP,
    covarianceDeterminant: determinant,
    uncertaintyProduct: Math.sqrt(Math.max(0, determinant)),
    uncertaintyBound: 0.5,
    quadratureAngleDeg,
    quadratureVariance
  };
}

/**
 * Two-qubit isotropic state: p|Phi+><Phi+| + (1-p) I/4.
 * Exact closed-form purity, concurrence and negativity are returned.
 */
export function calculateBellMixture(config = {}) {
  const bellFraction = config.bellFraction ?? 0.8;
  if (!Number.isFinite(bellFraction) || bellFraction < 0 || bellFraction > 1) {
    throw new RangeError("Bell-state fraction must be between zero and one.");
  }
  const diagonalHigh = (1 + bellFraction) / 4;
  const diagonalLow = (1 - bellFraction) / 4;
  const coherence = bellFraction / 2;
  const densityMatrix = [
    [diagonalHigh, 0, 0, coherence],
    [0, diagonalLow, 0, 0],
    [0, 0, diagonalLow, 0],
    [coherence, 0, 0, diagonalHigh]
  ];
  const purity = (1 + 3 * bellFraction ** 2) / 4;
  const concurrence = Math.max(0, (3 * bellFraction - 1) / 2);
  const negativity = Math.max(0, (3 * bellFraction - 1) / 4);
  const partialTransposeMinimumEigenvalue = (1 - 3 * bellFraction) / 4;
  return {
    bellFraction,
    densityMatrix,
    purity,
    concurrence,
    negativity,
    partialTransposeMinimumEigenvalue,
    entangled: bellFraction > 1 / 3 + 1e-12
  };
}
