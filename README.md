<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Copyright (C) 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com> -->

# Fourier-Optics-Bench

**Interactive Fourier-optics teaching laboratory** · Diffraction · Interference · Optical Fourier transforms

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

### Modelo físico y límites

Para N rendijas idénticas de anchura `a`, periodo `d` y longitud de onda `λ`, el modelo de Fraunhofer normalizado es:

\[
I(\theta)=\operatorname{sinc}^2(\alpha)\left[\frac{\sin(N\beta)}{N\sin(\beta)}\right]^2,
\quad \alpha=\frac{\pi a\sin\theta}{\lambda},\quad
\beta=\frac{\pi d\sin\theta}{\lambda}.
\]

La implementación numérica obtiene el campo lejano mediante una FFT radix-2 de la apertura muestreada. El modo Fresnel aplica el propagador paraxial `H(fₓ) = exp(−i π λ z fₓ²)` en el dominio de frecuencias espaciales.

Es un modelo **escalar, monocromático, coherente e idealizado**. No representa polarización, aberraciones, reflectividad, espectro finito, efectos vectoriales ni geometrías 2D. La aproximación de Fresnel es paraxial; el resultado depende del tamaño del dominio y del muestreo. No debe interpretarse como sustituto de un diseño óptico validado ni de una medición experimental.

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

### Modèle physique et limites

Pour N fentes identiques de largeur `a`, de période `d` et de longueur d’onde `λ`, le modèle de Fraunhofer normalisé est :

\[
I(\theta)=\operatorname{sinc}^2(\alpha)\left[\frac{\sin(N\beta)}{N\sin(\beta)}\right]^2,
\quad \alpha=\frac{\pi a\sin\theta}{\lambda},\quad
\beta=\frac{\pi d\sin\theta}{\lambda}.
\]

L’implémentation numérique calcule le champ lointain avec une FFT radix-2 de l’ouverture échantillonnée. Le mode Fresnel applique le propagateur paraxial `H(fₓ) = exp(−i π λ z fₓ²)` dans le domaine des fréquences spatiales.

Il s’agit d’un modèle **scalaire, monochromatique, cohérent et idéalisé**. La polarisation, les aberrations, la réflectivité, la largeur spectrale, les effets vectoriels et les géométries 2D ne sont pas représentés. L’approximation de Fresnel est paraxiale ; le résultat dépend de la taille du domaine et de l’échantillonnage. Cette simulation ne remplace ni une conception optique validée ni une mesure expérimentale.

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

### Physical model and limitations

For N identical slits of width `a`, period `d`, and wavelength `λ`, the normalized Fraunhofer model is:

\[
I(\theta)=\operatorname{sinc}^2(\alpha)\left[\frac{\sin(N\beta)}{N\sin(\beta)}\right]^2,
\quad \alpha=\frac{\pi a\sin\theta}{\lambda},\quad
\beta=\frac{\pi d\sin\theta}{\lambda}.
\]

The numerical implementation obtains the far field with a radix-2 FFT of the sampled aperture. Fresnel mode applies the paraxial propagator `H(fₓ) = exp(−i π λ z fₓ²)` in the spatial-frequency domain.

This is an **idealized scalar, monochromatic, coherent model**. It does not represent polarization, aberrations, reflectivity, finite bandwidth, vector effects, or 2D geometries. The Fresnel approximation is paraxial; results depend on the simulation window and sampling. It is not a substitute for validated optical design or experimental measurement.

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
