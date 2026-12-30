/* SPDX-License-Identifier: AGPL-3.0-or-later
 * Copyright (C) 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
 */

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fft, fft2D, createSlitAperture, create2DAperture, fraunhoferIntensity, calculateTeachingMetrics, simulate, simulateFourier2D, besselJ1, airyIntensityNormalized, calculateRayleigh, calculateMichelson, simulateMichelsonProfile, calculateFabryPerot, simulateFabryPerotSpectrum, calculatePolarization, simulateDigitalHologram, calculateGratingSpectrometer, calculateGaussianBeam, calculateOpticalCoherence, calculateSinglePhotonInterference, calculatePhotonStatistics, calculateNonlinearOptics, calculatePhotonicCrystal, calculateSqueezedState, calculateBellMixture, DEFAULT_CONFIG } from "../assets/js/optics.js";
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

test("2D FFT forward and inverse transforms recover rectangular complex fields", () => {
  const width = 8;
  const height = 16;
  const real = Float64Array.from({ length: width * height }, (_, index) => Math.sin(index * 0.17));
  const imag = Float64Array.from({ length: width * height }, (_, index) => Math.cos(index * 0.11) * 0.2);
  const spectrum = fft2D(real, imag, width, height);
  const recovered = fft2D(spectrum.real, spectrum.imag, width, height, true);
  for (let index = 0; index < real.length; index += 1) {
    assert.ok(Math.abs(recovered.real[index] - real[index]) < 1e-10);
    assert.ok(Math.abs(recovered.imag[index] - imag[index]) < 1e-10);
  }
});

test("2D FFT rejects invalid dimensions and array lengths", () => {
  assert.throws(() => fft2D(new Float64Array(64), new Float64Array(64), 6, 8), /powers of two/i);
  assert.throws(() => fft2D(new Float64Array(32), new Float64Array(32), 8, 8), /width \* height/i);
});

test("2D aperture generator creates all supported centered geometries", () => {
  const shapes = ["circle", "square", "rectangle", "hexagon"];
  const apertures = shapes.map((shape) => create2DAperture({ samples: 64, shape }));
  for (const aperture of apertures) {
    assert.equal(aperture.real.length, 4096);
    assert.equal(aperture.imag.length, 4096);
    assert.ok(aperture.openPixels > 100 && aperture.openPixels < 4096);
    assert.equal(aperture.real[32 * 64 + 32], 1);
  }
  assert.ok(apertures[0].openPixels < apertures[1].openPixels);
  assert.throws(() => create2DAperture({ samples: 48, shape: "circle" }), /power of two/i);
  assert.throws(() => create2DAperture({ samples: 64, shape: "triangle" }), /unsupported/i);
});

test("2D Fraunhofer simulation normalizes the spectrum and reconstructs an unfiltered aperture", () => {
  const result = simulateFourier2D({ samples: 64, shape: "square", filter: "none" });
  assert.equal(result.spectrumIntensity.length, 4096);
  assert.equal(result.reconstructedIntensity.length, 4096);
  assert.ok(Math.abs(Math.max(...result.spectrumIntensity) - 1) < 1e-12);
  assert.ok(Math.abs(result.reconstructedIntensity[32 * 64 + 32] - 1) < 1e-10);
  assert.ok(result.reconstructedIntensity[0] < 1e-12);
});

test("2D spatial filters modify the complex Fourier spectrum before reconstruction", () => {
  const base = { samples: 64, shape: "rectangle", cutoff: 0.28 };
  const original = simulateFourier2D({ ...base, filter: "none" });
  for (const filter of ["lowpass", "highpass", "bandpass"]) {
    const result = simulateFourier2D({ ...base, filter });
    assert.ok(result.filterMask.some((value) => value === 0));
    assert.ok(result.filterMask.some((value) => value === 1));
    assert.ok(result.reconstructedIntensity.every((value) => Number.isFinite(value) && value >= 0 && value <= 1.000001));
    assert.ok(result.reconstructedIntensity.some((value, index) => Math.abs(value - original.reconstructedIntensity[index]) > 1e-5));
  }
  assert.throws(() => simulateFourier2D({ samples: 64, filter: "not-a-filter" }), /unsupported/i);
});

test("Airy function has unit central intensity and its first zero at the tabulated Bessel root", () => {
  const firstJ1Zero = 3.8317059702075125;
  assert.ok(Math.abs(besselJ1(firstJ1Zero)) < 1e-12);
  assert.equal(airyIntensityNormalized(0), 1);
  assert.ok(airyIntensityNormalized(1) < 1e-25);
  assert.ok(airyIntensityNormalized(0.5) > 0);
  assert.ok(Math.abs(besselJ1(30) - (-0.11875106261648305)) < 1e-10);
  assert.ok(Number.isFinite(airyIntensityNormalized(8)));
  assert.throws(() => airyIntensityNormalized(-1), /non-negative/i);
});

test("Rayleigh limit uses wavelength and circular aperture diameter consistently", () => {
  const exact = calculateRayleigh(532, 25, 5.354964393864617);
  assert.ok(Math.abs(exact.angularResolutionArcsec - 5.354964393864617) < 1e-10);
  assert.equal(exact.resolved, true);
  assert.equal(calculateRayleigh(532, 25, 2).resolved, false);
  assert.ok(calculateRayleigh(532, 50, 5).angularResolutionArcsec < exact.angularResolutionArcsec);
  assert.throws(() => calculateRayleigh(0, 25, 5), /positive and finite/i);
});


