/* SPDX-License-Identifier: AGPL-3.0-or-later
 * Copyright (C) 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
 */

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fft, createSlitAperture, fraunhoferIntensity, calculateTeachingMetrics, simulate, DEFAULT_CONFIG } from "../assets/js/optics.js";
import { TRANSLATIONS, translate } from "../assets/js/i18n.js";

const ROOT = new URL("../", import.meta.url);

test("FFT forward and inverse transforms recover the original complex signal", () => {
  const real = Float64Array.from([1, 2, 3, 4, 0, -1, 2, 0.5]);
  const imag = Float64Array.from([0.5, 0, -1, 0, 2, 1, 0, -0.5]);
  const spectrum = fft(real, imag);
  const recovered = fft(spectrum.real, spectrum.imag, true);
  for (let index = 0; index < real.length; index += 1) {
    assert.ok(Math.abs(recovered.real[index] - real[index]) < 1e-10);
    assert.ok(Math.abs(recovered.imag[index] - imag[index]) < 1e-10);
  }
});

test("FFT rejects non power-of-two and mismatched input arrays", () => {
  assert.throws(() => fft(new Float64Array(6)), /power of two/i);
  assert.throws(() => fft(new Float64Array(8), new Float64Array(4)), /same length/i);
});

test("Fraunhofer intensity is normalized to one on axis", () => {
  const value = fraunhoferIntensity(0, 532e-9, 30e-6, 100e-6, 4);
  assert.ok(Math.abs(value - 1) < 1e-12);
});

test("principal grating orders use the finite-array limit safely", () => {
  const value = fraunhoferIntensity(Math.asin(532e-9 / 100e-6), 532e-9, 10e-6, 100e-6, 5);
  const expectedEnvelope = (Math.sin(Math.PI * 10e-6 / 100e-6) / (Math.PI * 10e-6 / 100e-6)) ** 2;
  assert.ok(Math.abs(value - expectedEnvelope) < 1e-10);
});

test("single-slit first diffraction zero is reproduced by the analytic model", () => {
  const wavelength = 500e-9;
  const slitWidth = 25e-6;
  const theta = Math.asin(wavelength / slitWidth);
  const value = fraunhoferIntensity(theta, wavelength, slitWidth, 100e-6, 1);
  assert.ok(value < 1e-25);
});


test("teaching metrics reproduce fringe spacing, first minimum and Fresnel number", () => {
  const metrics = calculateTeachingMetrics({
    wavelengthNm: 500,
    slitWidthUm: 25,
    slitPeriodUm: 100,
    slitCount: 2,
    distanceM: 2
  });
  assert.ok(Math.abs(metrics.fringeSpacingMm - 10) < 1e-12);
  assert.ok(Math.abs(metrics.firstMinimumMrad - 20) < 1e-12);
  assert.ok(Math.abs(metrics.fresnelNumber - 0.00015625) < 1e-12);
  assert.equal(metrics.regime, "fraunhofer");
});

test("fringe spacing is unavailable for a single slit and Fresnel regimes are classified", () => {
  const single = calculateTeachingMetrics({ ...DEFAULT_CONFIG, slitCount: 1 });
  assert.equal(single.fringeSpacingMm, null);
  const near = calculateTeachingMetrics({ ...DEFAULT_CONFIG, distanceM: 0.00025 });
  assert.equal(near.regime, "fresnel");
  const transition = calculateTeachingMetrics({ ...DEFAULT_CONFIG, distanceM: 0.001 });
  assert.equal(transition.regime, "transition");
});

test("teaching metrics reject non-physical dimensions", () => {
  assert.throws(() => calculateTeachingMetrics({ ...DEFAULT_CONFIG, wavelengthNm: 0 }), /must be positive/i);
  assert.throws(() => calculateTeachingMetrics({ ...DEFAULT_CONFIG, slitCount: 0 }), /positive integer/i);
});

test("aperture mask contains transmitted samples and has the configured dimensions", () => {
  const aperture = createSlitAperture({ samples: 1024, sampleSpacingUm: 1, slitWidthUm: 12, slitPeriodUm: 80, slitCount: 3 });
  assert.equal(aperture.real.length, 1024);
  assert.equal(aperture.imag.length, 1024);
  assert.ok(aperture.openSamples >= 30);
  assert.ok(aperture.openSamples <= 42);
});

test("Fraunhofer and Fresnel simulation modes return finite normalized patterns", () => {
  const base = { ...DEFAULT_CONFIG, samples: 1024 };
  for (const mode of ["fraunhofer", "fresnel"]) {
    const result = simulate({ ...base, mode });
    assert.equal(result.graph.x.length, 1024);
    assert.equal(result.graph.intensity.length, 1024);
    assert.ok(result.graph.intensity.every((value) => Number.isFinite(value) && value >= 0 && value <= 1.000001));
    assert.ok(result.graph.intensity.some((value) => value > 0.99));
    assert.ok(result.spectrum.frequency.every(Number.isFinite));
  }
});

