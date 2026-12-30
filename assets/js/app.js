/* SPDX-License-Identifier: AGPL-3.0-or-later
 * Copyright (C) 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
 */

import { DEFAULT_CONFIG, calculateTeachingMetrics, simulate, simulateFourier2D, airyIntensityNormalized, calculateRayleigh, calculateMichelson, simulateMichelsonProfile, calculateFabryPerot, simulateFabryPerotSpectrum, calculatePolarization, simulateDigitalHologram, calculateGratingSpectrometer, calculateGaussianBeam, calculateOpticalCoherence, calculateSinglePhotonInterference, calculatePhotonStatistics, calculateNonlinearOptics, calculatePhotonicCrystal, calculateSqueezedState, calculateBellMixture } from "./optics.js";
import { TRANSLATIONS, translate } from "./i18n.js";

const state = {
  ...DEFAULT_CONFIG,
  lang: "es",
  theme: "dark"
};

const element = (id) => document.getElementById(id);
const controls = {
  wavelength: element("wavelength"),
  slitWidth: element("slit-width"),
  slitPeriod: element("slit-period"),
  slitCount: element("slit-count"),
  distance: element("distance"),
  mode: element("propagation-mode"),
  language: element("language-select"),
  theme: element("theme-toggle"),
  reset: element("reset-button"),
  warning: element("parameter-warning"),
  modelNote: element("model-note")
};

const fourierControls = {
  shape: element("aperture-shape"),
  filter: element("spatial-filter"),
  cutoff: element("filter-cutoff"),
  cutoffValue: element("filter-cutoff-value"),
  note: element("filter-note"),
  shapeNote: element("aperture-shape-note")
};

const rayleighControls = {
  diameter: element("aperture-diameter"),
  diameterValue: element("aperture-diameter-value"),
  separation: element("source-separation"),
  separationValue: element("source-separation-value"),
  limitValue: element("rayleigh-limit-value"),
  ratioValue: element("rayleigh-ratio-value"),
  status: element("rayleigh-status")
};

const michelsonControls = {
  displacement: element("michelson-displacement"),
  displacementValue: element("michelson-displacement-value"),
  refractiveIndex: element("michelson-index"),
  refractiveIndexValue: element("michelson-index-value")
};

const fabryControls = {
  length: element("fp-length"),
  lengthValue: element("fp-length-value"),
  reflectivity: element("fp-reflectivity"),
  reflectivityValue: element("fp-reflectivity-value")
};

const polarizationControls = {
  inputAngle: element("pol-input-angle"),
  inputAngleValue: element("pol-input-angle-value"),
  waveplate: element("pol-waveplate"),
  axisAngle: element("pol-axis-angle"),
  axisAngleValue: element("pol-axis-angle-value"),
  analyzerAngle: element("pol-analyzer-angle"),
  analyzerAngleValue: element("pol-analyzer-angle-value")
};

const holographyControls = {
  shape: element("holo-object"),
  carrier: element("holo-carrier"),
  carrierValue: element("holo-carrier-value"),
  phase: element("holo-phase"),
  phaseValue: element("holo-phase-value")
};

const spectrometerControls = {
  density: element("spec-density"),
  densityValue: element("spec-density-value"),
  grooves: element("spec-grooves"),
  groovesValue: element("spec-grooves-value"),
  separation: element("spec-separation"),
  separationValue: element("spec-separation-value"),
  order: element("spec-order")
};

const gaussianControls = {
  waist: element("gauss-waist"),
  waistValue: element("gauss-waist-value"),
  distance: element("gauss-distance"),
  distanceValue: element("gauss-distance-value"),
  m2: element("gauss-m2"),
  m2Value: element("gauss-m2-value")
};

const quantumControls = {
  bandwidth: element("coh-bandwidth"),
  bandwidthValue: element("coh-bandwidth-value"),
  opd: element("coh-opd"),
  opdValue: element("coh-opd-value"),
  balance: element("coh-balance"),
  balanceValue: element("coh-balance-value"),
  photonPhase: element("photon-phase"),
  photonPhaseValue: element("photon-phase-value"),
  distinguishability: element("photon-distinguishability"),
  distinguishabilityValue: element("photon-distinguishability-value"),
  photonState: element("photon-state"),
  photonMean: element("photon-mean"),
  photonMeanValue: element("photon-mean-value")
};


const nonlinearControls = {
  length: element("nl-length"),
  mismatch: element("nl-mismatch"),
  intensity: element("nl-intensity"),
  n2: element("nl-n2")
};

const photonicControls = {
  nA: element("pc-index-a"),
  nB: element("pc-index-b"),
  thicknessA: element("pc-thickness-a"),
  thicknessB: element("pc-thickness-b"),
  periods: element("pc-periods")
};

const advancedQuantumControls = {
  squeeze: element("sq-squeeze"),
  thermal: element("sq-thermal"),
  angle: element("sq-angle"),
  bellFraction: element("dm-bell-fraction")
};

function currentText(key) {
  return translate(state.lang, key);
}