test("Michelson model doubles mirror travel and reproduces bright and dark outputs", () => {
  const dark = calculateMichelson(500, 0.125);
  assert.ok(Math.abs(dark.opticalPathDifferenceNm - 250) < 1e-12);
  assert.ok(Math.abs(dark.fringeCount - 0.5) < 1e-12);
  assert.ok(dark.intensityNormalized < 1e-12);
  const bright = calculateMichelson(500, 0.25);
  assert.ok(Math.abs(bright.opticalPathDifferenceNm - 500) < 1e-12);
  assert.ok(Math.abs(bright.fringeCount - 1) < 1e-12);
  assert.ok(Math.abs(bright.intensityNormalized - 1) < 1e-12);
  assert.ok(Math.abs(calculateMichelson(500, 0.25, 1.5).fringeCount - 1.5) < 1e-12);
});

test("Michelson profile is finite, periodic and validates sample dimensions", () => {
  const profile = simulateMichelsonProfile(532, 0.4, 1.2, 501);
  assert.equal(profile.displacementUm.length, 501);
  assert.equal(profile.intensity.length, 501);
  assert.ok(profile.intensity.every((value) => Number.isFinite(value) && value >= 0 && value <= 1));
  assert.ok(profile.displacementUm[0] < 0.4 && profile.displacementUm.at(-1) > 0.4);
  assert.throws(() => simulateMichelsonProfile(532, 0.4, 1, 1), /between 2 and/i);
  assert.throws(() => calculateMichelson(0, 0.1), /positive/i);
  assert.throws(() => calculateMichelson(532, -0.1), /non-negative/i);
});

test("Fabry-Perot Airy model gives unit transmission at resonance and the Airy minimum off resonance", () => {
  const resonance = calculateFabryPerot(500, 100, 0.5);
  assert.ok(Math.abs(resonance.transmission - 1) < 1e-12);
  assert.ok(Math.abs(resonance.finesse - Math.PI * Math.sqrt(0.5) / 0.5) < 1e-12);
  assert.ok(Math.abs(resonance.freeSpectralRangeNm - 1.25) < 1e-12);
  assert.ok(Math.abs(resonance.freeSpectralRangeHz - 299_792_458 / 0.0002) < 1e-3);
  const antiResonance = calculateFabryPerot(500, 100.125, 0.5);
  assert.ok(Math.abs(antiResonance.transmission - 1 / 9) < 1e-12);
  assert.throws(() => calculateFabryPerot(500, 100, 1), /reflectivity/i);
  assert.throws(() => calculateFabryPerot(500, 0, 0.5), /positive/i);
});

test("Fabry-Perot spectrum resolves finite resonances and has sorted wavelength samples", () => {
  const spectrum = simulateFabryPerotSpectrum(500, 100, 0.8, 1, 2401);
  assert.equal(spectrum.wavelengthNm.length, 2401);
  assert.equal(spectrum.transmission.length, 2401);
  assert.ok(spectrum.wavelengthNm[0] < 500 && spectrum.wavelengthNm.at(-1) > 500);
  assert.ok(spectrum.wavelengthNm.every((value, index, array) => index === 0 || value > array[index - 1]));
  assert.ok(spectrum.transmission.every((value) => Number.isFinite(value) && value >= 0 && value <= 1));
  assert.ok(Math.max(...spectrum.transmission) > 0.999);
  assert.ok(Math.min(...spectrum.transmission) < 0.1);
  assert.throws(() => simulateFabryPerotSpectrum(500, 100, 0.5, 1, 10), /between 101/i);
});

test("Jones polarization reduces to Malus law without a retarder", () => {
  const result = calculatePolarization({ inputAngleDeg: 10, waveplate: "none", analyzerAngleDeg: 40 });
  assert.ok(Math.abs(result.transmission - 0.75) < 1e-12);
  assert.equal(result.polarizationState, "linear");
  assert.ok(Math.abs(result.stokes.s1 - Math.cos(20 * Math.PI / 180)) < 1e-12);
});

test("Jones quarter- and half-wave plates transform polarization as expected", () => {
  const quarter = calculatePolarization({ inputAngleDeg: 45, waveplate: "quarter", waveplateAngleDeg: 0, analyzerAngleDeg: 0 });
  assert.equal(quarter.polarizationState, "circular");
  assert.ok(Math.abs(Math.abs(quarter.stokes.s3) - 1) < 1e-12);
  assert.ok(Math.abs(quarter.transmission - 0.5) < 1e-12);
  const half = calculatePolarization({ inputAngleDeg: 30, waveplate: "half", waveplateAngleDeg: 0, analyzerAngleDeg: 0 });
  assert.equal(half.polarizationState, "linear");
  assert.ok(Math.abs(half.transmission - 0.75) < 1e-12);
  assert.throws(() => calculatePolarization({ waveplate: "third" }), /waveplate/i);
  assert.throws(() => calculatePolarization({ inputAngleDeg: Number.NaN }), /finite/i);
});

