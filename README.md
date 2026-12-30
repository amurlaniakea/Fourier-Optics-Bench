<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Copyright (C) 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com> -->

# Fourier-Optics-Bench

**Interactive optics teaching laboratory** · Diffraction · Interference · Fourier optics · Interferometry · Polarization

[Open the live GitHub Pages site](https://amurlaniakea.github.io/Fourier-Optics-Bench/) · [Source code](https://github.com/amurlaniakea/Fourier-Optics-Bench) · [Scientific references](docs/scientific-references.md)

Created by **Pedro Sordo Martínez** (`amurlaniakea`, `amurlaniakea@gmail.com`). Licensed under **AGPL-3.0-or-later**.

---

## Español

### Qué es

Fourier-Optics-Bench es un banco óptico virtual para docencia. Permite cambiar en tiempo real la longitud de onda, la anchura y el periodo de las rendijas, su número y la distancia de propagación. La interfaz compara el régimen de Fraunhofer con una propagación escalar paraxial de Fresnel y muestra la apertura, el patrón sobre la pantalla, el perfil de irradiancia y el espectro de Fourier.

### Qué puedes investigar

- **Rendija simple:** envolvente de difracción sinc².
- **Doble rendija:** modulación por interferencia y separación de franjas.
- **Red de difracción:** aumento del número de rendijas y estrechamiento de los máximos principales.
- **Óptica de Fourier:** relación entre la función de apertura y su distribución angular en el campo lejano.
- **Propagación de Fresnel:** evolución paraxial del campo a distancia finita mediante una función de transferencia en frecuencia espacial.
- **Laboratorio guiado:** cuatro prácticas cargables sobre anchura de rendija, interferencia de Young, redes de difracción y transición de Fresnel a Fraunhofer.
- **Magnitudes en directo:** separación aproximada de franjas, posición angular del primer mínimo y número de Fresnel, recalculados al cambiar los controles.
- **Aperturas 2D:** máscaras circulares, cuadradas, rectangulares y hexagonales, con espectros de Fraunhofer calculados mediante FFT 2D y pistas de observación para cada geometría.
- **Filtrado espacial 4f:** filtros pasa-bajos, pasa-altos y paso de banda aplicados al campo complejo en el plano de Fourier; se muestra la reconstrucción.
- **Disco de Airy y Rayleigh:** patrón de una abertura circular, perfil de dos fuentes puntuales y límite angular `θᵣ ≈ 1,22 λ / D`.
- **Interferómetro de Michelson:** diferencia de camino óptico `Δ(OPL) = 2 n Δx`, ciclos de franja e intensidad ideal en una salida.
- **Interferómetro Fabry–Pérot:** función de Airy, transmisión resonante, fineza ideal aproximada y rango espectral libre.
- **Polarización de Jones:** entrada lineal, placas de cuarto/medio de onda, analizador, parámetros de Stokes y elipse de polarización.

### Uso local

No hay dependencias, instalación de paquetes, fuentes remotas ni llamadas a servicios externos.

```bash
python3 -m http.server 8000
```

Abre `http://localhost:8000` en el navegador.

### Pruebas

Requiere Node.js 22 o posterior. El proyecto utiliza el runner nativo de Node:

```bash
node --test tests/*.test.js
```

### Módulos educativos y magnitudes en directo

La sección de laboratorio guiado ofrece cuatro puntos de partida: difracción por rendija simple, interferencia de Young, estrechamiento de máximos en una red y propagación de Fresnel. Cada botón carga un conjunto reproducible de parámetros; el alumnado puede modificarlos y comparar el resultado con su predicción.

El panel de magnitudes calcula `Δx ≈ λL/d` para dos o más rendijas (aproximación de pequeño ángulo en campo lejano), `θ₁ ≈ λ/a` para el primer mínimo de una rendija (también en pequeño ángulo) y el número de Fresnel `Nᶠ = (a/2)²/(λL)`. En esta implementación `a` es la anchura completa de la rendija y `a/2` su semianchura. Los umbrales visuales de `Nᶠ` son orientativos, no fronteras universales entre regímenes.

### Óptica 2D, sistema 4f y resolución

El módulo bidimensional calcula la transformada discreta de Fourier de máscaras binarias 2D (256 × 256 muestras por defecto). El mapa del espectro se centra y representa con escala logarítmica para hacer visibles los órdenes débiles. Los filtros ideales se aplican a la **amplitud compleja** en el plano de Fourier antes de la transformada inversa: pasa-bajos conserva frecuencias radiales menores que el corte, pasa-altos las mayores y paso de banda conserva una corona entre `0,45 f_c` y `f_c`. La imagen reconstruida muestra `|U|²`, normalizada a su máximo.

Para una abertura circular de diámetro `D`, el patrón de Airy ideal es `I(r)/I(0) = [2 J₁(v)/v]²`, con `v = π D r/(λ f)`. El primer cero de `J₁` está en `v ≈ 3,8317`, por lo que el radio angular del primer mínimo es `θᵣ ≈ 1,22 λ/D`. El comparador de dos fuentes suma dos perfiles de intensidad de Airy desplazados; etiqueta el umbral según el criterio de Rayleigh. Comparte la longitud de onda seleccionada en el banco principal.

El diagrama 4f es conceptual: la primera lente realiza la transformada en su plano focal posterior, el filtro modifica el espectro y la segunda lente reconstruye la imagen. La simulación discreta omite factores de fase global, escalas físicas de los planos focales y aberraciones de lente.

### Interferometría y polarización

El módulo Michelson utiliza `Δ(OPL) = 2 n Δx`, el número de franjas `m = Δ(OPL)/λ` y la salida ideal de dos haces equilibrados `I/Imax = [1 + cos(2π Δ(OPL)/λ)]/2`. El módulo Fabry–Pérot modela dos espejos idénticos sin pérdidas y a incidencia normal mediante la transmisión de Airy `T = 1/[1 + F sin²(δ/2)]`, donde `F = 4R/(1−R)²` y `δ = 4πnL/λ`. Muestra la fineza ideal aproximada `π√R/(1−R)` y el rango espectral libre local `Δλ ≈ λ²/(2nL)`. El módulo de Jones aplica un retardador ideal `J(θ,δ) = R(θ) diag(1,e^{iδ}) R(−θ)` seguido de un analizador lineal; muestra parámetros de Stokes normalizados y la elipse de polarización. Sin retardador, la transmisión del analizador se reduce a la ley de Malus.

### Modelo físico y límites

Para N rendijas idénticas de anchura `a`, periodo `d` y longitud de onda `λ`, el modelo de Fraunhofer normalizado es:

\[
I(\theta)=\operatorname{sinc}^2(\alpha)\left[\frac{\sin(N\beta)}{N\sin(\beta)}\right]^2,
\quad \alpha=\frac{\pi a\sin\theta}{\lambda},\quad
\beta=\frac{\pi d\sin\theta}{\lambda}.
\]

La implementación numérica obtiene el campo lejano mediante una FFT radix-2 de la apertura muestreada. El modo Fresnel aplica el propagador paraxial `H(fₓ) = exp(−i π λ z fₓ²)` en el dominio de frecuencias espaciales.

Los propagadores de difracción y Fourier son **modelos escalares, monocromáticos, coherentes e idealizados**. La extensión 2D utiliza máscaras binarias muestreadas y una FFT 2D finita; esos módulos de propagación no incorporan polarización vectorial, aberraciones, reflectividad, ancho espectral, ruido del detector ni propagación vectorial. El módulo Jones independiente modela la polarización de una onda plana a través de elementos ideales sin absorción; no acopla la polarización al solucionador de difracción. Los filtros son máscaras de amplitud ideales y el número de muestras limita la resolución espacial y espectral. La propagación de Fresnel del banco principal sigue siendo 1D y paraxial; el resultado depende del tamaño del dominio y del muestreo. No debe interpretarse como sustituto de un diseño óptico validado ni de una medición experimental.

### Idiomas y accesibilidad

La interfaz incluye español, francés e inglés con selector visible. El tema oscuro está activado por defecto; el tema claro se puede activar desde el encabezado. Los controles son semánticos y los gráficos de canvas tienen descripciones accesibles.

### Desarrollo y publicación

- HTML5, CSS3 y JavaScript vanilla; sin dependencias de ejecución.
- Pruebas con `node --test`.
- Despliegue automático mediante GitHub Actions y GitHub Pages (`.github/workflows/pages.yml`).
- No se configura Zenodo ni se declara un DOI para este prototipo docente. Los DOI de las fuentes científicas están documentados en [docs/scientific-references.md](docs/scientific-references.md).

### Autoría y licencia

Copyright © 2026 Pedro Sordo Martínez. Este proyecto se distribuye bajo los términos de GNU Affero General Public License, versión 3 o posterior. Consulta el archivo `LICENSE`.

«Tecnósfera al servicio de la Biósfera.» — «La Paz Es El Camino.»

---

## Français

### Présentation

Fourier-Optics-Bench est un banc optique virtuel destiné à l’enseignement. Il permet de modifier en temps réel la longueur d’onde, la largeur et la période des fentes, leur nombre et la distance de propagation. L’interface compare le régime de Fraunhofer à une propagation scalaire paraxiale de Fresnel et affiche l’ouverture, la figure sur l’écran, le profil d’irradiance et le spectre de Fourier.

### Expériences

- **Fente simple :** enveloppe de diffraction sinc².
- **Double fente :** modulation par interférence et espacement des franges.
- **Réseau de diffraction :** augmentation du nombre de fentes et affinement des maxima principaux.
- **Optique de Fourier :** relation entre la fonction d’ouverture et sa distribution angulaire en champ lointain.
- **Propagation de Fresnel :** évolution paraxiale du champ à distance finie par une fonction de transfert en fréquence spatiale.
- **Laboratoire guidé :** quatre expériences chargeables sur la largeur de fente, l’interférence de Young, les réseaux et la transition Fresnel–Fraunhofer.
- **Grandeurs en direct :** interfrange approximatif, premier minimum angulaire et nombre de Fresnel, recalculés à chaque réglage.
- **Ouvertures 2D :** masques circulaires, carrés, rectangulaires et hexagonaux, avec spectres de Fraunhofer calculés par FFT 2D et des observations propres à chaque géométrie.
- **Filtrage spatial 4f :** filtres passe-bas, passe-haut et passe-bande appliqués au champ complexe dans le plan de Fourier, avec reconstruction.
- **Disque d’Airy et Rayleigh :** figure d’une ouverture circulaire, profil de deux sources ponctuelles et limite angulaire `θᵣ ≈ 1,22 λ / D`.
- **Interféromètre de Michelson :** différence de chemin optique `Δ(OPL) = 2 n Δx`, déplacement des franges et intensité idéale à une sortie.
- **Interféromètre Fabry–Pérot :** fonction d’Airy, transmission résonante, finesse idéale approximative et intervalle spectral libre.
- **Polarisation de Jones :** entrée linéaire, lames quart/demi-onde, analyseur, paramètres de Stokes et ellipse de polarisation.

### Utilisation locale

Aucune dépendance, installation de paquet, police distante ou requête vers un service externe n’est nécessaire.

```bash
python3 -m http.server 8000
```

Ouvrez `http://localhost:8000` dans votre navigateur.

### Tests

Node.js 22 ou version ultérieure est requis. Le projet utilise le runner natif de Node :

```bash
node --test tests/*.test.js
```

### Modules pédagogiques et grandeurs en direct

Le laboratoire guidé propose quatre points de départ : diffraction par une fente simple, interférence de Young, affinement des maxima d’un réseau et propagation de Fresnel. Chaque bouton charge un jeu de paramètres reproductible ; les élèves peuvent ensuite le modifier et comparer le résultat à leur prédiction.

Le panneau calcule `Δx ≈ λL/d` pour deux fentes ou plus (approximation des petits angles en champ lointain), `θ₁ ≈ λ/a` pour le premier minimum d’une fente (également aux petits angles) et le nombre de Fresnel `Nᶠ = (a/2)²/(λL)`. Ici, `a` désigne la largeur totale de la fente et `a/2` sa demi-largeur. Les seuils visuels de `Nᶠ` sont indicatifs et ne constituent pas des frontières universelles entre régimes.

### Optique 2D, système 4f et résolution

Le module bidimensionnel calcule la transformée de Fourier discrète de masques binaires 2D (256 × 256 échantillons par défaut). Le spectre est centré et affiché en échelle logarithmique pour rendre visibles les ordres faibles. Les filtres idéaux sont appliqués à l’**amplitude complexe** dans le plan de Fourier avant la transformée inverse : le passe-bas conserve les fréquences radiales inférieures à la coupure, le passe-haut les fréquences supérieures et le passe-bande conserve une couronne entre `0,45 f_c` et `f_c`. L’image reconstruite affiche `|U|²`, normalisé à son maximum.

Pour une ouverture circulaire de diamètre `D`, la figure d’Airy idéale est `I(r)/I(0) = [2 J₁(v)/v]²`, avec `v = π D r/(λ f)`. Le premier zéro de `J₁` est à `v ≈ 3,8317`, d’où le premier minimum angulaire `θᵣ ≈ 1,22 λ/D`. Le comparateur de deux sources additionne deux profils d’intensité d’Airy décalés et indique le seuil selon le critère de Rayleigh. Il partage la longueur d’onde choisie dans le banc principal.

### Interférométrie et polarisation

Le module Michelson utilise `Δ(OPL) = 2 n Δx`, le nombre de franges `m = Δ(OPL)/λ` et la relation idéale à deux faisceaux équilibrés `I/Imax = [1 + cos(2π Δ(OPL)/λ)]/2`. Le module Fabry–Pérot modélise deux miroirs identiques sans pertes en incidence normale avec la transmission d’Airy `T = 1/[1 + F sin²(δ/2)]`, `F = 4R/(1−R)²` et `δ = 4πnL/λ`. Il affiche la finesse idéale approximative `π√R/(1−R)` et l’intervalle spectral libre local en longueur d’onde `Δλ ≈ λ²/(2nL)`. Le module de Jones applique un retardateur idéal `J(θ,δ) = R(θ) diag(1,e^{iδ}) R(−θ)`, puis un analyseur linéaire ; il affiche les paramètres de Stokes normalisés et l’ellipse de polarisation. Sans lame, la transmission de l’analyseur retrouve la loi de Malus.

Le schéma 4f est conceptuel : la première lentille réalise la transformée dans son plan focal image, le filtre modifie le spectre et la seconde lentille reconstruit l’image. La simulation discrète omet les facteurs de phase globale, les échelles physiques des plans focaux et les aberrations des lentilles.

### Modèle physique et limites

Pour N fentes identiques de largeur `a`, de période `d` et de longueur d’onde `λ`, le modèle de Fraunhofer normalisé est :

\[
I(\theta)=\operatorname{sinc}^2(\alpha)\left[\frac{\sin(N\beta)}{N\sin(\beta)}\right]^2,
\quad \alpha=\frac{\pi a\sin\theta}{\lambda},\quad
\beta=\frac{\pi d\sin\theta}{\lambda}.
\]

L’implémentation numérique calcule le champ lointain avec une FFT radix-2 de l’ouverture échantillonnée. Le mode Fresnel applique le propagateur paraxial `H(fₓ) = exp(−i π λ z fₓ²)` dans le domaine des fréquences spatiales.

Les propagateurs de diffraction et de Fourier sont des **modèles scalaires, monochromatiques, cohérents et idéalisés**. Leur extension 2D utilise des masques binaires échantillonnés et une FFT 2D finie ; ces modules de propagation ne prennent pas en compte la polarisation vectorielle, les aberrations, la réflectivité, la largeur spectrale ni le bruit du détecteur. Le module Jones séparé modélise la polarisation d’une onde plane à travers des éléments idéaux sans absorption ; il n’introduit pas de couplage avec le solveur de diffraction. Les filtres sont des masques d’amplitude idéaux et le nombre d’échantillons limite la résolution spatiale et spectrale. L’approximation de Fresnel est paraxiale ; le résultat dépend de la taille du domaine et de l’échantillonnage. Cette simulation ne remplace ni une conception optique validée ni une mesure expérimentale.

### Langues et accessibilité

L’interface est disponible en espagnol, français et anglais grâce à un sélecteur visible. Le thème sombre est activé par défaut ; le thème clair est accessible depuis l’en-tête. Les graphiques canvas disposent de descriptions accessibles.

### Développement et publication

- HTML5, CSS3 et JavaScript vanilla, sans dépendance à l’exécution.
- Tests avec `node --test`.
- Publication automatique avec GitHub Actions et GitHub Pages (`.github/workflows/pages.yml`).
- Aucun dépôt Zenodo ni DOI n’est déclaré pour ce prototype pédagogique. Les DOI des références scientifiques figurent dans [docs/scientific-references.md](docs/scientific-references.md).

### Auteur et licence

Copyright © 2026 Pedro Sordo Martínez. Ce projet est distribué selon les termes de la GNU Affero General Public License, version 3 ou ultérieure. Voir le fichier `LICENSE`.

« La technosphère au service de la biosphère. » — « La paix est le chemin. »

---

## English

### Overview

Fourier-Optics-Bench is a virtual optical bench for teaching. It lets learners change wavelength, slit width and period, slit count, and propagation distance in real time. The interface compares the Fraunhofer regime with scalar paraxial Fresnel propagation and displays the aperture, screen pattern, irradiance profile, and Fourier spectrum.

### Experiments

- **Single slit:** sinc-squared diffraction envelope.
- **Double slit:** interference modulation and fringe spacing.
- **Diffraction grating:** increasing the slit count and narrowing the principal maxima.
- **Fourier optics:** relationship between the aperture function and its far-field angular distribution.
- **Fresnel propagation:** paraxial evolution of the field at finite distance using a spatial-frequency transfer function.
- **Guided laboratory:** four loadable investigations covering slit width, Young’s interference, diffraction gratings, and the Fresnel-to-Fraunhofer transition.
- **Live quantities:** approximate fringe spacing, first-minimum angle, and Fresnel number, recalculated whenever a control changes.
- **2D apertures:** circular, square, rectangular, and hexagonal binary masks with Fraunhofer spectra computed by a 2D FFT, plus shape-specific observation prompts.
- **4f spatial filtering:** low-pass, high-pass, and band-pass masks applied to the complex field in the Fourier plane, followed by reconstruction.
- **Airy disk and Rayleigh criterion:** circular-aperture pattern, two-point-source profile, and angular limit `θᵣ ≈ 1.22 λ / D`.
- **Michelson interferometer:** optical path difference `Δ(OPL) = 2 n Δx`, fringe cycles, and ideal output intensity.
- **Fabry–Pérot interferometer:** Airy function, resonant transmission, approximate ideal finesse, and free spectral range.
- **Jones polarization:** linear input, quarter-/half-wave plates, analyzer, Stokes parameters, and polarization ellipse.

### Run locally

There are no dependencies, package installation steps, remote fonts, or external service calls.

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser.

### Tests

Node.js 22 or later is required. The project uses Node's built-in test runner:

```bash
node --test tests/*.test.js
```

### Teaching modules and live quantities

The guided laboratory provides four starting points: single-slit diffraction, Young’s double-slit interference, narrowing of grating principal maxima, and Fresnel propagation. Each button loads a reproducible parameter set; learners can change it and compare the result with their prediction.

The live dashboard calculates `Δx ≈ λL/d` for two or more slits (small-angle far-field approximation), `θ₁ ≈ λ/a` for the first single-slit minimum (also using the small-angle approximation), and the Fresnel number `Nᶠ = (a/2)²/(λL)`. Here, `a` is the full slit width and `a/2` is its half-width. The displayed `Nᶠ` thresholds are teaching guides, not universal boundaries between propagation regimes.

### 2D optics, 4f system, and resolution

The 2D module computes the discrete Fourier transform of binary two-dimensional masks (256 × 256 samples by default). The spectrum is centered and shown on a logarithmic scale so weaker orders remain visible. Ideal filters are applied to the **complex amplitude** in the Fourier plane before the inverse transform: low-pass retains radial frequencies below the cutoff, high-pass retains frequencies above it, and band-pass retains an annulus between `0.45 f_c` and `f_c`. The reconstructed image displays `|U|²`, normalized to its maximum.

For a circular aperture of diameter `D`, the ideal Airy pattern is `I(r)/I(0) = [2 J₁(v)/v]²`, with `v = π D r/(λ f)`. The first zero of `J₁` occurs at `v ≈ 3.8317`, giving the first-minimum angle `θᵣ ≈ 1.22 λ/D`. The two-source comparator adds two laterally shifted Airy intensity profiles and reports the threshold according to Rayleigh’s criterion. It shares the wavelength selected in the main bench.

### Interferometry and polarization

The Michelson module uses `Δ(OPL) = 2 n Δx`, fringe count `m = Δ(OPL)/λ`, and the ideal balanced-output relation `I/Imax = [1 + cos(2π Δ(OPL)/λ)]/2`. The Fabry–Pérot module models two identical, lossless mirrors at normal incidence with Airy transmission `T = 1/[1 + F sin²(δ/2)]`, `F = 4R/(1−R)²`, and `δ = 4πnL/λ`. It reports approximate ideal finesse `π√R/(1−R)` and local wavelength free spectral range `Δλ ≈ λ²/(2nL)`. The Jones module applies an ideal retarder `J(θ,δ) = R(θ) diag(1,e^{iδ}) R(−θ)` followed by a linear analyzer; it displays normalized Stokes parameters and the polarization ellipse. With no retarder, analyzer transmission reduces to Malus’ law.

The 4f diagram is conceptual: the first lens forms the transform in its back focal plane, the filter modifies the spectrum, and the second lens reconstructs the image. The discrete simulation omits global phase factors, physical focal-plane coordinate scaling, and lens aberrations.

### Physical model and limitations

For N identical slits of width `a`, period `d`, and wavelength `λ`, the normalized Fraunhofer model is:

\[
I(\theta)=\operatorname{sinc}^2(\alpha)\left[\frac{\sin(N\beta)}{N\sin(\beta)}\right]^2,
\quad \alpha=\frac{\pi a\sin\theta}{\lambda},\quad
\beta=\frac{\pi d\sin\theta}{\lambda}.
\]

The numerical implementation obtains the far field with a radix-2 FFT of the sampled aperture. Fresnel mode applies the paraxial propagator `H(fₓ) = exp(−i π λ z fₓ²)` in the spatial-frequency domain.

The diffraction and Fourier propagators are **idealized scalar, monochromatic and coherent models**. Their 2D extension uses sampled binary masks and a finite 2D FFT; those propagation modules do not include vector polarization, aberrations, reflectivity, finite spectrum, detector noise or vector propagation. The separate Jones module models plane-wave polarization through ideal non-absorbing elements; it does not couple polarization back into the diffraction solver. The filters are ideal amplitude masks, and the finite sample count limits spatial and spectral resolution. The Fresnel approximation is paraxial; results depend on the simulation window and sampling. It is not a substitute for validated optical design or experimental measurement.

### Languages and accessibility

The interface includes Spanish, French, and English with a visible selector. Dark mode is enabled by default; light mode is available in the header. Canvas plots include accessible descriptions.

### Development and deployment

- HTML5, CSS3, and vanilla JavaScript; no runtime dependencies.
- Tests run with `node --test`.
- Automatic deployment through GitHub Actions and GitHub Pages (`.github/workflows/pages.yml`).
- No Zenodo integration or software DOI is configured for this teaching prototype. DOIs for scientific sources are documented in [docs/scientific-references.md](docs/scientific-references.md).

### Author and license

Copyright © 2026 Pedro Sordo Martínez. This project is distributed under the terms of the GNU Affero General Public License, version 3 or later. See `LICENSE`.

“Technosphere in the service of the Biosphere.” — “Peace Is The Way.”

---

## Project metadata

- **Repository:** <https://github.com/amurlaniakea/Fourier-Optics-Bench>
- **GitHub Pages:** <https://amurlaniakea.github.io/Fourier-Optics-Bench/>
- **Author:** Pedro Sordo Martínez · `amurlaniakea@gmail.com`
- **License:** AGPL-3.0-or-later
- **Software DOI:** not assigned