test("translation dictionaries provide the core interface in Spanish, French and English", () => {
  for (const language of ["es", "fr", "en"]) {
    assert.ok(TRANSLATIONS[language].benchTitle.length > 0);
    assert.ok(TRANSLATIONS[language].slitCount.length > 0);
    assert.ok(TRANSLATIONS[language].limitationsText.length > 0);
    assert.ok(TRANSLATIONS[language].experimentsTitle.length > 0);
    assert.ok(TRANSLATIONS[language].regimeTransition.length > 0);
    assert.ok(TRANSLATIONS[language].footerBy.includes("Pedro Sordo Martínez"));
  }
  assert.equal(translate("unknown", "benchTitle"), TRANSLATIONS.es.benchTitle);
});

test("source files include SPDX and project attribution", async () => {
  const paths = [
    "index.html",
    "assets/css/styles.css",
    "assets/js/app.js",
    "assets/js/i18n.js",
    "assets/js/optics.js",
    "tests/core.test.js",
    ".github/workflows/pages.yml",
    ".github/workflows/tests.yml"
  ];
  for (const path of paths) {
    const content = await readFile(new URL(path, ROOT), "utf8");
    assert.match(content, /SPDX-License-Identifier: AGPL-3\.0-or-later/);
    assert.match(content, /Pedro Sordo Martínez/);
  }
});

test("every interface translation key is present in all three languages", async () => {
  const html = await readFile(new URL("index.html", ROOT), "utf8");
  const keys = new Set([
    ...Array.from(html.matchAll(/data-i18n="([^"]+)"/g), (match) => match[1]),
    ...Array.from(html.matchAll(/data-i18n-aria="([^"]+)"/g), (match) => match[1])
  ]);
  for (const language of ["es", "fr", "en"]) {
    for (const key of keys) assert.ok(Object.hasOwn(TRANSLATIONS[language], key), `${language} is missing ${key}`);
  }
});


test("guided science modules and live metrics are present in the interface", async () => {
  const html = await readFile(new URL("index.html", ROOT), "utf8");
  assert.match(html, /id="experiments"/);
  assert.match(html, /id="metric-fringe"/);
  assert.match(html, /id="metric-angle"/);
  assert.match(html, /id="metric-fresnel"/);
  assert.match(html, /id="distance" type="range" min="0\.001"/);
  for (const lesson of ["narrow", "young", "grating", "fresnel"]) {
    assert.match(html, new RegExp(`data-lesson="${lesson}"`));
  }
  const app = await readFile(new URL("assets/js/app.js", ROOT), "utf8");
  assert.match(app, /calculateTeachingMetrics/);
  assert.match(app, /data-lesson/);
});


test("readability pass increases compact labels and scientific plot text", async () => {
  const styles = await readFile(new URL("assets/css/styles.css", ROOT), "utf8");
  const app = await readFile(new URL("assets/js/app.js", ROOT), "utf8");
  assert.match(styles, /\.control-label label, \.control-label-text \{ font-size: 13px;/);
  assert.match(styles, /\.concept-card p \{ font-size: 13px;/);
  assert.match(styles, /--violet:/);
  assert.match(styles, /--amber:/);
  assert.match(app, /ctx\.font = "12px system-ui, sans-serif"/);
});

test("package metadata and Pages workflow use the zero-dependency deployment contract", async () => {
  const packageData = JSON.parse(await readFile(new URL("package.json", ROOT), "utf8"));
  assert.equal(packageData.license, "AGPL-3.0-or-later");
  assert.equal(packageData.author.email, "amurlaniakea@gmail.com");
  assert.equal(Object.hasOwn(packageData, "dependencies"), false);
  const workflow = await readFile(new URL(".github/workflows/pages.yml", ROOT), "utf8");
  for (const required of ["actions/checkout@v4", "actions/configure-pages@v5", "actions/upload-pages-artifact@v3", 'path: "."', "actions/deploy-pages@v4", "id: deployment", "contents: read", "pages: write", "id-token: write", "group: pages"]) {
    assert.ok(workflow.includes(required), `Pages workflow is missing ${required}`);
  }
});

test("README documents the three languages, license, author and no software DOI", async () => {
  const readme = await readFile(new URL("README.md", ROOT), "utf8");
  for (const term of ["## Español", "## Français", "## English", "Pedro Sordo Martínez", "AGPL-3.0-or-later", "Software DOI:** not assigned"]) {
    assert.ok(readme.includes(term), `README is missing: ${term}`);
  }
});