test("interferometry and polarization controls, diagrams and translated labels are present", async () => {
  const html = await readFile(new URL("index.html", ROOT), "utf8");
  for (const id of ["interferometry", "michelson-displacement", "michelson-index", "michelson-canvas", "fp-length", "fp-reflectivity", "fabry-perot-canvas", "pol-input-angle", "pol-waveplate", "pol-axis-angle", "pol-analyzer-angle", "polarization-canvas"]) {
    assert.ok(html.includes(`id="${id}"`), `HTML is missing ${id}`);
  }
  for (const key of ["navInterferometry", "michelsonTitle", "fpSpectrumTitle", "polarizationTitle", "canvasPolarization"]) {
    for (const language of ["es", "fr", "en"]) assert.ok(TRANSLATIONS[language][key], `${language} is missing ${key}`);
  }
  const app = await readFile(new URL("assets/js/app.js", ROOT), "utf8");
  assert.match(app, /calculateMichelson/);
  assert.match(app, /calculateFabryPerot/);
  assert.match(app, /calculatePolarization/);
  assert.match(app, /drawInterferometry/);
});

test("new 2D and Rayleigh modules expose working controls, accessible canvases and SVG favicon", async () => {
  const html = await readFile(new URL("index.html", ROOT), "utf8");
  for (const id of ["fourier-2d", "aperture-shape", "spatial-filter", "filter-cutoff", "aperture-2d-canvas", "spectrum-2d-canvas", "reconstruction-2d-canvas", "rayleigh", "aperture-diameter", "source-separation", "airy-canvas", "rayleigh-profile-canvas"]) {
    assert.ok(html.includes(`id="${id}"`), `HTML is missing ${id}`);
  }
  assert.match(html, /data-i18n-aria="canvasAiry"/);
  assert.match(html, /data-i18n-aria="fourfDiagramAria"/);
  assert.match(html, /assets\/favicon\.svg/);
  assert.match(html, /favicon\.ico/);
  const icon = await readFile(new URL("favicon.ico", ROOT));
  assert.deepEqual([...icon.subarray(0, 4)], [0, 0, 1, 0]);
  const app = await readFile(new URL("assets/js/app.js", ROOT), "utf8");
  assert.match(app, /simulateFourier2D/);
  assert.match(app, /calculateRayleigh/);
  assert.match(app, /drawFourier2D/);
  assert.match(app, /separationRatio \/ 2 \+ 1.25/);
  assert.match(app, /shapeNote\.textContent/);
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
    "assets/favicon.svg",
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
  assert.equal(packageData.version, "0.7.0");
  assert.equal(packageData.author.email, "amurlaniakea@gmail.com");
  assert.equal(Object.hasOwn(packageData, "dependencies"), false);
  const workflow = await readFile(new URL(".github/workflows/pages.yml", ROOT), "utf8");
  for (const required of ["actions/checkout@v4", "actions/configure-pages@v5", "actions/upload-pages-artifact@v3", 'path: "."', "actions/deploy-pages@v4", "id: deployment", "contents: read", "pages: write", "id-token: write", "group: pages"]) {
    assert.ok(workflow.includes(required), `Pages workflow is missing ${required}`);
  }
});

test("README documents the three languages, license, author and Zenodo DOIs", async () => {
  const readme = await readFile(new URL("README.md", ROOT), "utf8");
  for (const term of ["## Español", "## Français", "## English", "Pedro Sordo Martínez", "AGPL-3.0-or-later", "10.5281/zenodo.25801866", "10.5281/zenodo.25800823", "10.5281/zenodo.25799520", "10.5281/zenodo.25799519", "DOI de Zenodo", "DOI Zenodo", "Zenodo DOIs", "Holografía digital", "Holographie numérique", "Digital holography", "Spectroscopie", "Gaussian beams", "Michelson", "Fabry–Pérot", "Jones", "Single-photon interference", "Photon statistics", "Cohérence optique", "Estadística de fotones"]) {
    assert.ok(readme.includes(term), `README is missing: ${term}`);
  }
  assert.doesNotMatch(readme, /Software DOI:\*\* not assigned|Aucun dépôt Zenodo ni DOI logiciel n’est déclaré|No Zenodo integration or software DOI is configured/i);
});


test("historical scientific references remain documented in the archived v0.7.0 source", async () => {
  const citation = await readFile(new URL("CITATION.cff", ROOT), "utf8");
  const references = await readFile(new URL("docs/scientific-references.md", ROOT), "utf8");
  assert.match(citation, /version: "0\.7\.0"/);
  assert.match(citation, /doi: "10\.5281\/zenodo\.25801866"/);
  assert.doesNotMatch(citation, /doi: "10\.5281\/zenodo\.25800823"/, "CITATION.cff must use the v0.7.0 DOI, not the historical v0.6.0 DOI");
  assert.doesNotMatch(references, /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/, "Scientific-reference equations must not contain invisible control characters");
  const referenceNumbers = [...references.matchAll(/^(\d+)\./gm)].map((match) => Number(match[1]));
  assert.deepEqual(referenceNumbers, Array.from({ length: 34 }, (_, index) => index + 1), "Scientific references must be numbered consecutively");
  for (const required of ["10.1088/0143-0807/27/6/001", "10.1088/0143-0807/27/5/010", "10.1119/1.18572", "10.1002/9783527699230.ch6", "10.1088/0957-0233/13/9/201", "10.1016/S0143-8166(01)00087-2", "10.3390/app122111042", "10.1364/AO.5.001550", "Michelson", "Fabry–Pérot", "Jones retarders", "digital holography", "Gaussian-beam propagation"]) {
    assert.ok(references.includes(required), `Scientific references are missing ${required}`);
  }
});


