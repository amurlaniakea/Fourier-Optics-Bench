<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Copyright (C) 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com> -->

# Fourier-Optics-Bench

[![Version DOI v0.5.0](https://zenodo.org/badge/DOI/10.5281/zenodo.25799520.svg)](https://doi.org/10.5281/zenodo.25799520)
[![Concept DOI — all versions](https://zenodo.org/badge/DOI/10.5281/zenodo.25799519.svg)](https://doi.org/10.5281/zenodo.25799519)

**Interactive optics teaching laboratory** · Diffraction · Interference · Fourier optics · Interferometry · Polarization · Digital holography · Spectroscopy · Gaussian beams

[Open the live GitHub Pages site](https://amurlaniakea.github.io/Fourier-Optics-Bench/) · [Source code](https://github.com/amurlaniakea/Fourier-Optics-Bench) · [Scientific references](docs/scientific-references.md)

Created by **Pedro Sordo Martínez** (`amurlaniakea`, `amurlaniakea@gmail.com`). Licensed under **AGPL-3.0-or-later**.

---

## Español

### Qué es

Fourier-Optics-Bench es un laboratorio virtual de óptica física para docencia. Reúne experimentos de difracción e interferencia, transformadas de Fourier 1D/2D, propagación de Fresnel, resolución de Rayleigh, interferometría, polarización, holografía digital, espectroscopia con redes y haces Gaussianos. Los controles recalculan los modelos en el navegador, sin servicios externos.

### Módulos educativos

- **Rendijas y redes:** rendija simple, doble rendija de Young y redes con número configurable de aberturas.
- **Propagación y Fourier:** comparación Fraunhofer/Fresnel, FFT 2D de aperturas circulares, cuadradas, rectangulares y hexagonales, filtrado espacial 4f.
- **Resolución:** disco de Airy y criterio de Rayleigh para aperturas circulares.
- **Interferometría:** Michelson y Fabry–Pérot con desplazamiento de fase, transmisión resonante, fineza y rango espectral libre.
- **Polarización:** vectores de Jones, placas de cuarto y medio de onda, ley de Malus, parámetros de Stokes y elipse de polarización.
- **Holografía digital:** generación de un holograma sintético fuera de eje, selección de una banda lateral en Fourier y reconstrucción del campo complejo.
- **Espectroscopia:** ecuación de red, dispersión angular, poder de resolución y comparación de dos líneas espectrales próximas.
- **Haces Gaussianos:** cintura, longitud de Rayleigh, divergencia, radio del haz, curvatura del frente de onda y factor de calidad $M^2$.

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

### Ecuaciones principales

Para un conjunto de N rendijas idénticas, de anchura a, periodo d y longitud de onda λ, la intensidad normalizada de Fraunhofer es:

```math
I(\theta)=\left(\frac{\sin\alpha}{\alpha}\right)^2\left[\frac{\sin(N\beta)}{N\sin\beta}\right]^2,
\qquad \alpha=\frac{\pi a\sin\theta}{\lambda},\quad
\beta=\frac{\pi d\sin\theta}{\lambda}.
```

En el eje, el cociente $\sin\alpha/\alpha$ se toma por continuidad como 1; el factor de la red también vale 1 para $\beta=0$.

El propagador paraxial de Fresnel en frecuencia espacial es:

```math
H(f_x,z)=\exp\left(-i\pi\lambda z f_x^2\right).
```

Para un holograma ideal con campo objeto $O$ y referencia inclinada $R$, la intensidad registrada contiene el término directo y dos bandas laterales conjugadas:

```math
H(x,y)=|O+R|^2=|O|^2+|R|^2+OR^*+O^*R.
```

El módulo numérico aísla una de las bandas laterales mediante una máscara circular en el espectro 2D y la demodula con la onda de referencia. Es un experimento sintético de campo complejo; no simula un sensor físico, ruido, saturación, speckle ni aberraciones.

Para una red de reflexión con paso $d$, ángulo de incidencia $\alpha$, ángulo difractado $\beta$ y orden entero $m$:

```math
m\lambda=d(\sin\alpha+\sin\beta),\qquad
\frac{d\beta}{d\lambda}=\frac{m}{d\cos\beta},\qquad
\mathcal{R}=\frac{\lambda}{\Delta\lambda}\approx mN.
```

Aquí $N$ es el número de surcos iluminados y $\Delta\lambda_{\min}\approx\lambda/(mN)$ es el límite ideal de separación según Rayleigh. El perfil mostrado usa el factor de una red finita y dos líneas de igual peso; no incluye eficiencia de blazo, respuesta del detector ni anchura propia de la fuente.

Para un haz gaussiano paraxial con radio de cintura $w_0$, longitud de onda $\lambda$ y factor de calidad $M^2$:

```math
z_R=\frac{\pi w_0^2}{M^2\lambda},\qquad
w(z)=w_0\sqrt{1+\left(\frac{z}{z_R}\right)^2},\qquad
\theta\approx\frac{M^2\lambda}{\pi w_0}.
```

El perfil radial de intensidad relativo al eje es $I(r,z)/I(0,z)=\exp[-2r^2/w(z)^2]$. Para $M^2=1$ corresponde al modo fundamental TEM$_{00}$; en esta demostración $M^2>1$ se incorpora como factor efectivo en la propagación. La aproximación es paraxial y no sustituye una caracterización ISO 11146 de un haz real.

### Alcance y límites

Los modelos son educativos e idealizados. Las simulaciones de difracción y holografía son escalares, monocromáticas y coherentes; las máscaras y transformadas son discretas y de tamaño finito. La holografía reconstruye una única banda lateral sintética, no procesa capturas de cámara ni estima ruido experimental. El espectrómetro asume una red uniforme ideal, incidencia normal y líneas coherentes de igual peso; el criterio $\mathcal{R}=mN$ es el límite teórico clásico. El haz gaussiano usa la aproximación paraxial y un parámetro $M^2$ efectivo. Los módulos de Jones, interferometría y propagación escalar se mantienen como cálculos separados, sin acoplamiento vectorial completo.

### Idiomas, accesibilidad y desarrollo

La interfaz incluye español, francés e inglés con selector visible. El tema oscuro está activado por defecto y existe un tema claro. Los gráficos canvas tienen descripciones accesibles.

- HTML5, CSS3 y JavaScript vanilla; cero dependencias de ejecución.
- Pruebas con `node --test tests/*.test.js`.
- Despliegue automático mediante GitHub Actions y GitHub Pages (`.github/workflows/pages.yml`).
- El DOI de la versión publicada está registrado en `CITATION.cff`; los DOI de las fuentes científicas están documentados en [docs/scientific-references.md](docs/scientific-references.md).

### Matemáticas en GitHub

GitHub representa las fórmulas Markdown mediante MathJax. Este README utiliza `$...$` para expresiones en línea y bloques cercados con `math` para ecuaciones destacadas. Se dejan líneas en blanco alrededor de cada bloque y se evita la sintaxis alternativa con delimitadores de barras invertidas, que algunos visores Markdown no procesan de forma uniforme. Consulta la [documentación oficial de GitHub sobre expresiones matemáticas](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/writing-mathematical-expressions).

### Citar el software y DOI de Zenodo

La versión **v0.5.0** está archivada en Zenodo. Para citar exactamente esta entrega y reproducir sus resultados, utiliza el DOI de versión: [10.5281/zenodo.25799520](https://doi.org/10.5281/zenodo.25799520). Para citar el proyecto sin fijar una versión concreta, utiliza el DOI conceptual [10.5281/zenodo.25799519](https://doi.org/10.5281/zenodo.25799519), que representa todas las versiones y resuelve siempre a la última. El DOI versionado también está registrado en `CITATION.cff`.

### Autoría y licencia

Copyright © 2026 Pedro Sordo Martínez. Este proyecto se distribuye bajo los términos de GNU Affero General Public License, versión 3 o posterior. Consulta el archivo `LICENSE`.

«Tecnósfera al servicio de la Biósfera.» — «La Paz Es El Camino.»

---

## Français

### Présentation

Fourier-Optics-Bench est un laboratoire virtuel d’optique physique destiné à l’enseignement. Il rassemble la diffraction et l’interférence, les transformées de Fourier 1D/2D, la propagation de Fresnel, la résolution de Rayleigh, l’interférométrie, la polarisation, l’holographie numérique, la spectroscopie par réseau et les faisceaux gaussiens. Les paramètres recalculent les modèles dans le navigateur, sans service externe.

### Modules pédagogiques

- **Fentes et réseaux :** fente simple, expérience de Young et réseaux à nombre d’ouvertures réglable.
- **Propagation et Fourier :** comparaison Fraunhofer/Fresnel, FFT 2D d’ouvertures circulaires, carrées, rectangulaires et hexagonales, filtrage spatial 4f.
- **Résolution :** disque d’Airy et critère de Rayleigh pour une ouverture circulaire.
- **Interférométrie :** Michelson et Fabry–Pérot, déphasage, transmission résonante, finesse et intervalle spectral libre.
- **Polarisation :** vecteurs de Jones, lames quart/demi-onde, loi de Malus, paramètres de Stokes et ellipse de polarisation.
- **Holographie numérique :** génération d’un hologramme synthétique hors axe, sélection d’une bande latérale de Fourier et reconstruction du champ complexe.
- **Spectroscopie :** équation du réseau, dispersion angulaire, pouvoir de résolution et comparaison de deux raies proches.
- **Faisceaux gaussiens :** waist, longueur de Rayleigh, divergence, rayon du faisceau, courbure du front d’onde et facteur de qualité $M^2$.

### Utilisation locale et tests

Aucune dépendance, installation de paquet, police distante ou requête externe n’est nécessaire.

```bash
python3 -m http.server 8000
node --test tests/*.test.js
```

Ouvrez `http://localhost:8000`. Les tests nécessitent Node.js 22 ou version ultérieure.

### Équations principales

Pour un réseau de N fentes identiques, de largeur a, de période d et de longueur d’onde λ, l’intensité de Fraunhofer normalisée est :

```math
I(\theta)=\left(\frac{\sin\alpha}{\alpha}\right)^2\left[\frac{\sin(N\beta)}{N\sin\beta}\right]^2,
\qquad \alpha=\frac{\pi a\sin\theta}{\lambda},\quad
\beta=\frac{\pi d\sin\theta}{\lambda}.
```

Sur l’axe, le quotient $\sin\alpha/\alpha$ vaut 1 par continuité ; le facteur du réseau vaut également 1 pour $\beta=0$.

Le propagateur paraxial de Fresnel est :

```math
H(f_x,z)=\exp\left(-i\pi\lambda z f_x^2\right).
```

Pour le champ objet $O$ et l’onde de référence inclinée $R$, l’intensité holographique contient deux bandes latérales conjuguées :

```math
H(x,y)=|O+R|^2=|O|^2+|R|^2+OR^*+O^*R.
```

Le module isole numériquement une bande latérale par un masque circulaire dans le spectre 2D, puis la démodule avec l’onde de référence. Il s’agit d’une expérience synthétique, sans capteur réel, bruit, saturation, speckle ni aberrations.

Pour un réseau en réflexion, avec le pas $d$, les angles d’incidence $\alpha$ et de diffraction $\beta$ et l’ordre $m$ :

```math
m\lambda=d(\sin\alpha+\sin\beta),\qquad
\frac{d\beta}{d\lambda}=\frac{m}{d\cos\beta},\qquad
\mathcal{R}=\frac{\lambda}{\Delta\lambda}\approx mN.
```

$N$ est le nombre de traits éclairés et $\Delta\lambda_{\min}\approx\lambda/(mN)$ est la séparation spectrale limite idéale selon Rayleigh. Le profil utilise le facteur d’un réseau fini et deux raies de même poids ; il ne modélise ni le blaze, ni le détecteur, ni la largeur intrinsèque de la source.

Pour un faisceau gaussien paraxial de waist $w_0$, de longueur d’onde $\lambda$ et de facteur de qualité $M^2$ :

```math
z_R=\frac{\pi w_0^2}{M^2\lambda},\qquad
w(z)=w_0\sqrt{1+\left(\frac{z}{z_R}\right)^2},\qquad
\theta\approx\frac{M^2\lambda}{\pi w_0}.
```

Le profil radial relatif à l’axe vaut $I(r,z)/I(0,z)=\exp[-2r^2/w(z)^2]$. Pour $M^2=1$, il s’agit du mode fondamental TEM$_{00}$ ; les valeurs supérieures sont utilisées ici comme facteur effectif. Cette approximation paraxiale ne remplace pas une caractérisation ISO 11146 d’un faisceau réel.

### Portée et limites

Les modèles sont idéalisés et pédagogiques. La diffraction et l’holographie sont scalaires, monochromatiques et cohérentes ; les ouvertures et les transformées sont discrètes et de taille finie. L’holographie reconstruit une bande latérale synthétique et ne traite pas de véritables images de caméra. Le spectromètre suppose un réseau uniforme idéal, une incidence normale et deux raies de même poids ; $\mathcal{R}=mN$ est la limite théorique classique. Le faisceau gaussien utilise l’approximation paraxiale et un facteur $M^2$ effectif. Les calculs de Jones, d’interférométrie et de propagation scalaire restent séparés, sans propagation vectorielle couplée complète.

### Langues, accessibilité et développement

L’interface est disponible en espagnol, français et anglais. Le thème sombre est activé par défaut et un thème clair est disponible. Les graphiques canvas disposent de descriptions accessibles.

- HTML5, CSS3 et JavaScript vanilla, sans dépendance d’exécution.
- Tests avec `node --test tests/*.test.js`.
- Déploiement automatique par GitHub Actions et GitHub Pages.
- Le DOI de la version publiée est enregistré dans `CITATION.cff` ; les DOI des sources scientifiques sont répertoriés dans [docs/scientific-references.md](docs/scientific-references.md).

### Rendu des mathématiques sur GitHub

GitHub utilise MathJax dans Markdown. Ce README utilise `$...$` pour les expressions en ligne et des blocs de code `math` pour les équations isolées. Des lignes vides entourent chaque bloc. La syntaxe alternative à délimiteurs avec barres obliques inverses est évitée pour une meilleure compatibilité entre lecteurs Markdown. Voir la [documentation officielle GitHub](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/writing-mathematical-expressions).

### Citation du logiciel et DOI Zenodo

La version **v0.5.0** est archivée dans Zenodo. Pour citer précisément cette version et assurer la reproductibilité, utilisez le DOI de version : [10.5281/zenodo.25799520](https://doi.org/10.5281/zenodo.25799520). Pour citer le projet sans fixer une version particulière, utilisez le DOI conceptuel [10.5281/zenodo.25799519](https://doi.org/10.5281/zenodo.25799519), qui représente toutes les versions et renvoie toujours à la plus récente. Le DOI de version est également enregistré dans `CITATION.cff`.

### Auteur et licence

Copyright © 2026 Pedro Sordo Martínez. Ce projet est distribué sous les termes de la GNU Affero General Public License, version 3 ou ultérieure. Voir `LICENSE`.

« La technosphère au service de la biosphère. » — « La paix est le chemin. »

---

## English

### Overview

Fourier-Optics-Bench is a virtual physical-optics laboratory for teaching. It combines diffraction and interference, 1D/2D Fourier transforms, Fresnel propagation, Rayleigh resolution, interferometry, polarization, digital holography, grating spectroscopy, and Gaussian-beam propagation. Controls recalculate the models in the browser without external services.

### Teaching modules

- **Slits and gratings:** single slit, Young double slit, and arrays with a configurable number of apertures.
- **Propagation and Fourier optics:** Fraunhofer/Fresnel comparison, 2D FFTs of circular, square, rectangular and hexagonal apertures, and 4f spatial filtering.
- **Resolution:** Airy disk and Rayleigh criterion for circular pupils.
- **Interferometry:** Michelson and Fabry–Pérot models with phase displacement, resonant transmission, finesse, and free spectral range.
- **Polarization:** Jones vectors, quarter-/half-wave plates, Malus’ law, Stokes parameters, and polarization ellipse.
- **Digital holography:** synthetic off-axis hologram recording, Fourier-sideband selection, and complex-field reconstruction.
- **Spectroscopy:** grating equation, angular dispersion, resolving power, and comparison of two nearby spectral lines.
- **Gaussian beams:** waist, Rayleigh range, divergence, beam radius, wavefront curvature, and beam-quality factor $M^2$.

### Run locally and test

There are no dependencies, package installation steps, remote fonts, or external service calls.

```bash
python3 -m http.server 8000
node --test tests/*.test.js
```

Open `http://localhost:8000`. Tests require Node.js 22 or later.

### Main equations

For an array of N identical slits, each of width a, with period d and wavelength λ, the normalized Fraunhofer intensity is:

```math
I(\theta)=\left(\frac{\sin\alpha}{\alpha}\right)^2\left[\frac{\sin(N\beta)}{N\sin\beta}\right]^2,
\qquad \alpha=\frac{\pi a\sin\theta}{\lambda},\quad
\beta=\frac{\pi d\sin\theta}{\lambda}.
```

On axis, the quotient $\sin\alpha/\alpha$ is defined by continuity as 1; the grating-array factor is also 1 at $\beta=0$.

The paraxial Fresnel transfer function is:

```math
H(f_x,z)=\exp\left(-i\pi\lambda z f_x^2\right).
```

For object field $O$ and tilted reference wave $R$, the recorded hologram intensity contains the two conjugate sidebands:

```math
H(x,y)=|O+R|^2=|O|^2+|R|^2+OR^*+O^*R.
```

The numerical module isolates one sideband with a circular mask in the 2D spectrum and demodulates it using the reference wave. This is a synthetic coherent field experiment, not a camera model; sensor noise, saturation, speckle and aberrations are omitted.

For a reflection grating with groove spacing $d$, incidence angle $\alpha$, diffraction angle $\beta$, and integer order $m$:

```math
m\lambda=d(\sin\alpha+\sin\beta),\qquad
\frac{d\beta}{d\lambda}=\frac{m}{d\cos\beta},\qquad
\mathcal{R}=\frac{\lambda}{\Delta\lambda}\approx mN.
```

Here $N$ is the number of illuminated grooves and $\Delta\lambda_{\min}\approx\lambda/(mN)$ is the ideal Rayleigh minimum line separation. The plotted profile uses a finite-grating response and two equal-weight lines; blaze efficiency, detector response and intrinsic source linewidth are not included.

For a paraxial Gaussian beam with waist radius $w_0$, wavelength $\lambda$, and beam-quality factor $M^2$:

```math
z_R=\frac{\pi w_0^2}{M^2\lambda},\qquad
w(z)=w_0\sqrt{1+\left(\frac{z}{z_R}\right)^2},\qquad
\theta\approx\frac{M^2\lambda}{\pi w_0}.
```

The radial intensity relative to the axis is $I(r,z)/I(0,z)=\exp[-2r^2/w(z)^2]$. For $M^2=1$, this is the fundamental TEM$_{00}$ mode; values above one are included as an effective propagation factor. This paraxial approximation is not a substitute for ISO 11146 characterization of a real beam.

### Scope and limitations

These are idealized teaching models. Diffraction and holography are scalar, monochromatic and coherent; apertures and transforms are discretely sampled and finite. The holography module reconstructs a synthetic sideband rather than processing camera captures. The spectrometer assumes an ideal uniform grating, normal incidence and two equal-weight lines; $\mathcal{R}=mN$ is the classical theoretical limit. Gaussian propagation uses the paraxial approximation and an effective $M^2$ factor. Jones, interferometry and scalar propagation remain separate calculations; there is no fully coupled vector Maxwell solver.

### Languages, accessibility and development

The interface is available in Spanish, French and English. Dark mode is enabled by default, with a light theme available. Canvas plots include accessible descriptions.

- HTML5, CSS3, and vanilla JavaScript; no runtime dependencies.
- Tests run with `node --test tests/*.test.js`.
- Automatic deployment through GitHub Actions and GitHub Pages.
- The published version DOI is recorded in `CITATION.cff`; scientific-source DOIs are listed in [docs/scientific-references.md](docs/scientific-references.md).

### Mathematical rendering on GitHub

GitHub renders Markdown mathematics with MathJax. This README uses `$...$` for inline expressions and fenced `math` blocks for display equations. Blank lines surround every display block. Alternative backslash-delimited syntax is avoided for more consistent behavior across Markdown viewers. See the [official GitHub documentation](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/writing-mathematical-expressions).

### Cite the software and Zenodo DOIs

Version **v0.5.0** is archived in Zenodo. To cite this exact release and support reproducibility, use its version-specific DOI: [10.5281/zenodo.25799520](https://doi.org/10.5281/zenodo.25799520). To cite the project without selecting a particular release, use the concept DOI [10.5281/zenodo.25799519](https://doi.org/10.5281/zenodo.25799519), which represents all versions and always resolves to the latest one. The version-specific DOI is also recorded in `CITATION.cff`.

### Author and license

Copyright © 2026 Pedro Sordo Martínez. This project is distributed under the terms of the GNU Affero General Public License, version 3 or later. See `LICENSE`.

“Technosphere in the service of the Biosphere.” — “Peace Is The Way.”

---

## Project metadata

- **Repository:** <https://github.com/amurlaniakea/Fourier-Optics-Bench>
- **GitHub Pages:** <https://amurlaniakea.github.io/Fourier-Optics-Bench/>
- **Author:** Pedro Sordo Martínez · `amurlaniakea@gmail.com`
- **License:** AGPL-3.0-or-later
- **Current release:** v0.5.0
- **Version DOI (v0.5.0):** <https://doi.org/10.5281/zenodo.25799520>
- **Concept DOI (all versions; resolves to latest):** <https://doi.org/10.5281/zenodo.25799519>