function applyTranslations() {
  document.documentElement.lang = state.lang;
  document.title = currentText("pageTitle");
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = currentText(node.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((node) => {
    node.setAttribute("aria-label", currentText(node.dataset.i18nAria));
  });
  controls.language.value = state.lang;
  controls.theme.textContent = currentText(state.theme === "dark" ? "themeLight" : "themeDark");
}

function readControls() {
  state.wavelengthNm = Number(controls.wavelength.value);
  state.slitWidthUm = Number(controls.slitWidth.value);
  state.slitPeriodUm = Number(controls.slitPeriod.value);
  state.slitCount = Number(controls.slitCount.value);
  state.distanceM = Number(controls.distance.value);
  state.mode = controls.mode.value;
}

function updateValues() {
  element("wavelength-value").textContent = `${state.wavelengthNm} nm`;
  element("slit-width-value").textContent = `${state.slitWidthUm} µm`;
  element("slit-period-value").textContent = `${state.slitPeriodUm} µm`;
  element("slit-count-value").textContent = `${state.slitCount} ${currentText("unitsSlits")}`;
  const distanceLabel = state.distanceM < 0.01
    ? `${(state.distanceM * 1000).toFixed(0)} mm`
    : state.distanceM < 1
      ? `${(state.distanceM * 100).toFixed(1)} cm`
      : `${state.distanceM.toFixed(2)} m`;
  element("distance-value").textContent = distanceLabel;
  const overlap = state.slitCount > 1 && state.slitPeriodUm < state.slitWidthUm;
  controls.warning.hidden = !overlap;
  controls.warning.textContent = currentText("overlapWarning");
  controls.modelNote.textContent = currentText(state.mode === "fresnel" ? "noteNear" : "noteFar");
  element("model-name").textContent = currentText(state.mode === "fresnel" ? "modelNear" : "modelFar");
  const metrics = calculateTeachingMetrics(state);
  element("metric-fringe").textContent = metrics.fringeSpacingMm === null ? "—" : `${metrics.fringeSpacingMm.toFixed(2)} mm`;
  element("metric-fringe-note").textContent = currentText(state.slitCount > 1 ? "fringeFormula" : "fringeSingle");
  element("metric-angle").textContent = `${metrics.firstMinimumMrad.toFixed(2)} mrad`;
  element("metric-fresnel").textContent = metrics.fresnelNumber.toFixed(4);
  const regimeKey = metrics.regime === "fraunhofer" ? "regimeFar" : metrics.regime === "transition" ? "regimeTransition" : "regimeNear";
  element("metric-regime-note").textContent = currentText(regimeKey);
}

function canvasContext(canvas) {
  const rect = canvas.getBoundingClientRect();
  const ratio = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  const width = Math.max(1, Math.round(rect.width * ratio));
  const height = Math.max(1, Math.round(rect.height * ratio));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const context = canvas.getContext("2d");
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { context, width: rect.width, height: rect.height };
}

function themeColor(variable) {
  return getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
}

function drawLine(canvas, xValues, yValues, options = {}) {
  const { context: ctx, width, height } = canvasContext(canvas);
  const left = 62;
  const right = 18;
  const top = 14;
  const bottom = options.xLabel ? 40 : 24;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const xMin = options.xMin ?? xValues[0];
  const xMax = options.xMax ?? xValues[xValues.length - 1];
  const yMin = options.yMin ?? 0;
  const yMax = options.yMax ?? 1;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = themeColor("--panel");
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = themeColor("--grid");
  ctx.lineWidth = 1;
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillStyle = themeColor("--muted");
  for (let tick = 0; tick <= 4; tick += 1) {
    const y = top + plotHeight * tick / 4;
    ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(width - right, y); ctx.stroke();
    const label = (yMax - (yMax - yMin) * tick / 4).toFixed(2);
    ctx.fillText(label, 8, y + 3);
  }
  for (let tick = 0; tick <= 4; tick += 1) {
    const x = left + plotWidth * tick / 4;
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, top + plotHeight); ctx.stroke();
    const label = (xMin + (xMax - xMin) * tick / 4).toFixed(options.xDecimals ?? 1);
    ctx.fillText(label, x - 11, height - 19);
  }
  const lineGradient = ctx.createLinearGradient(left, 0, width - right, 0);
  lineGradient.addColorStop(0, themeColor("--accent"));
  lineGradient.addColorStop(0.55, themeColor("--blue"));
  lineGradient.addColorStop(1, themeColor("--violet"));
  ctx.strokeStyle = lineGradient;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.beginPath();
  let drawing = false;
  for (let index = 0; index < xValues.length; index += 1) {
    const xValue = xValues[index];
    if (xValue < xMin || xValue > xMax) continue;
    const x = left + (xValue - xMin) / (xMax - xMin) * plotWidth;
    const y = top + (1 - (yValues[index] - yMin) / (yMax - yMin)) * plotHeight;
    if (!drawing) { ctx.moveTo(x, y); drawing = true; }
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  if (options.xLabel) {
    ctx.fillStyle = themeColor("--muted");
    ctx.textAlign = "center";
    ctx.font = "13px system-ui, sans-serif";
    ctx.fillText(options.xLabel, left + plotWidth / 2, height - 3);
    ctx.textAlign = "start";
  }
  ctx.fillStyle = themeColor("--muted");
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillText(options.yLabel ?? currentText("axisIntensity"), 8, 11);
}

function drawBars(canvas, values, options = {}) {
  const { context: ctx, width, height } = canvasContext(canvas);
  const left = 54; const right = 14; const top = 14; const bottom = 38;
  const plotWidth = width - left - right; const plotHeight = height - top - bottom;
  const maximum = options.yMax ?? Math.max(...values) * 1.08;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = themeColor("--panel"); ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = themeColor("--grid"); ctx.lineWidth = 1;
  ctx.font = "11px system-ui, sans-serif"; ctx.fillStyle = themeColor("--muted");
  for (let tick = 0; tick <= 4; tick += 1) {
    const y = top + plotHeight * tick / 4;
    ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(width - right, y); ctx.stroke();
    ctx.fillText((maximum * (1 - tick / 4)).toFixed(2), 7, y + 3);
  }
  const step = plotWidth / values.length; const barWidth = Math.max(1, step * 0.78);
  const gradient = ctx.createLinearGradient(0, top, 0, top + plotHeight);
  gradient.addColorStop(0, themeColor("--accent")); gradient.addColorStop(1, themeColor("--blue"));
  ctx.fillStyle = gradient;
  for (let index = 0; index < values.length; index += 1) {
    const barHeight = Math.max(0, values[index] / maximum * plotHeight);
    ctx.fillRect(left + index * step + (step - barWidth) / 2, top + plotHeight - barHeight, barWidth, barHeight);
  }
  ctx.fillStyle = themeColor("--muted"); ctx.font = "11px system-ui, sans-serif";
  const labelStep = Math.max(1, Math.ceil(values.length / 8));
  for (let index = 0; index < values.length; index += labelStep) {
    ctx.fillText(String(index), left + index * step - 3, height - 19);
  }
  ctx.textAlign = "center"; ctx.font = "13px system-ui, sans-serif";
  ctx.fillText(options.xLabel ?? "n", left + plotWidth / 2, height - 2); ctx.textAlign = "start";
  ctx.fillText(options.yLabel ?? "P(n)", 7, 11);
}

function screenColor(value) {
  const stops = [
    [0.00, [13, 17, 47]],
    [0.28, [42, 67, 151]],
    [0.58, [34, 171, 203]],
    [0.82, [244, 184, 82]],
    [1.00, [255, 247, 218]]
  ];
  for (let index = 1; index < stops.length; index += 1) {
    const [upperPoint, upperColor] = stops[index];
    const [lowerPoint, lowerColor] = stops[index - 1];
    if (value <= upperPoint) {
      const mix = (value - lowerPoint) / (upperPoint - lowerPoint);
      return lowerColor.map((channel, channelIndex) => Math.round(channel + (upperColor[channelIndex] - channel) * mix));
    }
  }
  return stops.at(-1)[1];
}

function drawScreen(canvas, xValues, yValues, xMin, xMax) {
  const { context: ctx, width, height } = canvasContext(canvas);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#07101b";
  ctx.fillRect(0, 0, width, height);
  const pixels = ctx.createImageData(canvas.width, canvas.height);
  const columns = pixels.width;
  const rows = pixels.height;
  let visibleMaximum = 0;
  const intensities = new Float64Array(columns);
  for (let col = 0; col < columns; col += 1) {
    const x = xMin + (xMax - xMin) * col / Math.max(1, columns - 1);
    let low = 0; let high = xValues.length - 1;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (xValues[middle] < x) low = middle + 1; else high = middle;
    }
    const value = yValues[low] ?? 0;
    intensities[col] = value;
    if (value > visibleMaximum) visibleMaximum = value;
  }
  for (let col = 0; col < columns; col += 1) {
    const value = visibleMaximum > 0 ? Math.pow(intensities[col] / visibleMaximum, 0.38) : 0;
    const color = screenColor(value);
    for (let row = 0; row < rows; row += 1) {
      const vertical = 0.78 + 0.22 * Math.cos((row / rows - 0.5) * Math.PI);
      const offset = (row * columns + col) * 4;
      pixels.data[offset] = Math.round(color[0] * vertical);
      pixels.data[offset + 1] = Math.round(color[1] * vertical);
      pixels.data[offset + 2] = Math.round(color[2] * vertical);
      pixels.data[offset + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  const ratio = canvas.width / Math.max(1, width);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.strokeStyle = "rgba(255,255,255,.25)";
  ctx.beginPath(); ctx.moveTo(0, height / 2); ctx.lineTo(width, height / 2); ctx.stroke();
}

function drawAperture(canvas, aperture) {
  const { context: ctx, width, height } = canvasContext(canvas);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#07101b";
  ctx.fillRect(0, 0, width, height);
  const count = aperture.real.length;
  for (let col = 0; col < width; col += 1) {
    const index = Math.min(count - 1, Math.floor(col / width * count));
    const open = aperture.real[index] > 0;
    ctx.fillStyle = open ? "#5eead4" : "#263849";
    ctx.fillRect(col, height * 0.22, 1.5, height * 0.56);
  }
  ctx.fillStyle = "#91a7bb";
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillText("0", 8, 15);
  ctx.fillText("x", width - 15, 13);
}

function drawScalarMap(canvas, data, size, mode = "intensity") {
  const { context: ctx } = canvasContext(canvas);
  const image = ctx.createImageData(canvas.width, canvas.height);
  const background = [13, 23, 39];
  for (let py = 0; py < image.height; py += 1) {
    const sourceY = Math.min(size - 1, Math.floor(py / image.height * size));
    for (let px = 0; px < image.width; px += 1) {
      const sourceX = Math.min(size - 1, Math.floor(px / image.width * size));
      const value = data[sourceY * size + sourceX] ?? 0;
      let color;
      if (mode === "aperture") {
        color = value > 0.5 ? [94, 234, 212] : background;
      } else if (mode === "phase") {
        const hue = ((value + Math.PI) / (2 * Math.PI) * 6 + 6) % 6;
        const sector = Math.floor(hue);
        const fraction = hue - sector;
        const low = 46;
        const high = 238;
        const rising = Math.round(low + (high - low) * fraction);
        const falling = Math.round(high - (high - low) * fraction);
        const colors = [[high, rising, low], [falling, high, low], [low, high, rising], [low, falling, high], [rising, low, high], [high, low, falling]];
        color = colors[sector];
      } else {
        const mapped = mode === "spectrum"
          ? Math.log1p(value * 12000) / Math.log1p(12000)
          : Math.pow(Math.max(0, value), 0.34);
        color = screenColor(Math.max(0, Math.min(1, mapped)));
      }
      const offset = (py * image.width + px) * 4;
      image.data[offset] = color[0];
      image.data[offset + 1] = color[1];
      image.data[offset + 2] = color[2];
      image.data[offset + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
}

function drawFourierSpectrum(canvas, data, size, filter, cutoff) {
  drawScalarMap(canvas, data, size, "spectrum");
  const { context: ctx, width, height } = canvasContext(canvas);
  const centerX = width / 2;
  const centerY = height / 2;
  const scale = Math.min(width, height) / 2;
  ctx.strokeStyle = "rgba(255,255,255,.82)";
  ctx.lineWidth = 1.2;
  ctx.setLineDash([5, 4]);
  if (filter === "lowpass" || filter === "highpass") {
    ctx.beginPath();
    ctx.arc(centerX, centerY, cutoff * scale, 0, Math.PI * 2);
    ctx.stroke();
  } else if (filter === "bandpass") {
    for (const radius of [cutoff * 0.45, cutoff]) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * scale, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.setLineDash([]);
}

function drawFourier2D() {
  const cutoff = Number(fourierControls.cutoff.value);
  const result = simulateFourier2D({
    samples: 256,
    shape: fourierControls.shape.value,
    filter: fourierControls.filter.value,
    cutoff
  });
  fourierControls.cutoffValue.textContent = `${cutoff.toFixed(2)} · Nyquist`;
  fourierControls.shapeNote.textContent = currentText(`shape${fourierControls.shape.value[0].toUpperCase()}${fourierControls.shape.value.slice(1)}Note`);
  const notes = {
    none: "filterNoneNote",
    lowpass: "filterLowNote",
    highpass: "filterHighNote",
    bandpass: "filterBandNote"
  };
  fourierControls.note.textContent = currentText(notes[result.filter]);
  drawScalarMap(element("aperture-2d-canvas"), result.aperture.real, result.width, "aperture");
  drawFourierSpectrum(element("spectrum-2d-canvas"), result.spectrumIntensity, result.width, result.filter, result.cutoff);
  drawScalarMap(element("reconstruction-2d-canvas"), result.reconstructedIntensity, result.width, "intensity");
}

let airyPatternCache;

function drawAiryPattern(canvas) {
  const size = 192;
  if (!airyPatternCache) {
    airyPatternCache = new Float64Array(size * size);
    for (let y = 0; y < size; y += 1) {
      const ny = ((y + 0.5) / size - 0.5) * 7.2;
      for (let x = 0; x < size; x += 1) {
        const nx = ((x + 0.5) / size - 0.5) * 7.2;
        airyPatternCache[y * size + x] = airyIntensityNormalized(Math.hypot(nx, ny));
      }
    }
  }
  drawScalarMap(canvas, airyPatternCache, size, "intensity");
}

function drawRayleighProfile(canvas, separationRatio) {
  const count = 501;
  const extent = Math.max(3.5, separationRatio / 2 + 1.25);
  const x = new Float64Array(count);
  const y = new Float64Array(count);
  for (let index = 0; index < count; index += 1) {
    const position = -extent + 2 * extent * index / (count - 1);
    x[index] = position;
    y[index] = airyIntensityNormalized(Math.abs(position - separationRatio / 2))
      + airyIntensityNormalized(Math.abs(position + separationRatio / 2));
  }
  const peak = Math.max(...y);
  for (let index = 0; index < count; index += 1) y[index] /= Math.max(peak, 1);
  drawLine(canvas, x, y, {
    xMin: -extent,
    xMax: extent,
    yMin: 0,
    yMax: 1,
    xLabel: currentText("rayleighProfileAxis"),
    yLabel: currentText("axisIntensity"),
    xDecimals: 1
  });
}

function drawRayleigh() {
  const diameter = Number(rayleighControls.diameter.value);
  const separation = Number(rayleighControls.separation.value);
  const metrics = calculateRayleigh(state.wavelengthNm, diameter, separation);
  rayleighControls.diameterValue.textContent = `${diameter} mm`;
  rayleighControls.separationValue.textContent = `${separation.toFixed(1)}″`;
  rayleighControls.limitValue.textContent = `${metrics.angularResolutionArcsec.toFixed(2)}″`;
  rayleighControls.ratioValue.textContent = `${metrics.ratio.toFixed(2)} × ${currentText("rayleighLimit").toLowerCase()}`;
  rayleighControls.status.textContent = currentText(metrics.resolved ? "rayleighResolved" : "rayleighUnresolved");
  rayleighControls.status.classList.toggle("is-resolved", metrics.resolved);
  rayleighControls.status.classList.toggle("is-unresolved", !metrics.resolved);
  drawAiryPattern(element("airy-canvas"));
  drawRayleighProfile(element("rayleigh-profile-canvas"), metrics.ratio);
}


function drawMichelson() {
  const displacement = Number(michelsonControls.displacement.value);
  const refractiveIndex = Number(michelsonControls.refractiveIndex.value);
  const result = calculateMichelson(state.wavelengthNm, displacement, refractiveIndex);
  const profile = simulateMichelsonProfile(state.wavelengthNm, displacement, refractiveIndex);
  michelsonControls.displacementValue.textContent = `${displacement.toFixed(3)} µm`;
  michelsonControls.refractiveIndexValue.textContent = refractiveIndex.toFixed(2);
  element("michelson-opd-value").textContent = `${result.opticalPathDifferenceNm.toFixed(1)} nm`;
  element("michelson-fringe-value").textContent = result.fringeCount.toFixed(2);
  element("michelson-intensity-value").textContent = `${(result.intensityNormalized * 100).toFixed(1)}%`;
  drawLine(element("michelson-canvas"), profile.displacementUm, profile.intensity, {
    xMin: profile.displacementUm[0],
    xMax: profile.displacementUm.at(-1),
    yMin: 0,
    yMax: 1,
    xLabel: currentText("michelsonProfileAxis"),
    yLabel: currentText("axisIntensity"),
    xDecimals: 3
  });
}

function drawFabryPerot() {
  const length = Number(fabryControls.length.value);
  const reflectivity = Number(fabryControls.reflectivity.value) / 100;
  const metrics = calculateFabryPerot(state.wavelengthNm, length, reflectivity);
  const spectrum = simulateFabryPerotSpectrum(state.wavelengthNm, length, reflectivity);
  fabryControls.lengthValue.textContent = `${length} µm`;
  fabryControls.reflectivityValue.textContent = `${(reflectivity * 100).toFixed(0)}%`;
  element("fp-transmission-value").textContent = `${(metrics.transmission * 100).toFixed(1)}%`;
  element("fp-finesse-value").textContent = metrics.finesse.toFixed(1);
  element("fp-fsr-value").textContent = `${metrics.freeSpectralRangeNm.toFixed(3)} nm`;
  drawLine(element("fabry-perot-canvas"), spectrum.wavelengthNm, spectrum.transmission, {
    xMin: spectrum.wavelengthNm[0],
    xMax: spectrum.wavelengthNm.at(-1),
    yMin: 0,
    yMax: 1,
    xLabel: currentText("fpSpectrumAxis"),
    yLabel: currentText("fpTransmission"),
    xDecimals: 2
  });
}

function drawPolarizationEllipse(canvas, result) {
  const { context: ctx, width, height } = canvasContext(canvas);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = themeColor("--panel-raised");
  ctx.fillRect(0, 0, width, height);
  const centerX = width / 2;
  const centerY = height / 2;
  const scale = Math.max(12, Math.min(width, height) * 0.37);
  ctx.strokeStyle = themeColor("--grid");
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(centerX - scale * 1.15, centerY);
  ctx.lineTo(centerX + scale * 1.15, centerY);
  ctx.moveTo(centerX, centerY - scale * 1.15);
  ctx.lineTo(centerX, centerY + scale * 1.15);
  ctx.stroke();
  ctx.fillStyle = themeColor("--muted");
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillText("Eₓ", centerX + scale * 1.08, centerY - 8);
  ctx.fillText("Eᵧ", centerX + 8, centerY - scale * 1.08);
  ctx.strokeStyle = "rgba(117,191,255,.28)";
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.arc(centerX, centerY, scale, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  const { exReal, exImag, eyReal, eyImag } = result.jones;
  ctx.beginPath();
  for (let index = 0; index <= 360; index += 1) {
    const phase = 2 * Math.PI * index / 360;
    const x = exReal * Math.cos(phase) + exImag * Math.sin(phase);
    const y = eyReal * Math.cos(phase) + eyImag * Math.sin(phase);
    const px = centerX + x * scale;
    const py = centerY - y * scale;
    if (index === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = "rgba(94,234,212,.16)";
  ctx.fill();
  ctx.strokeStyle = themeColor("--accent");
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = themeColor("--violet");
  ctx.beginPath();
  ctx.arc(centerX + exReal * scale, centerY - eyReal * scale, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawPolarization() {
  const inputAngleDeg = Number(polarizationControls.inputAngle.value);
  const waveplate = polarizationControls.waveplate.value;
  const waveplateAngleDeg = Number(polarizationControls.axisAngle.value);
  const analyzerAngleDeg = Number(polarizationControls.analyzerAngle.value);
  const result = calculatePolarization({ inputAngleDeg, waveplate, waveplateAngleDeg, analyzerAngleDeg });
  polarizationControls.inputAngleValue.textContent = `${inputAngleDeg}°`;
  polarizationControls.axisAngleValue.textContent = `${waveplateAngleDeg}°`;
  polarizationControls.analyzerAngleValue.textContent = `${analyzerAngleDeg}°`;
  element("pol-transmission-value").textContent = `${(result.transmission * 100).toFixed(1)}%`;
  const stateKey = result.polarizationState === "linear" ? "polStateLinear"
    : result.polarizationState === "elliptical" ? "polStateElliptical" : "polStateCircular";
  element("pol-state-value").textContent = currentText(stateKey);
  element("pol-stokes-value").textContent = `S₁ ${result.stokes.s1.toFixed(2)} · S₂ ${result.stokes.s2.toFixed(2)} · S₃ ${result.stokes.s3.toFixed(2)}`;
  drawPolarizationEllipse(element("polarization-canvas"), result);
}

function drawDigitalHolography() {
  const carrierBins = Number(holographyControls.carrier.value);
  const phaseDeg = Number(holographyControls.phase.value);
  const result = simulateDigitalHologram({
    samples: 128,
    shape: holographyControls.shape.value,
    carrierBins,
    filterRadiusBins: 10,
    referencePhaseDeg: phaseDeg
  });
  holographyControls.carrierValue.textContent = `${carrierBins} bins`;
  holographyControls.phaseValue.textContent = `${phaseDeg}°`;
  element("holo-sideband-value").textContent = `${result.retainedBins} bins`;
  drawScalarMap(element("holo-object-canvas"), result.objectAmplitude, result.width, "aperture");
  drawScalarMap(element("holo-recording-canvas"), result.hologramIntensity, result.width, "intensity");
  drawScalarMap(element("holo-reconstruction-canvas"), result.reconstructedPhase, result.width, "phase");
}

function drawSpectrometer() {
  const density = Number(spectrometerControls.density.value);
  const grooves = Number(spectrometerControls.grooves.value);
  const separation = Number(spectrometerControls.separation.value);
  const order = Number(spectrometerControls.order.value);
  const result = calculateGratingSpectrometer({
    wavelengthNm: state.wavelengthNm,
    groovesPerMm: density,
    illuminatedGrooves: grooves,
    lineSeparationNm: separation,
    order
  });
  spectrometerControls.densityValue.textContent = `${density} lines/mm`;
  spectrometerControls.groovesValue.textContent = String(grooves);
  spectrometerControls.separationValue.textContent = `${separation.toFixed(2)} nm`;
  element("spec-angle-value").textContent = `${result.centralAngleDeg.toFixed(2)}°`;
  element("spec-resolution-value").textContent = `${result.minimumSeparationNm.toFixed(3)} nm`;
  element("spec-status-value").textContent = currentText(result.resolved ? "specResolved" : "specUnresolved");
  drawLine(element("spectrometer-canvas"), result.wavelengthAxisNm, result.intensity, {
    xMin: result.wavelengthAxisNm[0],
    xMax: result.wavelengthAxisNm.at(-1),
    yMin: 0,
    yMax: 1,
    xLabel: currentText("spectrometerAxis"),
    yLabel: currentText("axisIntensity"),
    xDecimals: 3
  });
}

function drawGaussianBeam() {
  const waist = Number(gaussianControls.waist.value);
  const distance = Number(gaussianControls.distance.value);
  const m2 = Number(gaussianControls.m2.value);
  const result = calculateGaussianBeam({ wavelengthNm: state.wavelengthNm, waistUm: waist, zMm: distance, m2 });
  gaussianControls.waistValue.textContent = `${waist} µm`;
  gaussianControls.distanceValue.textContent = `${distance} mm`;
  gaussianControls.m2Value.textContent = m2.toFixed(1);
  element("gauss-rayleigh-value").textContent = `${result.rayleighRangeMm.toFixed(2)} mm`;
  element("gauss-divergence-value").textContent = `${result.divergenceMrad.toFixed(2)} mrad`;
  element("gauss-radius-value").textContent = `${result.beamRadiusUm.toFixed(1)} µm`;
  const radiusMaximum = Math.max(...result.propagationRadiusUm) * 1.08;
  drawLine(element("gaussian-beam-canvas"), result.propagationZMm, result.propagationRadiusUm, {
    xMin: result.propagationZMm[0],
    xMax: result.propagationZMm.at(-1),
    yMin: 0,
    yMax: radiusMaximum,
    xLabel: currentText("gaussianDistanceAxis"),
    yLabel: currentText("gaussianRadiusAxis"),
    xDecimals: 1
  });
  drawLine(element("gaussian-profile-canvas"), result.radialPositionUm, result.radialIntensity, {
    xMin: result.radialPositionUm[0],
    xMax: result.radialPositionUm.at(-1),
    yMin: 0,
    yMax: 1,
    xLabel: currentText("gaussianRadialAxis"),
    yLabel: currentText("axisIntensity"),
    xDecimals: 0
  });
}

function drawQuantumCoherence() {
  const bandwidth = Number(quantumControls.bandwidth.value);
  const opd = Number(quantumControls.opd.value);
  const balance = Number(quantumControls.balance.value);
  const result = calculateOpticalCoherence({
    wavelengthNm: state.wavelengthNm,
    bandwidthNm: bandwidth,
    opticalPathDifferenceUm: opd,
    armIntensityRatio: balance
  });
  quantumControls.bandwidthValue.textContent = `${bandwidth.toFixed(1)} nm`;
  quantumControls.opdValue.textContent = `${opd.toFixed(1)} µm`;
  quantumControls.balanceValue.textContent = balance.toFixed(2);
  element("coh-length-value").textContent = `${result.coherenceLengthUm.toFixed(2)} µm`;
  element("coh-degree-value").textContent = result.coherenceMagnitude.toFixed(3);
  element("coh-visibility-value").textContent = `${(result.visibility * 100).toFixed(1)}%`;

  const envelopeX = new Float64Array(401);
  const envelopeY = new Float64Array(401);
  for (let index = 0; index < envelopeX.length; index += 1) {
    const path = -4 * result.coherenceLengthUm + 8 * result.coherenceLengthUm * index / (envelopeX.length - 1);
    envelopeX[index] = path;
    envelopeY[index] = Math.exp(-((path / result.coherenceLengthUm) ** 2));
  }
  drawLine(element("coherence-envelope-canvas"), envelopeX, envelopeY, {
    xMin: envelopeX[0], xMax: envelopeX.at(-1), yMin: 0, yMax: 1,
    xLabel: currentText("coherencePathAxis"), yLabel: "|g¹|", xDecimals: 1
  });
  const phaseX = new Float64Array(361);
  const fringeY = new Float64Array(361);
  for (let index = 0; index < phaseX.length; index += 1) {
    const phaseDeg = index;
    phaseX[index] = phaseDeg;
    fringeY[index] = 1 + result.visibility * Math.cos(phaseDeg * Math.PI / 180);
  }
  drawLine(element("coherence-fringes-canvas"), phaseX, fringeY, {
    xMin: 0, xMax: 360, yMin: 0, yMax: 2,
    xLabel: currentText("phaseAxis"), yLabel: "I/⟨I⟩", xDecimals: 0
  });
}

function drawSinglePhoton() {
  const phaseDeg = Number(quantumControls.photonPhase.value);
  const distinguishability = Number(quantumControls.distinguishability.value);
  const result = calculateSinglePhotonInterference({ phaseDeg, distinguishability });
  quantumControls.photonPhaseValue.textContent = `${phaseDeg}°`;
  quantumControls.distinguishabilityValue.textContent = distinguishability.toFixed(2);
  element("photon-visibility-value").textContent = result.visibility.toFixed(3);
  element("photon-detector-zero-value").textContent = `${(result.detector0Probability * 100).toFixed(1)}%`;
  element("photon-detector-one-value").textContent = `${(result.detector1Probability * 100).toFixed(1)}%`;
  element("complementarity-value").textContent = `D² + V² = ${result.complementaritySum.toFixed(3)}`;
  const phaseX = new Float64Array(361);
  const probability = new Float64Array(361);
  for (let index = 0; index < phaseX.length; index += 1) {
    phaseX[index] = index;
    probability[index] = calculateSinglePhotonInterference({ phaseDeg: index, distinguishability }).detector0Probability;
  }
  drawLine(element("single-photon-canvas"), phaseX, probability, {
    xMin: 0, xMax: 360, yMin: 0, yMax: 1,
    xLabel: currentText("phaseAxis"), yLabel: "P(D₀)", xDecimals: 0
  });
}

function drawPhotonStatistics() {
  const model = quantumControls.photonState.value;
  const mean = Number(quantumControls.photonMean.value);
  const result = calculatePhotonStatistics({ model, meanPhotons: mean, maxPhotons: 80 });
  quantumControls.photonMeanValue.textContent = String(mean);
  element("photon-variance-value").textContent = result.variance.toFixed(2);
  element("photon-fano-value").textContent = result.fanoFactor.toFixed(2);
  element("photon-g2-value").textContent = result.g2Zero.toFixed(3);
  drawBars(element("photon-statistics-canvas"), result.probabilities, {
    yMax: Math.max(...result.probabilities) * 1.1,
    xLabel: currentText("photonNumberAxis"), yLabel: currentText("probabilityAxis")
  });
}

function drawQuantumOptics() {
  drawQuantumCoherence();
  drawSinglePhoton();
  drawPhotonStatistics();
}

function drawNonlinearOptics() {
  const length = Number(nonlinearControls.length.value);
  const mismatch = Number(nonlinearControls.mismatch.value);
  const intensity = Number(nonlinearControls.intensity.value);
  const n2 = Number(nonlinearControls.n2.value);
  const result = calculateNonlinearOptics({
    wavelengthNm: state.wavelengthNm,
    crystalLengthMm: length,
    phaseMismatchPerMm: mismatch,
    intensityGWcm2: intensity,
    n2Scale: n2
  });
  element("nl-length-value").textContent = `${length.toFixed(1)} mm`;
  element("nl-mismatch-value").textContent = `${mismatch.toFixed(2)} mm⁻¹`;
  element("nl-intensity-value").textContent = `${intensity.toFixed(2)} GW/cm²`;
  element("nl-n2-value").textContent = `${n2.toFixed(1)} × 10⁻²⁰ m²/W`;
  element("nl-phase-match-value").textContent = `${(result.phaseMatching * 100).toFixed(1)}%`;
  element("nl-relative-signal-value").textContent = result.relativeSHGSignalMm2.toFixed(2);
  element("nl-delta-index-value").textContent = result.nonlinearIndex.toExponential(2);
  element("nl-kerr-phase-value").textContent = `${result.nonlinearPhaseRad.toFixed(4)} rad`;
  drawLine(element("shg-phase-canvas"), result.mismatchAxisPerMm, result.phaseMatchingCurve, {
    xMin: result.mismatchAxisPerMm[0], xMax: result.mismatchAxisPerMm.at(-1), yMin: 0, yMax: 1,
    xLabel: currentText("nlMismatchAxis"), yLabel: currentText("nlResponseAxis"), xDecimals: 1
  });
}

function drawPhotonicCrystal() {
  const result = calculatePhotonicCrystal({
    nA: Number(photonicControls.nA.value),
    nB: Number(photonicControls.nB.value),
    thicknessANm: Number(photonicControls.thicknessA.value),
    thicknessBNm: Number(photonicControls.thicknessB.value),
    periods: Number(photonicControls.periods.value),
    wavelengthMinNm: 350,
    wavelengthMaxNm: 950,
    samples: 401
  });
  element("pc-index-a-value").textContent = Number(photonicControls.nA.value).toFixed(2);
  element("pc-index-b-value").textContent = Number(photonicControls.nB.value).toFixed(2);
  element("pc-thickness-a-value").textContent = `${photonicControls.thicknessA.value} nm`;
  element("pc-thickness-b-value").textContent = `${photonicControls.thicknessB.value} nm`;
  element("pc-periods-value").textContent = photonicControls.periods.value;
  element("pc-design-value").textContent = `${result.designWavelengthNm.toFixed(1)} nm`;
  element("pc-gap-value").textContent = `${(result.stopBandFraction * 100).toFixed(1)}%`;
  element("pc-transmission-value").textContent = result.designPointInRange
    ? `${(result.designPointTransmittance * 100).toFixed(1)}%` : "—";
  element("pc-design-note").textContent = currentText(result.designPointInRange
    ? (Math.abs(result.designPointBlochHalfTrace) > 1 ? "pcDesignInGap" : "pcDesignInBand")
    : "pcDesignOutsideRange");
  drawLine(element("pc-transmission-canvas"), result.wavelengthNm, result.transmittance, {
    xMin: 350, xMax: 950, yMin: 0, yMax: 1,
    xLabel: currentText("pcWavelengthAxis"), yLabel: currentText("pcTransmissionAxis"), xDecimals: 0
  });
  drawLine(element("pc-bloch-canvas"), result.wavelengthNm, result.blochHalfTrace, {
    xMin: 350, xMax: 950, yMin: -2, yMax: 2,
    xLabel: currentText("pcWavelengthAxis"), yLabel: "Tr(M) / 2", xDecimals: 0
  });
}

function drawSqueezedEllipse(canvas, result) {
  const { context: ctx, width, height } = canvasContext(canvas);
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.max(12, Math.min(width, height) * 0.31);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = themeColor("--panel");
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = themeColor("--grid");
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(centerX, 14); ctx.lineTo(centerX, height - 14);
  ctx.moveTo(14, centerY); ctx.lineTo(width - 14, centerY); ctx.stroke();
  ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI); ctx.stroke();
  ctx.setLineDash([]);
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(-result.angleDeg * Math.PI / 180);
  const minRadius = radius * Math.sqrt(result.normalizedMinVariance);
  const maxRadius = radius * Math.sqrt(result.normalizedMaxVariance);
  const gradient = ctx.createLinearGradient(-maxRadius, 0, maxRadius, 0);
  gradient.addColorStop(0, themeColor("--accent"));
  gradient.addColorStop(1, themeColor("--violet"));
  ctx.fillStyle = "rgba(94,234,212,0.12)";
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(0, 0, minRadius, maxRadius, 0, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = themeColor("--muted");
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillText("X", width - 18, centerY - 7);
  ctx.fillText("P", centerX + 8, 15);
}

function drawDensityMatrix(canvas, matrix) {
  const { context: ctx, width, height } = canvasContext(canvas);
  const size = Math.min(width - 28, height - 28);
  const cell = size / 4;
  const left = (width - size) / 2;
  const top = (height - size) / 2;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = themeColor("--panel"); ctx.fillRect(0, 0, width, height);
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const value = matrix[row][column];
      const strength = Math.min(1, Math.abs(value) * 2);
      ctx.fillStyle = `rgba(94,234,212,${0.08 + 0.78 * strength})`;
      ctx.fillRect(left + column * cell + 2, top + row * cell + 2, cell - 4, cell - 4);
      ctx.strokeStyle = themeColor("--line"); ctx.strokeRect(left + column * cell + 2, top + row * cell + 2, cell - 4, cell - 4);
      ctx.fillStyle = strength > 0.48 ? "#07111e" : themeColor("--text");
      ctx.font = "12px system-ui, sans-serif";
      ctx.fillText(value.toFixed(2), left + (column + 0.5) * cell, top + (row + 0.5) * cell);
    }
  }
  ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
}

function drawSqueezedState() {
  const squeezeDb = Number(advancedQuantumControls.squeeze.value);
  const thermalPhotons = Number(advancedQuantumControls.thermal.value);
  const angleDeg = Number(advancedQuantumControls.angle.value);
  const result = calculateSqueezedState({ squeezeDb, thermalPhotons, angleDeg });
  element("sq-squeeze-value").textContent = `${squeezeDb.toFixed(1)} dB`;
  element("sq-thermal-value").textContent = thermalPhotons.toFixed(2);
  element("sq-angle-value").textContent = `${angleDeg}°`;
  element("sq-min-value").textContent = result.normalizedMinVariance.toFixed(3);
  element("sq-max-value").textContent = result.normalizedMaxVariance.toFixed(3);
  element("sq-uncertainty-value").textContent = result.uncertaintyProduct.toFixed(3);
  element("sq-achieved-value").textContent = `${result.achievedSqueezingDb.toFixed(2)} dB`;
  drawSqueezedEllipse(element("squeezing-ellipse-canvas"), result);
  drawLine(element("squeezing-quadrature-canvas"), result.quadratureAngleDeg, result.quadratureVariance, {
    xMin: 0, xMax: 180, yMin: 0, yMax: Math.max(1, result.normalizedMaxVariance * 0.5),
    xLabel: currentText("sqAngleAxis"), yLabel: currentText("sqVarianceAxis"), xDecimals: 0
  });
}

function drawBellDensity() {
  const bellFraction = Number(advancedQuantumControls.bellFraction.value);
  const result = calculateBellMixture({ bellFraction });
  element("dm-bell-fraction-value").textContent = bellFraction.toFixed(2);
  element("dm-purity-value").textContent = result.purity.toFixed(3);
  element("dm-concurrence-value").textContent = result.concurrence.toFixed(3);
  element("dm-negativity-value").textContent = result.negativity.toFixed(3);
  element("dm-entanglement-status").textContent = currentText(result.entangled ? "dmEntangled" : "dmSeparable");
  drawDensityMatrix(element("density-matrix-canvas"), result.densityMatrix);
}

function drawAdvancedQuantumLabs() {
  drawNonlinearOptics();
  drawPhotonicCrystal();
  drawSqueezedState();
  drawBellDensity();
}

function drawAdvancedOptics() {
  drawDigitalHolography();
  drawSpectrometer();
  drawGaussianBeam();
}

function drawInterferometry() {
  drawMichelson();
  drawFabryPerot();
  drawPolarization();
}

function drawAll() {
  readControls();
  updateValues();
  const result = simulate(state);
  const plotRangeM = state.mode === "fresnel"
    ? Math.max(0.00035, (state.slitCount * state.slitPeriodUm + state.slitWidthUm) * 0.65e-6)
    : Math.min(0.16, Math.max(0.012, 5.5 * state.wavelengthNm * 1e-9 * state.distanceM / (state.slitWidthUm * 1e-6)));
  const xMin = -plotRangeM;
  const xMax = plotRangeM;
  const xMm = new Float64Array(result.graph.x.length);
  for (let index = 0; index < xMm.length; index += 1) xMm[index] = result.graph.x[index] * 1000;
  drawScreen(element("screen-canvas"), result.graph.x, result.graph.intensity, xMin, xMax);
  drawLine(element("plot-canvas"), xMm, result.graph.intensity, {
    xMin: xMin * 1000,
    xMax: xMax * 1000,
    xLabel: currentText("axisPosition"),
    yLabel: currentText("axisIntensity"),
    xDecimals: 1
  });
  const spectrumX = new Float64Array(result.spectrum.frequency.length);
  for (let index = 0; index < spectrumX.length; index += 1) spectrumX[index] = result.spectrum.frequency[index] / 1000;
  const spectrumLimit = Math.min(100, Math.max(12, 3 / (state.slitWidthUm / 1000)));
  drawLine(element("fourier-canvas"), spectrumX, result.spectrum.intensity, {
    xMin: -spectrumLimit,
    xMax: spectrumLimit,
    xLabel: currentText("axisFrequency"),
    yLabel: currentText("axisIntensity"),
    xDecimals: 1
  });
  drawAperture(element("aperture-canvas"), result.aperture);
}

function setPreset(name) {
  const presets = {
    single: { slitWidthUm: 45, slitPeriodUm: 100, slitCount: 1, mode: "fraunhofer" },
    double: { slitWidthUm: 25, slitPeriodUm: 100, slitCount: 2, mode: "fraunhofer" },
    grating: { slitWidthUm: 12, slitPeriodUm: 55, slitCount: 8, mode: "fraunhofer" }
  };
  const preset = presets[name];
  if (!preset) return;
  Object.assign(state, preset);
  controls.slitWidth.value = state.slitWidthUm;
  controls.slitPeriod.value = state.slitPeriodUm;
  controls.slitCount.value = state.slitCount;
  controls.mode.value = state.mode;
  drawAll();
}

function setLesson(name) {
  const lessons = {
    narrow: { wavelengthNm: 532, slitWidthUm: 12, slitPeriodUm: 100, slitCount: 1, distanceM: 1, mode: "fraunhofer" },
    young: { wavelengthNm: 532, slitWidthUm: 22, slitPeriodUm: 150, slitCount: 2, distanceM: 1.5, mode: "fraunhofer" },
    grating: { wavelengthNm: 532, slitWidthUm: 8, slitPeriodUm: 60, slitCount: 10, distanceM: 1.5, mode: "fraunhofer" },
    fresnel: { wavelengthNm: 532, slitWidthUm: 80, slitPeriodUm: 120, slitCount: 2, distanceM: 0.001, mode: "fresnel" }
  };
  const lesson = lessons[name];
  if (!lesson) return;
  Object.assign(state, lesson);
  controls.wavelength.value = state.wavelengthNm;
  controls.slitWidth.value = state.slitWidthUm;
  controls.slitPeriod.value = state.slitPeriodUm;
  controls.slitCount.value = state.slitCount;
  controls.distance.value = state.distanceM;
  controls.mode.value = state.mode;
  drawAll();
  drawAdvancedOptics();
  drawQuantumOptics();
  document.getElementById("top").scrollIntoView({ behavior: "smooth", block: "start" });
}

function reset() {
  Object.assign(state, DEFAULT_CONFIG);
  controls.wavelength.value = state.wavelengthNm;
  controls.slitWidth.value = state.slitWidthUm;
  controls.slitPeriod.value = state.slitPeriodUm;
  controls.slitCount.value = state.slitCount;
  controls.distance.value = state.distanceM;
  controls.mode.value = state.mode;
  drawAll();
  drawRayleigh();
  drawInterferometry();
  drawAdvancedOptics();
  drawQuantumOptics();
  drawAdvancedQuantumLabs();
}

function setLanguage(language) {
  state.lang = Object.hasOwn(TRANSLATIONS, language) ? language : "es";
  applyTranslations();
  drawAll();
  drawFourier2D();
  drawRayleigh();
  drawInterferometry();
  drawAdvancedOptics();
  drawQuantumOptics();
  drawAdvancedQuantumLabs();
}

function setTheme(theme) {
  state.theme = theme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = state.theme;
  applyTranslations();
  drawAll();
  drawFourier2D();
  drawRayleigh();
  drawInterferometry();
  drawAdvancedOptics();
  drawQuantumOptics();
  drawAdvancedQuantumLabs();
}

[controls.wavelength, controls.slitWidth, controls.slitPeriod, controls.slitCount, controls.distance, controls.mode]
  .forEach((control) => control.addEventListener("input", drawAll));
controls.language.addEventListener("change", (event) => setLanguage(event.target.value));
controls.wavelength.addEventListener("input", () => { drawRayleigh(); drawMichelson(); drawFabryPerot(); drawAdvancedOptics(); drawQuantumOptics(); drawAdvancedQuantumLabs(); });
[fourierControls.shape, fourierControls.filter, fourierControls.cutoff].forEach((control) => {
  control.addEventListener("input", drawFourier2D);
  control.addEventListener("change", drawFourier2D);
});
[rayleighControls.diameter, rayleighControls.separation].forEach((control) => {
  control.addEventListener("input", drawRayleigh);
});
controls.theme.addEventListener("click", () => setTheme(state.theme === "dark" ? "light" : "dark"));
controls.reset.addEventListener("click", reset);
[michelsonControls.displacement, michelsonControls.refractiveIndex].forEach((control) => {
  control.addEventListener("input", drawMichelson);
});
[fabryControls.length, fabryControls.reflectivity].forEach((control) => {
  control.addEventListener("input", drawFabryPerot);
});
[polarizationControls.inputAngle, polarizationControls.axisAngle, polarizationControls.analyzerAngle]
  .forEach((control) => control.addEventListener("input", drawPolarization));
polarizationControls.waveplate.addEventListener("change", drawPolarization);
[holographyControls.shape, holographyControls.carrier, holographyControls.phase].forEach((control) => {
  control.addEventListener("input", drawDigitalHolography);
  control.addEventListener("change", drawDigitalHolography);
});
[spectrometerControls.density, spectrometerControls.grooves, spectrometerControls.separation, spectrometerControls.order]
  .forEach((control) => {
    control.addEventListener("input", drawSpectrometer);
    control.addEventListener("change", drawSpectrometer);
  });
[gaussianControls.waist, gaussianControls.distance, gaussianControls.m2].forEach((control) => {
  control.addEventListener("input", drawGaussianBeam);
});

[quantumControls.bandwidth, quantumControls.opd, quantumControls.balance].forEach((control) => control.addEventListener("input", drawQuantumCoherence));
[quantumControls.photonPhase, quantumControls.distinguishability].forEach((control) => control.addEventListener("input", drawSinglePhoton));
quantumControls.photonState.addEventListener("change", drawPhotonStatistics);
quantumControls.photonMean.addEventListener("input", drawPhotonStatistics);

[nonlinearControls.length, nonlinearControls.mismatch, nonlinearControls.intensity, nonlinearControls.n2]
  .forEach((control) => control.addEventListener("input", drawNonlinearOptics));
[photonicControls.nA, photonicControls.nB, photonicControls.thicknessA, photonicControls.thicknessB, photonicControls.periods]
  .forEach((control) => control.addEventListener("input", drawPhotonicCrystal));
[advancedQuantumControls.squeeze, advancedQuantumControls.thermal, advancedQuantumControls.angle]
  .forEach((control) => control.addEventListener("input", drawSqueezedState));
advancedQuantumControls.bellFraction.addEventListener("input", drawBellDensity);

document.querySelectorAll("[data-preset]").forEach((button) => {
  button.addEventListener("click", () => setPreset(button.dataset.preset));
});
document.querySelectorAll("[data-lesson]").forEach((button) => {
  button.addEventListener("click", () => setLesson(button.dataset.lesson));
});
window.addEventListener("resize", () => window.requestAnimationFrame(() => { drawAll(); drawFourier2D(); drawRayleigh(); drawInterferometry(); drawAdvancedOptics(); drawQuantumOptics(); drawAdvancedQuantumLabs(); }));

applyTranslations();
drawAll();
drawFourier2D();
drawRayleigh();
drawInterferometry();
drawAdvancedOptics();
drawQuantumOptics();
drawAdvancedQuantumLabs();