test("off-axis digital hologram reconstructs a complex phase step from one Fourier sideband", () => {
  const result = simulateDigitalHologram({ shape: "phase-step", samples: 128, carrierBins: 26, filterRadiusBins: 10, phaseStepRad: Math.PI / 2 });
  assert.equal(result.width, 128);
  assert.equal(result.hologramIntensity.length, 128 * 128);
  assert.equal(result.reconstructedAmplitude.length, 128 * 128);
  assert.ok(result.retainedBins > 0 && result.retainedBins < 128 * 128);
  assert.ok(result.hologramIntensity.every((value) => Number.isFinite(value) && value >= 0 && value <= 1));
  assert.ok(result.reconstructedAmplitude.every((value) => Number.isFinite(value) && value >= 0 && value <= 1.000001));
  const meanPhase = (xStart, xEnd) => {
    let total = 0;
    let count = 0;
    for (let y = 40; y < 88; y += 1) {
      for (let x = xStart; x < xEnd; x += 1) {
        const index = y * 128 + x;
        if (result.reconstructedAmplitude[index] > 0.7) {
          total += result.reconstructedPhase[index];
          count += 1;
        }
      }
    }
    return total / count;
  };
  const leftPhase = meanPhase(20, 48);
  const rightPhase = meanPhase(80, 108);
  assert.ok(Math.abs((rightPhase - leftPhase) - Math.PI / 2) < 0.08);
});

test("digital holography validates sampling, object shape and off-axis carrier separation", () => {
  for (const shape of ["cross", "rings", "bars", "phase-step"]) {
    const result = simulateDigitalHologram({ samples: 64, shape, carrierBins: 18, filterRadiusBins: 8 });
    assert.ok(result.objectAmplitude.some((value) => value > 0.9));
    assert.ok(result.reconstructedPhase.every(Number.isFinite));
  }
  assert.throws(() => simulateDigitalHologram({ samples: 48 }), /power of two/i);
  assert.throws(() => simulateDigitalHologram({ shape: "triangle" }), /unsupported/i);
  assert.throws(() => simulateDigitalHologram({ carrierBins: 20, filterRadiusBins: 10 }), /separated/i);
});

test("grating spectrometer follows the grating equation and resolving-power limit", () => {
  const result = calculateGratingSpectrometer({ wavelengthNm: 532, groovesPerMm: 600, illuminatedGrooves: 600, order: 1, lineSeparationNm: 0.9 });
  assert.ok(Math.abs(result.gratingSpacingNm - 1e6 / 600) < 1e-12);
  assert.ok(Math.abs(Math.sin(result.centralAngleDeg * Math.PI / 180) - 532 / result.gratingSpacingNm) < 1e-12);
  assert.equal(result.resolvingPower, 600);
  assert.ok(Math.abs(result.minimumSeparationNm - 532 / 600) < 1e-12);
  assert.equal(result.resolved, true);
  assert.ok(result.angularDispersionDegPerNm > 0);
  assert.equal(result.lineAnglesDeg.length, 2);
});

test("finite grating profile distinguishes resolved and unresolved close spectral lines", () => {
  const unresolved = calculateGratingSpectrometer({ lineSeparationNm: 0.2 });
  const resolved = calculateGratingSpectrometer({ lineSeparationNm: 1.5 });
  assert.equal(unresolved.resolved, false);
  assert.equal(resolved.resolved, true);
  assert.equal(resolved.wavelengthAxisNm.length, 1601);
  assert.ok(resolved.wavelengthAxisNm.every((value, index, array) => index === 0 || value > array[index - 1]));
  assert.ok(resolved.intensity.every((value) => Number.isFinite(value) && value >= 0 && value <= 1.000001));
  assert.throws(() => calculateGratingSpectrometer({ wavelengthNm: 700, groovesPerMm: 700, order: 3 }), /not propagating/i);
  assert.throws(() => calculateGratingSpectrometer({ illuminatedGrooves: 1 }), /at least two/i);
});

test("Gaussian beam reproduces the waist, Rayleigh range and divergence relations", () => {
  const wavelengthNm = 1000;
  const waistUm = 100;
  const rayleighMm = Math.PI * waistUm ** 2 / (wavelengthNm / 1000) / 1000;
  const atWaist = calculateGaussianBeam({ wavelengthNm, waistUm, zMm: 0, m2: 1 });
  assert.ok(Math.abs(atWaist.rayleighRangeMm - rayleighMm) < 1e-12);
  assert.equal(atWaist.beamRadiusUm, waistUm);
  assert.equal(atWaist.wavefrontRadiusMm, Infinity);
  assert.equal(atWaist.gouyPhaseDeg, 0);
  assert.ok(Math.abs(atWaist.divergenceMrad - (wavelengthNm / 1000) / (Math.PI * waistUm) * 1000) < 1e-12);
  assert.equal(atWaist.radialIntensity[0], 1);
  assert.ok(Math.abs(atWaist.radialIntensity.at(-1) - Math.exp(-18)) < 1e-12);
});

