/* SPDX-License-Identifier: AGPL-3.0-or-later
 * Copyright (C) 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
 */

import { DEFAULT_CONFIG, calculateTeachingMetrics, simulate } from "./optics.js";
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
}

function setLanguage(language) {
  state.lang = Object.hasOwn(TRANSLATIONS, language) ? language : "es";
  applyTranslations();
  drawAll();
}

function setTheme(theme) {
  state.theme = theme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = state.theme;
  applyTranslations();
  drawAll();
}

[controls.wavelength, controls.slitWidth, controls.slitPeriod, controls.slitCount, controls.distance, controls.mode]
  .forEach((control) => control.addEventListener("input", drawAll));
controls.language.addEventListener("change", (event) => setLanguage(event.target.value));
controls.theme.addEventListener("click", () => setTheme(state.theme === "dark" ? "light" : "dark"));
controls.reset.addEventListener("click", reset);
document.querySelectorAll("[data-preset]").forEach((button) => {
  button.addEventListener("click", () => setPreset(button.dataset.preset));
});
document.querySelectorAll("[data-lesson]").forEach((button) => {
  button.addEventListener("click", () => setLesson(button.dataset.lesson));
});
window.addEventListener("resize", () => window.requestAnimationFrame(drawAll));

applyTranslations();
drawAll();
