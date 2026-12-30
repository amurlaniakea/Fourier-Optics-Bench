<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Copyright (C) 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com> -->

# Scientific references / Referencias científicas / Références scientifiques

This project is an educational numerical model. The references below support scalar diffraction, Fraunhofer/Fresnel approximations, Fourier-optics interpretation, multi-slit interference, circular-aperture diffraction, Rayleigh resolution, and 4f spatial filtering used in the simulator. The project itself has no assigned DOI.

## Primary references with DOI

1. **Voelz, D. G. (2011).** *Computational Fourier Optics: A MATLAB Tutorial*. SPIE Press. DOI: [10.1117/3.858456](https://doi.org/10.1117/3.858456). A practical reference for numerical Fourier-optics methods, sampled fields, and computational propagation.

2. **Smith, A. E., & Hause, C. D. (1952).** “Fraunhofer Multiple Slit Diffraction Patterns with Finite Sources.” *Journal of the Optical Society of America*, 42(6), 426–430. DOI: [10.1364/JOSA.42.000426](https://doi.org/10.1364/JOSA.42.000426). A primary research paper on Fraunhofer patterns from multiple slits.

3. **Saleh, B. E. A. (1991).** “Fourier Optics.” In *Fundamentals of Photonics*. Wiley. DOI: [10.1002/0471213748.ch4](https://doi.org/10.1002/0471213748.ch4). A foundational treatment of propagation, Fourier transforms, and linear-system descriptions in optics.

4. **Mayer, V. V., & Varaksina, E. I. (2021).** “Study of Babinet’s principle and Rayleigh criterion through elementary theory and simple experiments.” *European Journal of Physics*, 42, 065302. DOI: [10.1088/1361-6404/ac247e](https://doi.org/10.1088/1361-6404/ac247e). An open educational research article with theory and visual laboratory activities for circular-aperture diffraction and Rayleigh resolution.

5. **Golovchenko, J. A., & Levine, E. V. (2026).** “Monochromatic Scalar Waves: Fourier Optics.” Chapter 14 in *Lectures on Classical Electromagnetism*, pp. 204–218. Cambridge University Press. DOI: [10.1017/9781009669399.016](https://doi.org/10.1017/9781009669399.016). A modern account of scalar diffraction, Fresnel and Fraunhofer approximations, and Fourier-plane interpretation.

## Open educational references

6. **Konijnenberg, S., Adam, A. J. L., & Urbach, H. P.** *Interactive Optics — Scalar Diffraction Optics*. TU Delft Open, Chapter 6. [Read the interactive chapter](https://interactivetextbooks.tudelft.nl/interactive-optics/content/Chap6_Diffraction/DiffractiveOptics_2022_01Clean.html). This open textbook derives the connection between aperture functions, Fourier transforms, scalar diffraction, and diffraction gratings. It also discusses the limits of scalar theory and paraxial approximations.

7. **Physics LibreTexts.** “Young’s Double-Slit Experiment,” Section 33.01. [Open educational chapter](https://phys.libretexts.org/Courses/Fresno_City_College/Physics%3A_A_Foundation_for_Scientists_and_Engineers/33%3A_Interference/33.01%3A_Youngs_Double-Slit_Experiment). Derives the small-angle fringe spacing `Δx = λL/d`.

8. **University of Tennessee, Knoxville.** “Single slit diffraction,” Physics 136. [Open lecture notes](https://labs.phys.utk.edu/mbreinig/phys136core/modules/m9/diffraction.html). States the single-slit dark-fringe condition `a sin θ = mλ`, including the first minimum.

9. **Ansys OpticStudio.** “The Fresnel Number,” OpticStudio User Guide. [Technical reference](https://ansyshelp.ansys.com/public/Views/Secured/Zemax/v26102/en/OpticStudio_User_Guide/OpticStudio_Help/topics/The_Fresnel_Number.html). Defines the common scale `Fₙ = A²/(λZ)` for a collimated beam and explains the approximate far-/near-field interpretation around order unity. The simulator uses the slit half-width as `A`.

10. **OpenStax.** “4.5 Circular Apertures and Resolution.” *University Physics, Volume 3*. [Open educational section](https://openstax.org/books/university-physics-volume-3/pages/4-5-circular-apertures-and-resolution). Derives the Airy central maximum, first minimum and Rayleigh angular resolution `θ = 1.22 λ / D`.

11. **Fang, N. (2014).** “Lecture Notes on Wave Optics,” 2.71/2.710 *Introduction to Optics*. MIT OpenCourseWare. [Lecture notes PDF](https://www.ocw.mit.edu/courses/2-71-optics-spring-2014/4b53a5747f9b58b9b73b2bbcc39945f0_MIT2_71S14_lec16_notes.pdf). Describes a lens as a Fourier-transform element and the two-lens 4f system, including Fourier-plane spatial filtering.

12. **University of Texas at Austin.** “Two-Dimensional Fourier Optics.” [Open lecture chapter](https://farside.ph.utexas.edu/teaching/315/Waves/node98.html). Gives the Bessel-function form of circular-aperture Fraunhofer diffraction and the Airy first-zero factor `1.22 λ / D`.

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
| 2D aperture Fraunhofer pattern | `I(fₓ,fᵧ) = |FFT₂{t(x,y)}|²` | Saleh; MIT OpenCourseWare; TU Delft |
| Circular aperture / Airy pattern | `I(r)/I(0) = [2J₁(v)/v]²`, first zero `v ≈ 3.8317` | UT Austin; OpenStax; Mayer & Varaksina |
| Rayleigh angular limit | `θᵣ ≈ 1.22 λ/D` | OpenStax; Mayer & Varaksina |
| 4f spatial filtering | `U_out = F⁻¹{H(fₓ,fᵧ) F{U_in}}` | Saleh; MIT OpenCourseWare |

## Scope and reproducibility note

The slit bench and Fresnel propagator are one-dimensional and scalar. The advanced aperture and filtering modules use two-dimensional scalar Fraunhofer FFTs with monochromatic, coherent plane-wave illumination and ideal binary apertures. The 1D Fraunhofer view and 2D aperture module use FFTs of sampled apertures. The 1D Fresnel view uses the paraxial spatial-frequency transfer function. The 4f spatial filter operates on the complex 2D spectrum before inverse transformation; it is not a full lens-by-lens vector propagation solver. The Rayleigh comparison uses the ideal circular-pupil Airy point-spread function and adds intensities for two mutually incoherent point sources. Finite sampling, finite computational windows, and paraxial assumptions can affect numerical results; these are teaching approximations rather than a full vector Maxwell solver. The displayed fringe spacing is the small-angle far-field estimate. The Fresnel number uses the conventional half-width `a/2` for a slit whose full width is `a`. The interface bands (`Nᶠ < 0.1`, `0.1 ≤ Nᶠ < 1`, and `Nᶠ ≥ 1`) are conservative teaching cues, not strict universal transition criteria; thresholds can vary with aperture geometry and the characteristic dimension convention.

---

## Resumen en español

Las referencias principales respaldan la difracción escalar, las aproximaciones de Fresnel y Fraunhofer, la interpretación de Fourier, el filtrado espacial 4f y el criterio de resolución de Rayleigh. El módulo bidimensional añade máscaras de apertura y filtros ideales en el plano de Fourier; el disco de Airy utiliza la función de Bessel de orden uno. El comparador de Rayleigh suma intensidades de dos fuentes puntuales mutuamente incoherentes. El proyecto no tiene DOI propio asignado.

## Résumé en français

Les références principales étayent la diffraction scalaire, les approximations de Fresnel et Fraunhofer, l’interprétation de Fourier, le filtrage spatial 4f et le critère de résolution de Rayleigh. Le module bidimensionnel ajoute des masques d’ouverture et des filtres idéaux dans le plan de Fourier ; le disque d’Airy utilise la fonction de Bessel d’ordre un. Le comparateur de Rayleigh additionne les intensités de deux sources ponctuelles mutuellement incohérentes. Le projet ne possède pas de DOI propre.