test("Gaussian beam has sqrt(2) radius and 45 degree Gouy phase at one Rayleigh range", () => {
  const wavelengthNm = 1000;
  const waistUm = 100;
  const rayleighMm = Math.PI * waistUm ** 2 / (wavelengthNm / 1000) / 1000;
  const result = calculateGaussianBeam({ wavelengthNm, waistUm, zMm: rayleighMm, m2: 1 });
  assert.ok(Math.abs(result.beamRadiusUm - Math.SQRT2 * waistUm) < 1e-10);
  assert.ok(Math.abs(result.gouyPhaseDeg - 45) < 1e-10);
  assert.ok(Math.abs(result.wavefrontRadiusMm - 2 * rayleighMm) < 1e-10);
  assert.ok(result.propagationZMm[0] <= -rayleighMm * 2.5);
  assert.ok(result.propagationZMm.at(-1) >= rayleighMm * 2.5);
});

test("Gaussian beam M-squared broadens divergence and extends the propagation plot to the selected z", () => {
  const ideal = calculateGaussianBeam({ wavelengthNm: 532, waistUm: 80, zMm: 0, m2: 1 });
  const degraded = calculateGaussianBeam({ wavelengthNm: 532, waistUm: 80, zMm: 500, m2: 2 });
  assert.ok(degraded.divergenceMrad > ideal.divergenceMrad);
  assert.ok(degraded.rayleighRangeMm < ideal.rayleighRangeMm);
  assert.ok(degraded.propagationZMm.at(-1) >= 500);
  assert.ok(degraded.propagationRadiusUm.every(Number.isFinite));
  assert.throws(() => calculateGaussianBeam({ wavelengthNm: 0 }), /must be positive/i);
  assert.throws(() => calculateGaussianBeam({ m2: 0.9 }), /M² must be at least one/i);
});

test("new holography, spectroscopy and Gaussian controls are translated in all interface languages", async () => {
  const html = await readFile(new URL("index.html", ROOT), "utf8");
  const app = await readFile(new URL("assets/js/app.js", ROOT), "utf8");
  for (const id of ["advanced-optics", "holo-object-canvas", "holo-recording-canvas", "holo-reconstruction-canvas", "spectrometer-canvas", "gaussian-beam-canvas", "gaussian-profile-canvas"]) {
    assert.ok(html.includes(id), `Missing advanced optics interface element: ${id}`);
  }
  for (const fn of ["simulateDigitalHologram", "calculateGratingSpectrometer", "calculateGaussianBeam"]) {
    assert.ok(app.includes(fn), `App does not use ${fn}`);
  }
  for (const key of ["holographyTitle", "spectrometerTitle", "gaussianTitle", "specResolution", "gaussianRayleigh", "canvasHoloRecording"]) {
    assert.ok(TRANSLATIONS.es[key] && TRANSLATIONS.fr[key] && TRANSLATIONS.en[key], `Missing translation: ${key}`);
  }
});

test("Zenodo badges and citation guidance distinguish the version DOI from the concept DOI", async () => {
  const readme = await readFile(new URL("README.md", ROOT), "utf8");
  const citation = await readFile(new URL("CITATION.cff", ROOT), "utf8");
  const packageData = JSON.parse(await readFile(new URL("package.json", ROOT), "utf8"));
  assert.match(readme, /Version DOI v0\.7\.0/);
  assert.match(readme, /v0\.7\.0.*10\.5281\/zenodo\.25801866/s);
  assert.match(readme, /Concept DOI — all versions/);
  assert.match(readme, /https:\/\/zenodo\.org\/badge\/DOI\/10\.5281\/zenodo\.25801866\.svg/);
  assert.match(readme, /https:\/\/zenodo\.org\/badge\/DOI\/10\.5281\/zenodo\.25799519\.svg/);
  assert.match(readme, /represents all versions and always resolves to the latest one/);
  assert.match(readme, /représente toutes les versions et renvoie toujours à la plus récente/);
  assert.match(readme, /representa todas las versiones y resuelve siempre a la última/);
  assert.match(citation, /version: "0\.7\.0"/);
  assert.match(citation, /doi: "10\.5281\/zenodo\.25801866"/);
  assert.doesNotMatch(citation, /doi: "10\.5281\/zenodo\.25800823"/, "CITATION.cff must not claim the prior v0.6 DOI");
  assert.equal(packageData.version, "0.7.0", "Package metadata must describe the current v0.7 source tree");
});

test("v0.7.0 Zenodo DOI metadata matches the version badge and preserves historical and concept DOIs", async () => {
  const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
  const citation = await readFile(new URL("../CITATION.cff", import.meta.url), "utf8");
  assert.match(citation, /version: "0\.7\.0"/);
  assert.match(citation, /doi: "10\.5281\/zenodo\.25801866"/);
  for (const doi of ["10.5281/zenodo.25801866", "10.5281/zenodo.25800823", "10.5281/zenodo.25799520", "10.5281/zenodo.25799519"]) {
    assert.ok(readme.includes(doi), `README is missing DOI ${doi}`);
  }
  assert.match(readme, /Version DOI v0\.7\.0/);
  assert.doesNotMatch(readme, /v0\.7\.0 DOI.*pending Zenodo/i);
});

