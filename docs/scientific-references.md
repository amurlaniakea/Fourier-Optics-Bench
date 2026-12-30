<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Copyright (C) 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com> -->

# Scientific references / Referencias científicas / Références scientifiques

This project is an educational numerical model. The references below support the scalar diffraction, Fraunhofer/Fresnel approximations, Fourier-optics interpretation, and multi-slit interference used in the simulator. The project itself has no assigned DOI.

## Primary references with DOI

1. **Voelz, D. G. (2011).** *Computational Fourier Optics: A MATLAB Tutorial*. SPIE Press. DOI: [10.1117/3.858456](https://doi.org/10.1117/3.858456). A practical reference for numerical Fourier-optics methods, sampled fields, and computational propagation.

2. **Smith, A. E., & Hause, C. D. (1952).** “Fraunhofer Multiple Slit Diffraction Patterns with Finite Sources.” *Journal of the Optical Society of America*, 42(6), 426–430. DOI: [10.1364/JOSA.42.000426](https://doi.org/10.1364/JOSA.42.000426). A primary research paper on Fraunhofer patterns from multiple slits.

3. **Saleh, B. E. A. (1991).** “Fourier Optics.” In *Fundamentals of Photonics*. Wiley. DOI: [10.1002/0471213748.ch4](https://doi.org/10.1002/0471213748.ch4). A foundational treatment of propagation, Fourier transforms, and linear-system descriptions in optics.

4. **Golovchenko, J. A., & Levine, E. V. (2026).** “Monochromatic Scalar Waves: Fourier Optics.” Chapter 14 in *Lectures on Classical Electromagnetism*, pp. 204–218. Cambridge University Press. DOI: [10.1017/9781009669399.016](https://doi.org/10.1017/9781009669399.016). A modern account of scalar diffraction, Fresnel and Fraunhofer approximations, and Fourier-plane interpretation.

## Open educational references

5. **Konijnenberg, S., Adam, A. J. L., & Urbach, H. P.** *Interactive Optics — Scalar Diffraction Optics*. TU Delft Open, Chapter 6. [Read the interactive chapter](https://interactivetextbooks.tudelft.nl/interactive-optics/content/Chap6_Diffraction/DiffractiveOptics_2022_01Clean.html). This open textbook derives the connection between aperture functions, Fourier transforms, scalar diffraction, and diffraction gratings. It also discusses the limits of scalar theory and paraxial approximations.

6. **Physics LibreTexts.** “Young’s Double-Slit Experiment,” Section 33.01. [Open educational chapter](https://phys.libretexts.org/Courses/Fresno_City_College/Physics%3A_A_Foundation_for_Scientists_and_Engineers/33%3A_Interference/33.01%3A_Youngs_Double-Slit_Experiment). Derives the small-angle fringe spacing `Δx = λL/d`.

7. **University of Tennessee, Knoxville.** “Single slit diffraction,” Physics 136. [Open lecture notes](https://labs.phys.utk.edu/mbreinig/phys136core/modules/m9/diffraction.html). States the single-slit dark-fringe condition `a sin θ = mλ`, including the first minimum.

8. **Ansys OpticStudio.** “The Fresnel Number,” OpticStudio User Guide. [Technical reference](https://ansyshelp.ansys.com/public/Views/Secured/Zemax/v26102/en/OpticStudio_User_Guide/OpticStudio_Help/topics/The_Fresnel_Number.html). Defines the common scale `Fₙ = A²/(λZ)` for a collimated beam and explains the approximate far-/near-field interpretation around order unity. The simulator uses the slit half-width as `A`.

## How the references map to the code

| Simulator element | Mathematical basis | Supporting source |
|---|---|---|
| Single-slit envelope | `sinc²(π a sin θ / λ)` | Voelz; TU Delft |
| Equally spaced N-slit array | Single-slit envelope multiplied by the array factor | Smith & Hause; TU Delft |
| Fraunhofer mode | Far-field complex amplitude from the Fourier transform of the aperture | Saleh; Voelz; TU Delft |
| Fresnel mode | Paraxial transfer function `exp(−i π λ z fₓ²)` | Voelz; Golovchenko & Levine; TU Delft |
| Live Young fringe spacing | Small-angle relation `Δx ≈ λL/d` | Saleh; TU Delft |
| First single-slit minimum | `sin(θ₁) = λ/a`, with `θ₁ ≈ λ/a` at small angles | Voelz; TU Delft |
| Fresnel-number indicator | `Nᶠ = (a/2)²/(λL)`, where `a` is the full slit width | Voelz; Golovchenko & Levine; Ansys OpticStudio |

## Scope and reproducibility note

The implementation is one-dimensional and scalar. It assumes a monochromatic, coherent plane-wave illumination and ideal, equally spaced apertures. The Fraunhofer view uses the FFT of the sampled aperture. The Fresnel view uses the paraxial spatial-frequency transfer function. Finite sampling, finite computational windows, and paraxial assumptions can affect numerical results; these are teaching approximations rather than a full vector Maxwell solver. The displayed fringe spacing is the small-angle far-field estimate. The Fresnel number uses the conventional half-width `a/2` for a slit whose full width is `a`. The interface bands (`Nᶠ < 0.1`, `0.1 ≤ Nᶠ < 1`, and `Nᶠ ≥ 1`) are conservative teaching cues, not strict universal transition criteria; thresholds can vary with aperture geometry and the characteristic dimension convention.

---

## Resumen en español

Las referencias principales respaldan cuatro piezas del modelo: la envolvente `sinc²` de una rendija finita, el factor de interferencia de una matriz de N rendijas, la interpretación de Fraunhofer como transformada de Fourier de la apertura y la propagación paraxial de Fresnel. El simulador es un modelo escalar 1D, monocromático y coherente; no es un solucionador vectorial completo de las ecuaciones de Maxwell. El proyecto no tiene DOI propio asignado.

## Résumé en français

Les références principales étayent quatre éléments du modèle : l’enveloppe `sinc²` d’une fente finie, le facteur d’interférence d’un réseau de N fentes, l’interprétation de Fraunhofer comme transformée de Fourier de l’ouverture et la propagation paraxiale de Fresnel. Le simulateur est un modèle scalaire 1D, monochromatique et cohérent ; il ne constitue pas un solveur vectoriel complet des équations de Maxwell. Le projet ne possède pas de DOI propre.