test("README uses GitHub-compatible math blocks and explains the formula rendering convention in three languages", async () => {
  const readme = await readFile(new URL("README.md", ROOT), "utf8");
  const mathBlocks = [...readme.matchAll(/^```math\n[\s\S]*?^```$/gm)];
  assert.ok(mathBlocks.length >= 15, "Expected display math blocks across ES, FR and EN");
  assert.equal((readme.match(/^```math$/gm) ?? []).length, mathBlocks.length, "Every math fence must be closed");
  assert.doesNotMatch(readme, /^\\\\?\[|^\\\\?\(/m, "Use GitHub math fences rather than bracket delimiters");
  assert.doesNotMatch(readme, /\\operatorname\b/, "Avoid operatorname macros rejected by the README renderer");
  assert.doesNotMatch(readme, /&#x20;|&nbsp;/i, "Do not encode layout spaces as HTML entities in prose");
  assert.equal((readme.match(/I\(\\theta\)=\\left\(\\frac\{\\sin\\alpha\}\{\\alpha\}\\right\)\^2/g) ?? []).length, 3,
    "Use the explicit sin(alpha)/alpha quotient in all three language sections");
  for (const required of ["## Español", "## Français", "## English", "MathJax", "hologramme", "Gaussian beams", "\\Delta\\lambda", "M^2", "por continuidad como 1", "par continuité", "by continuity as 1"]) {
    assert.ok(readme.includes(required), `README is missing ${required}`);
  }
});


test("Gaussian-spectrum coherence is unity on axis and decreases with optical path difference", () => {
  const onAxis = calculateOpticalCoherence({ wavelengthNm: 532, bandwidthNm: 5, opticalPathDifferenceUm: 0, armIntensityRatio: 1 });
  assert.equal(onAxis.coherenceMagnitude, 1);
  assert.equal(onAxis.visibility, 1);
  const atOneE = calculateOpticalCoherence({ wavelengthNm: 532, bandwidthNm: 5, opticalPathDifferenceUm: onAxis.coherenceLengthUm, armIntensityRatio: 1 });
  assert.ok(Math.abs(atOneE.coherenceMagnitude - Math.exp(-1)) < 1e-12);
  assert.ok(atOneE.coherenceLengthUm > 0);
  assert.ok(atOneE.coherenceLengthUm < onAxis.coherenceLengthUm * 1.001);
  const broad = calculateOpticalCoherence({ wavelengthNm: 532, bandwidthNm: 10, opticalPathDifferenceUm: 0, armIntensityRatio: 1 });
  assert.ok(broad.coherenceLengthUm < onAxis.coherenceLengthUm);
});

test("coherence visibility includes arm-intensity imbalance and validates parameters", () => {
  const balanced = calculateOpticalCoherence({ opticalPathDifferenceUm: 0, armIntensityRatio: 1 });
  const imbalanced = calculateOpticalCoherence({ opticalPathDifferenceUm: 0, armIntensityRatio: 0.25 });
  assert.equal(balanced.visibility, 1);
  assert.ok(Math.abs(imbalanced.visibility - 0.8) < 1e-12);
  assert.throws(() => calculateOpticalCoherence({ bandwidthNm: 0 }), /narrow-band/i);
  assert.throws(() => calculateOpticalCoherence({ armIntensityRatio: 0 }), /positive/i);
});

test("single-photon Mach-Zehnder obeys ideal complementarity and detector normalization", () => {
  const noMarker = calculateSinglePhotonInterference({ phaseDeg: 0, distinguishability: 0 });
  assert.equal(noMarker.visibility, 1);
  assert.equal(noMarker.detector0Probability, 1);
  assert.equal(noMarker.detector1Probability, 0);
  const marked = calculateSinglePhotonInterference({ phaseDeg: 90, distinguishability: 1 });
  assert.equal(marked.visibility, 0);
  assert.equal(marked.detector0Probability, 0.5);
  assert.ok(Math.abs(marked.detector0Probability + marked.detector1Probability - 1) < 1e-15);
  assert.ok(Math.abs(marked.complementaritySum - 1) < 1e-15);
  assert.throws(() => calculateSinglePhotonInterference({ distinguishability: 1.1 }), /between zero and one/i);
});

test("coherent, single-mode thermal and Fock photon statistics have expected moments", () => {
  const coherent = calculatePhotonStatistics({ model: "coherent", meanPhotons: 4, maxPhotons: 128 });
  const thermal = calculatePhotonStatistics({ model: "thermal", meanPhotons: 4, maxPhotons: 128 });
  const fock = calculatePhotonStatistics({ model: "fock", meanPhotons: 4, maxPhotons: 128 });
  assert.ok(Math.abs(coherent.probabilityMass - 1) < 1e-10);
  assert.ok(Math.abs(thermal.probabilityMass - 1) < 1e-10);
  const thermalAtMaximumMean = calculatePhotonStatistics({ model: "thermal", meanPhotons: 10, maxPhotons: 80 });
  assert.ok(thermalAtMaximumMean.probabilityMass > 0.9995, "The displayed histogram must retain more than 99.95% of the thermal probability mass at the maximum mean.");
  assert.equal(coherent.variance, 4);
  assert.equal(coherent.fanoFactor, 1);
  assert.equal(coherent.g2Zero, 1);
  assert.equal(thermal.variance, 20);
  assert.equal(thermal.fanoFactor, 5);
  assert.equal(thermal.g2Zero, 2);
  assert.equal(fock.variance, 0);
  assert.equal(fock.fanoFactor, 0);
  assert.equal(fock.g2Zero, 0.75);
  assert.equal(fock.probabilities[4], 1);
});

test("quantum-optics controls and all new labels exist in ES, FR and EN", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const app = await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8");
  for (const id of ["quantum-optics", "coh-bandwidth", "coh-opd", "coh-balance", "photon-phase", "photon-distinguishability", "photon-state", "photon-mean", "coherence-envelope-canvas", "single-photon-canvas", "photon-statistics-canvas"]) {
    assert.ok(html.includes(`id="${id}"`), `Missing quantum optics element ${id}`);
  }
  assert.ok(app.includes("drawQuantumOptics()"));
  assert.ok(html.indexOf("<main id=\"top\">") < html.indexOf("id=\"quantum-optics\"") && html.indexOf("id=\"quantum-optics\"") < html.lastIndexOf("</main>"), "Quantum-optics section must remain inside the page main container.");
  assert.ok(app.includes("maxPhotons: 80"), "Photon histogram should capture at least 99.95% of the maximum-mean thermal distribution.");
  for (const language of ["es", "fr", "en"]) {
    for (const key of ["navQuantum", "coherenceTitle", "singlePhotonTitle", "photonStatisticsTitle", "canvasPhotonStatistics"]) {
      assert.ok(TRANSLATIONS[language][key], `Missing ${key} in ${language}`);
    }
  }
});

test("historical quantum-optics references from v0.6 remain in the archived v0.7 source", async () => {
  const packageJson = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  const citation = await readFile(new URL("../CITATION.cff", import.meta.url), "utf8");
  const refs = await readFile(new URL("../docs/scientific-references.md", import.meta.url), "utf8");
  assert.equal(packageJson.version, "0.7.0");
  assert.match(citation, /version: "0\.7\.0"/);
  assert.match(citation, /doi: "10\.5281\/zenodo\.25801866"/);
  assert.doesNotMatch(citation, /doi: "10\.5281\/zenodo\.25800823"/);
  for (const doi of ["10.1103/PhysRev.130.2529", "10.1103/PhysRev.131.2766", "10.1103/PhysRevLett.77.2154", "10.1038/177027a0", "10.1017/CBO9781139644105"]) assert.ok(refs.includes(doi), `Missing reference DOI ${doi}`);
});


test("v0.6.0 README documents photon-statistics moments and quantum reference scope", async () => {
  const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
  const references = await readFile(new URL("../docs/scientific-references.md", import.meta.url), "utf8");
  for (const term of ["$F=\\mathrm{Var}(n)/\\mu$", "$g^{(2)}(0)=\\langle n(n-1)\\rangle/\\mu^2$", "single-mode thermal", "coherencia óptica", "Cohérence optique"]) {
    assert.ok(readme.includes(term), `README is missing ${term}`);
  }
  for (const term of ["## Quantum optics and coherence references", "10.1103/PhysRev.130.2529", "10.1103/PhysRevLett.77.2154", "10.1038/177027a0", "10.5281/zenodo.25799519", "Fano factor", "Single-mode photon statistics"]) {
    assert.ok(references.includes(term), `Scientific references are missing ${term}`);
  }
  assert.doesNotMatch(references, /\\operatorname\b/, "Avoid unsupported operatorname macros in GitHub-rendered documentation");
});


test("second-harmonic phase matching is maximal on phase match and vanishes at the first zero", () => {
  const matched = calculateNonlinearOptics({ crystalLengthMm: 4, phaseMismatchPerMm: 0 });
  const firstZero = calculateNonlinearOptics({ crystalLengthMm: 4, phaseMismatchPerMm: Math.PI / 2 });
  assert.equal(matched.phaseMatching, 1);
  assert.ok(firstZero.phaseMatching < 1e-30);
  assert.equal(matched.relativeSHGSignalMm2, 16);
  assert.ok(matched.phaseMatchingCurve.every((value) => Number.isFinite(value) && value >= 0 && value <= 1));
});

test("Kerr index shift and nonlinear phase scale linearly with intensity", () => {
  const low = calculateNonlinearOptics({ intensityGWcm2: 1, n2Scale: 2, wavelengthNm: 500, crystalLengthMm: 10 });
  const high = calculateNonlinearOptics({ intensityGWcm2: 2, n2Scale: 2, wavelengthNm: 500, crystalLengthMm: 10 });
  assert.ok(Math.abs(high.nonlinearIndex / low.nonlinearIndex - 2) < 1e-12);
  assert.ok(Math.abs(high.nonlinearPhaseRad / low.nonlinearPhaseRad - 2) < 1e-12);
  assert.throws(() => calculateNonlinearOptics({ crystalLengthMm: 0 }), /positive/i);
});

test("1D photonic crystal transfer matrix conserves transmission for a matched ambient stack", () => {
  const result = calculatePhotonicCrystal({ nA: 1, nB: 1, thicknessANm: 100, thicknessBNm: 120, periods: 8, samples: 201 });
  assert.ok(result.transmittance.every((value) => Number.isFinite(value) && Math.abs(value - 1) < 1e-10));
  assert.ok(result.stopBand.every((value) => value === 0));
  assert.equal(result.designPointInRange, true);
});

test("quarter-wave photonic crystal produces Bloch gaps and finite-stack transmission dips", () => {
  const few = calculatePhotonicCrystal({ periods: 4 });
  const many = calculatePhotonicCrystal({ periods: 12 });
  assert.ok(few.stopBandFraction > 0.05);
  assert.ok(few.blochHalfTrace.some((value) => Math.abs(value) > 1));
  assert.ok(few.transmittance.every((value) => Number.isFinite(value) && value >= 0 && value <= 1.000001));
  assert.ok(many.designPointTransmittance < few.designPointTransmittance);
  assert.ok(few.designWavelengthNm > 500 && few.designWavelengthNm < 600);
  assert.throws(() => calculatePhotonicCrystal({ periods: 0 }), /integer from 1 to 30/i);
});

test("squeezed vacuum reduces one quadrature and preserves the minimum uncertainty product", () => {
  const result = calculateSqueezedState({ squeezeDb: 6, thermalPhotons: 0, angleDeg: 31 });
  assert.ok(Math.abs(result.achievedSqueezingDb - 6) < 1e-10);
  assert.ok(Math.abs(result.normalizedMinVariance - 10 ** (-0.6)) < 1e-10);
  assert.ok(Math.abs(result.uncertaintyProduct - 0.5) < 1e-10);
  assert.equal(result.quadratureVariance.length, 181);
  assert.throws(() => calculateSqueezedState({ squeezeDb: 16 }), /0–15 dB/i);
});

test("thermal occupancy raises the squeezed-state uncertainty product and can mask squeezing", () => {
  const pure = calculateSqueezedState({ squeezeDb: 6, thermalPhotons: 0 });
  const hot = calculateSqueezedState({ squeezeDb: 6, thermalPhotons: 2 });
  assert.ok(hot.uncertaintyProduct > pure.uncertaintyProduct);
  assert.ok(hot.normalizedMinVariance > 1);
});

test("Bell-white-noise density matrix is normalized, pure at p=1 and PPT-separable below threshold", () => {
  const bell = calculateBellMixture({ bellFraction: 1 });
  const mixed = calculateBellMixture({ bellFraction: 0 });
  const threshold = calculateBellMixture({ bellFraction: 1 / 3 });
  for (const result of [bell, mixed, threshold]) {
    const trace = result.densityMatrix.reduce((sum, row, index) => sum + row[index], 0);
    assert.ok(Math.abs(trace - 1) < 1e-12);
  }
  assert.ok(Math.abs(bell.purity - 1) < 1e-12);
  assert.ok(Math.abs(bell.concurrence - 1) < 1e-12);
  assert.equal(bell.entangled, true);
  assert.ok(Math.abs(mixed.purity - 0.25) < 1e-12);
  assert.equal(mixed.entangled, false);
  assert.ok(Math.abs(threshold.negativity) < 1e-12);
  assert.equal(threshold.entangled, false);
  assert.throws(() => calculateBellMixture({ bellFraction: 1.1 }), /between zero and one/i);
});

test("v0.7.0 nonlinear, photonic-crystal and advanced-quantum UI is present and trilingual", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const app = await readFile(new URL("../assets/js/app.js", import.meta.url), "utf8");
  for (const id of ["advanced-quantum", "shg-phase-canvas", "pc-transmission-canvas", "squeezing-ellipse-canvas", "density-matrix-canvas"]) {
    assert.ok(html.includes(`id="${id}"`), `missing ${id}`);
  }
  for (const key of ["nlTitle", "pcTitle", "sqTitle", "dmTitle", "v07ScopeNote"]) {
    for (const language of ["es", "en", "fr"]) assert.ok(TRANSLATIONS[language][key], `missing ${language}.${key}`);
  }
  assert.match(app, /drawAdvancedQuantumLabs\(\)/);
  assert.match(html, /data-i18n-aria="canvasDensityMatrix"/);
});

test("v0.7.0 metadata, bibliography and README identify the correct Zenodo version DOI", async () => {
  const packageJson = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  const citation = await readFile(new URL("../CITATION.cff", import.meta.url), "utf8");
  const references = await readFile(new URL("../docs/scientific-references.md", import.meta.url), "utf8");
  const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
  assert.equal(packageJson.version, "0.7.0");
  assert.match(citation, /version: "0\.7\.0"/);
  assert.match(citation, /doi: "10\.5281\/zenodo\.25801866"/);
  assert.doesNotMatch(citation, /doi: "10\.5281\/zenodo\.25800823"/);
  for (const doi of ["10.1017/CBO9780511975851.003", "10.1093/acprof:oso/9780198738770.003.0015", "10.1364/oe.17.013429", "10.1103/PhysRevB.68.045121", "10.1038/306141a0", "10.1103/PhysRevA.91.022323"]) {
    assert.ok(references.includes(doi), `missing scientific DOI ${doi}`);
  }
  const referenceNumbers = [...references.matchAll(/^(\d+)\./gm)].map((match) => Number(match[1]));
  assert.deepEqual(referenceNumbers, Array.from({ length: 34 }, (_, index) => index + 1));
  for (const phrase of ["Óptica no lineal", "Cristales fotónicos", "Estados comprimidos", "Optique non linéaire", "Cristaux photoniques", "États comprimés", "Nonlinear optics", "Photonic crystals", "Squeezed states"]) {
    assert.ok(readme.includes(phrase), `README is missing v0.7 module description: ${phrase}`);
  }
  for (const equation of ["I_{2\\omega}(L)", "\\cos(K\\Lambda)", "\\det V=", "Bell state mixed with white noise", "mélange de Bell avec bruit blanc"]) {
    assert.ok(readme.includes(equation), `README is missing v0.7 model equation/scope: ${equation}`);
  }
});
