<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- Copyright (C) 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com> -->

# Fourier-Optics-Bench

[![Version DOI v0.6.0](https://zenodo.org/badge/DOI/10.5281/zenodo.25800823.svg)](https://doi.org/10.5281/zenodo.25800823)
[![Concept DOI — all versions](https://zenodo.org/badge/DOI/10.5281/zenodo.25799519.svg)](https://doi.org/10.5281/zenodo.25799519)

**Interactive physical-optics and quantum-optics teaching laboratory** · Diffraction · Fourier optics · Interferometry · Holography · Spectroscopy · Nonlinear optics · Photonic crystals · Quantum states

[Open the live GitHub Pages site](https://amurlaniakea.github.io/Fourier-Optics-Bench/) · [Source code](https://github.com/amurlaniakea/Fourier-Optics-Bench) · [Scientific references](docs/scientific-references.md)

Created by **Pedro Sordo Martínez** (`amurlaniakea`, `amurlaniakea@gmail.com`). Licensed under **AGPL-3.0-or-later**.

---

## Español

### Qué es

Fourier-Optics-Bench es un laboratorio virtual de óptica física para docencia. Reúne experimentos de difracción e interferencia, transformadas de Fourier 1D/2D, propagación de Fresnel, resolución de Rayleigh, interferometría, polarización, holografía digital, espectroscopia con redes y haces Gaussianos, junto con coherencia óptica, interferencia de fotón único, estadística de fotones, generación de segundo armónico, efecto Kerr, cristales fotónicos 1D y estados cuánticos gaussianos y bipartitos. Los controles recalculan modelos educativos en el navegador, sin servicios externos.

### Módulos educativos

- **Rendijas y redes:** rendija simple, doble rendija de Young y redes con número configurable de aberturas.
- **Propagación y Fourier:** comparación Fraunhofer/Fresnel, FFT 2D de aperturas circulares, cuadradas, rectangulares y hexagonales, filtrado espacial 4f.
- **Resolución:** disco de Airy y criterio de Rayleigh para aperturas circulares.
- **Interferometría:** Michelson y Fabry–Pérot con desplazamiento de fase, transmisión resonante, fineza y rango espectral libre.
- **Polarización:** vectores de Jones, placas de cuarto y medio de onda, ley de Malus, parámetros de Stokes y elipse de polarización.
- **Holografía digital:** generación de un holograma sintético fuera de eje, selección de una banda lateral en Fourier y reconstrucción del campo complejo.
- **Espectroscopia:** ecuación de red, dispersión angular, poder de resolución y comparación de dos líneas espectrales próximas.
- **Haces Gaussianos:** cintura, longitud de Rayleigh, divergencia, radio del haz, curvatura del frente de onda y factor de calidad $M^2$.
- **Coherencia óptica:** envolvente de coherencia de primer orden para espectro gaussiano, longitud de coherencia a 1/e y visibilidad con brazos de intensidad desigual.
- **Interferencia de fotón único:** Mach–Zehnder ideal, probabilidades de detección y complementariedad entre distinguibilidad de camino y visibilidad.
- **Estadística de fotones:** distribuciones de Poisson, térmica monomodo y Fock; varianza, factor de Fano y correlación de segundo orden.
- **Óptica no lineal:** generación de segundo armónico con desajuste de fase y respuesta Kerr dependiente de la intensidad.
- **Cristales fotónicos:** estructura dieléctrica 1D, traza de Bloch, bandas permitidas y gaps de transmisión en una pila finita.
- **Estados comprimidos:** elipse de cuadraturas, covarianza, ruido térmico y límite de incertidumbre.
- **Matrices de densidad y entrelazamiento:** estado de Bell mezclado con ruido blanco, pureza, concurrencia, negatividad y criterio PPT.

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


Para un espectro de intensidad gaussiano de ancho FWHM Δλ (aproximación de banda estrecha), la envolvente temporal de coherencia es:

```math
|g^{(1)}(\tau)|=\exp\left[-\frac{(\pi\Delta\nu\,\tau)^2}{4\ln 2}\right],\qquad
\Delta\nu\approx\frac{c\,\Delta\lambda}{\lambda_0^2}.
```

En este laboratorio, la longitud de coherencia se define por $|g^{(1)}|=e^{-1}$: $L_c=2\sqrt{\ln 2}\,c/(\pi\Delta\nu)$. Para dos brazos con relación de intensidades $r=I_2/I_1$, la visibilidad es $V=2\sqrt{r}|g^{(1)}|/(1+r)$.

En el Mach–Zehnder de un fotón con un marcador puro de camino, la probabilidad de salida es $P(D_0)=[1+V\cos\phi]/2$ y $V=\sqrt{1-D^2}$; por tanto, el modelo ideal satura $D^2+V^2=1$.

Para un modo con número medio $\mu$, las distribuciones ideales son Poissoniana $P_n=e^{-\mu}\mu^n/n!$, térmica monomodo $P_n=\mu^n/(1+\mu)^{n+1}$ y de Fock $P_n=\delta_{n,N}$. Sus valores $g^{(2)}(0)$ son, respectivamente, 1, 2 y $1-1/N$ para $N\geq1$.

En generación de segundo armónico (SHG), para ondas planas y bomba no agotada, la intensidad relativa crece con la longitud del cristal y el desajuste de fase:

```math
I_{2\omega}(L)\propto L^2\left[\frac{\sin(\Delta k L/2)}{\Delta k L/2}\right]^2,\qquad \Delta k=k_{2\omega}-2k_\omega.
```

La respuesta Kerr de tercer orden se aproxima por $n(I)=n_0+n_2I$ y produce un cambio de índice $\Delta n=n_2I$ y una fase no lineal $\phi_{NL}=2\pi\Delta n L/\lambda$. El resultado SHG del simulador es una señal relativa, no una eficiencia absoluta de conversión.

Para una pila dieléctrica periódica 1D a incidencia normal, la traza de Bloch de una celda con capas A y B es:

```math
\cos(K\Lambda)=\cos\delta_A\cos\delta_B-\frac{1}{2}\left(\frac{n_A}{n_B}+\frac{n_B}{n_A}\right)\sin\delta_A\sin\delta_B,\qquad \delta_j=\frac{2\pi n_jd_j}{\lambda}.
```

Las bandas permitidas cumplen $|\cos(K\Lambda)|\leq1$; cuando el módulo supera 1 aparecen gaps de Bloch. La transmisión mostrada corresponde a un número finito de celdas y no solo a la clasificación de banda infinita.

Para un estado comprimido térmico monomodo, con varianza de vacío $1/2$, parámetro de compresión $r$ y ángulo $\vartheta$:

```math
V=(\bar n+\tfrac{1}{2})R(\vartheta)\begin{pmatrix}e^{-2r}&0\\0&e^{2r}\end{pmatrix}R^T(\vartheta),\qquad \det V=(\bar n+\tfrac{1}{2})^2\geq\tfrac{1}{4}.
```

Para la mezcla de Bell con ruido blanco $\rho=p|\Phi^+\rangle\langle\Phi^+|+(1-p)I_4/4$, el ejemplo calcula la pureza $\mathrm{Tr}(\rho^2)=(1+3p^2)/4$ y la negatividad $\mathcal{N}=\max[0,(3p-1)/4]$. En esta familia, el estado es entrelazado si $p>1/3$; no es una clasificación de estados bipartitos arbitrarios.

### Alcance y límites

Los módulos de coherencia y óptica cuántica utilizan un espectro gaussiano de banda estrecha y modelos de un solo modo. El marcador de camino se considera puro y el Mach–Zehnder está equilibrado; la estadística térmica es monomodo. No se modelan correlaciones espaciales multimodo, detección imperfecta ni un estado cuántico general. Los modelos son educativos e idealizados. Las simulaciones de difracción y holografía son escalares, monocromáticas y coherentes; las máscaras y transformadas son discretas y de tamaño finito. La holografía reconstruye una única banda lateral sintética, no procesa capturas de cámara ni estima ruido experimental. El espectrómetro asume una red uniforme ideal, incidencia normal y líneas coherentes de igual peso; el criterio $\mathcal{R}=mN$ es el límite teórico clásico. El haz gaussiano usa la aproximación paraxial y un parámetro $M^2$ efectivo. Los módulos de Jones, interferometría y propagación escalar se mantienen como cálculos separados, sin acoplamiento vectorial completo. Los modelos SHG y Kerr usan ondas planas y bomba no agotada para la señal relativa de segundo armónico; no predicen eficiencia absoluta ni incluyen walk-off, absorción o agotamiento. El cristal fotónico es una pila binaria 1D, isotrópica, sin pérdidas y a incidencia normal, sin dispersión material. El estado comprimido es gaussiano y monomodo. La matriz de densidad representa solo una familia específica de mezcla Bell-ruido blanco de dos qubits; no implementa álgebra de estados cuánticos generales.

### Idiomas, accesibilidad y desarrollo

La interfaz incluye español, francés e inglés con selector visible. El tema oscuro está activado por defecto y existe un tema claro. Los gráficos canvas tienen descripciones accesibles.

- HTML5, CSS3 y JavaScript vanilla; cero dependencias de ejecución.
- Pruebas con `node --test tests/*.test.js`.
- Despliegue automático mediante GitHub Actions y GitHub Pages (`.github/workflows/pages.yml`).
- El DOI de la versión publicada está registrado en `CITATION.cff`; los DOI de las fuentes científicas están documentados en [docs/scientific-references.md](docs/scientific-references.md).

### Matemáticas en GitHub

GitHub representa las fórmulas Markdown mediante MathJax. Este README utiliza `$...$` para expresiones en línea y bloques cercados con `math` para ecuaciones destacadas. Se dejan líneas en blanco alrededor de cada bloque y se evita la sintaxis alternativa con delimitadores de barras invertidas, que algunos visores Markdown no procesan de forma uniforme. Consulta la [documentación oficial de GitHub sobre expresiones matemáticas](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/writing-mathematical-expressions).

### Citar el software y DOI de Zenodo

La última versión archivada es **v0.6.0**, publicada el 30 de diciembre de 2026. Para citar exactamente esa entrega, utiliza su DOI: [10.5281/zenodo.25800823](https://doi.org/10.5281/zenodo.25800823). El árbol de código actual se está preparando como **v0.7.0**; su DOI específico se añadirá después de archivar esta versión en Zenodo. Para citar el proyecto sin fijar una versión concreta, utiliza el DOI conceptual [10.5281/zenodo.25799519](https://doi.org/10.5281/zenodo.25799519), que representa todas las versiones y resuelve siempre a la última. La versión anterior **v0.5.0** conserva su DOI histórico: [10.5281/zenodo.25799520](https://doi.org/10.5281/zenodo.25799520). `CITATION.cff` describe actualmente el código fuente v0.7.0; su DOI de versión se añadirá después del archivo en Zenodo.

### Autoría y licencia

Copyright © 2026 Pedro Sordo Martínez. Este proyecto se distribuye bajo los términos de GNU Affero General Public License, versión 3 o posterior. Consulta el archivo `LICENSE`.

«Tecnósfera al servicio de la Biósfera.» — «La Paz Es El Camino.»

---

## Français

### Présentation

Fourier-Optics-Bench est un laboratoire virtuel d’optique physique destiné à l’enseignement. Il rassemble la diffraction et l’interférence, les transformées de Fourier 1D/2D, la propagation de Fresnel, la résolution de Rayleigh, l’interférométrie, la polarisation, l’holographie numérique, la spectroscopie par réseau et les faisceaux gaussiens, la cohérence optique, l’interférence à photon unique, les statistiques de photons, la génération de seconde harmonique, l’effet Kerr, les cristaux photoniques 1D et les états quantiques gaussiens et bipartites. Les paramètres recalculent les modèles pédagogiques dans le navigateur, sans service externe.

### Modules pédagogiques

- **Fentes et réseaux :** fente simple, expérience de Young et réseaux à nombre d’ouvertures réglable.
- **Propagation et Fourier :** comparaison Fraunhofer/Fresnel, FFT 2D d’ouvertures circulaires, carrées, rectangulaires et hexagonales, filtrage spatial 4f.
- **Résolution :** disque d’Airy et critère de Rayleigh pour une ouverture circulaire.
- **Interférométrie :** Michelson et Fabry–Pérot, déphasage, transmission résonante, finesse et intervalle spectral libre.
- **Polarisation :** vecteurs de Jones, lames quart/demi-onde, loi de Malus, paramètres de Stokes et ellipse de polarisation.
- **Holographie numérique :** génération d’un hologramme synthétique hors axe, sélection d’une bande latérale de Fourier et reconstruction du champ complexe.
- **Spectroscopie :** équation du réseau, dispersion angulaire, pouvoir de résolution et comparaison de deux raies proches.
- **Faisceaux gaussiens :** waist, longueur de Rayleigh, divergence, rayon du faisceau, courbure du front d’onde et facteur de qualité $M^2$.
- **Cohérence optique :** enveloppe gaussienne de cohérence du premier ordre, longueur de cohérence à 1/e et visibilité pour des intensités de bras inégales.
- **Interférence à photon unique :** interféromètre de Mach–Zehnder idéal, probabilités de détection et complémentarité entre distinguabilité du chemin et visibilité.
- **Statistiques des photons :** distributions de Poisson, thermique monomode et Fock ; variance, facteur de Fano et corrélation du second ordre.
- **Optique non linéaire :** génération de seconde harmonique avec désaccord de phase et réponse Kerr dépendante de l’intensité.
- **Cristaux photoniques :** structure diélectrique 1D, trace de Bloch, bandes permises et gaps de transmission d’un empilement fini.
- **États comprimés :** ellipse des quadratures, covariance, bruit thermique et limite d’incertitude.
- **Matrices de densité et intrication :** état de Bell mélangé au bruit blanc, pureté, concurrence, négativité et critère PPT.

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


Pour un spectre d’intensité gaussien de largeur FWHM Δλ (approximation à bande étroite), l’enveloppe temporelle de cohérence est :

```math
|g^{(1)}(\tau)|=\exp\left[-\frac{(\pi\Delta\nu\,\tau)^2}{4\ln 2}\right],\qquad
\Delta\nu\approx\frac{c\,\Delta\lambda}{\lambda_0^2}.
```

Dans ce laboratoire, la longueur de cohérence est définie par $|g^{(1)}|=e^{-1}$ : $L_c=2\sqrt{\ln 2}\,c/(\pi\Delta\nu)$. Pour deux bras de rapport d’intensité $r=I_2/I_1$, la visibilité vaut $V=2\sqrt{r}|g^{(1)}|/(1+r)$.

Dans le Mach–Zehnder à photon unique avec marqueur pur du chemin, la probabilité de sortie est $P(D_0)=[1+V\cos\phi]/2$ et $V=\sqrt{1-D^2}$ ; le modèle idéal sature donc $D^2+V^2=1$.

Pour un mode de nombre moyen $\mu$, les distributions idéales sont Poissonienne $P_n=e^{-\mu}\mu^n/n!$, thermique monomode $P_n=\mu^n/(1+\mu)^{n+1}$ et de Fock $P_n=\delta_{n,N}$. Le facteur de Fano est $F=\mathrm{Var}(n)/\mu$ et la corrélation du second ordre à délai nul est $g^{(2)}(0)=\langle n(n-1)\rangle/\mu^2$. Les cas cohérent, thermique et de Fock donnent respectivement $(F,g^{(2)}(0))=(1,1)$, $(\mu+1,2)$ et $(0,1-1/N)$ pour $N\geq1$.

Pour la génération de seconde harmonique (SHG), dans l’approximation d’ondes planes et de pompe non épuisée, l’intensité relative dépend de la longueur du cristal et du désaccord de phase :

```math
I_{2\omega}(L)\propto L^2\left[\frac{\sin(\Delta k L/2)}{\Delta k L/2}\right]^2,\qquad \Delta k=k_{2\omega}-2k_\omega.
```

La réponse Kerr du troisième ordre est approchée par $n(I)=n_0+n_2I$ ; elle produit $\Delta n=n_2I$ et une phase non linéaire $\phi_{NL}=2\pi\Delta n L/\lambda$. Le résultat SHG du simulateur est un signal relatif, pas un rendement absolu de conversion.

Pour un empilement diélectrique périodique 1D à incidence normale, la demi-trace de Bloch d’une cellule composée des couches A et B est :

```math
\cos(K\Lambda)=\cos\delta_A\cos\delta_B-\frac{1}{2}\left(\frac{n_A}{n_B}+\frac{n_B}{n_A}\right)\sin\delta_A\sin\delta_B,\qquad \delta_j=\frac{2\pi n_jd_j}{\lambda}.
```

Les bandes permises vérifient $|\cos(K\Lambda)|\leq1$ ; lorsque le module dépasse 1, des gaps de Bloch apparaissent. La transmission affichée concerne un nombre fini de cellules.

Pour un état comprimé thermique monomode, avec une variance du vide égale à $1/2$, un paramètre de compression $r$ et un angle $\vartheta$ :

```math
V=(\bar n+\tfrac{1}{2})R(\vartheta)\begin{pmatrix}e^{-2r}&0\\0&e^{2r}\end{pmatrix}R^T(\vartheta),\qquad \det V=(\bar n+\tfrac{1}{2})^2\geq\tfrac{1}{4}.
```

Pour le mélange de Bell avec bruit blanc $\rho=p|\Phi^+\rangle\langle\Phi^+|+(1-p)I_4/4$, l’exemple calcule la pureté $\mathrm{Tr}(\rho^2)=(1+3p^2)/4$ et la négativité $\mathcal{N}=\max[0,(3p-1)/4]$. Dans cette famille, l’état est intriqué si $p>1/3$ ; ce critère ne classe pas tous les états bipartites.

### Portée et limites

Les modules de cohérence et d’optique quantique utilisent un spectre gaussien à bande étroite et des modèles monomodes. Le marqueur de chemin est pur et le Mach–Zehnder équilibré ; les statistiques thermiques sont monomodes. Les corrélations spatiales multimodes, la détection imparfaite et les états quantiques généraux ne sont pas modélisés. Les modèles sont idéalisés et pédagogiques. La diffraction et l’holographie sont scalaires, monochromatiques et cohérentes ; les ouvertures et les transformées sont discrètes et de taille finie. L’holographie reconstruit une bande latérale synthétique et ne traite pas de véritables images de caméra. Le spectromètre suppose un réseau uniforme idéal, une incidence normale et deux raies de même poids ; $\mathcal{R}=mN$ est la limite théorique classique. Le faisceau gaussien utilise l’approximation paraxiale et un facteur $M^2$ effectif. Les calculs de Jones, d’interférométrie et de propagation scalaire restent séparés, sans propagation vectorielle couplée complète. Les modèles SHG et Kerr utilisent des ondes planes et une pompe non épuisée pour le signal harmonique relatif ; ils ne prédisent pas un rendement absolu et n’incluent ni walk-off, ni absorption, ni épuisement. Le cristal photonique est un empilement binaire 1D, isotrope, sans pertes et à incidence normale, sans dispersion matérielle. L’état comprimé est gaussien et monomode. La matrice de densité décrit uniquement une famille précise de mélange Bell-bruit blanc à deux qubits ; elle ne traite pas les états quantiques généraux.

### Langues, accessibilité et développement

L’interface est disponible en espagnol, français et anglais. Le thème sombre est activé par défaut et un thème clair est disponible. Les graphiques canvas disposent de descriptions accessibles.

- HTML5, CSS3 et JavaScript vanilla, sans dépendance d’exécution.
- Tests avec `node --test tests/*.test.js`.
- Déploiement automatique par GitHub Actions et GitHub Pages.
- Le DOI de la version publiée est enregistré dans `CITATION.cff` ; les DOI des sources scientifiques sont répertoriés dans [docs/scientific-references.md](docs/scientific-references.md).

### Rendu des mathématiques sur GitHub

GitHub utilise MathJax dans Markdown. Ce README utilise `$...$` pour les expressions en ligne et des blocs de code `math` pour les équations isolées. Des lignes vides entourent chaque bloc. La syntaxe alternative à délimiteurs avec barres obliques inverses est évitée pour une meilleure compatibilité entre lecteurs Markdown. Voir la [documentation officielle GitHub](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/writing-mathematical-expressions).

### Citation du logiciel et DOI Zenodo

La dernière version archivée est **v0.6.0**, publiée le 30 décembre 2026. Pour citer précisément cette livraison, utilisez son DOI : [10.5281/zenodo.25800823](https://doi.org/10.5281/zenodo.25800823). Le code source actuel est en préparation sous **v0.7.0** ; son DOI spécifique sera ajouté après l’archivage de cette version dans Zenodo. Pour citer le projet sans fixer une version particulière, utilisez le DOI conceptuel [10.5281/zenodo.25799519](https://doi.org/10.5281/zenodo.25799519), qui représente toutes les versions et renvoie toujours à la plus récente. La version précédente **v0.5.0** conserve son DOI historique : [10.5281/zenodo.25799520](https://doi.org/10.5281/zenodo.25799520). Le `CITATION.cff` décrit actuellement la source v0.7.0 ; le DOI de cette version sera ajouté après son archivage Zenodo.

### Auteur et licence

Copyright © 2026 Pedro Sordo Martínez. Ce projet est distribué sous les termes de la GNU Affero General Public License, version 3 ou ultérieure. Voir `LICENSE`.

« La technosphère au service de la biosphère. » — « La paix est le chemin. »

---

## English

### Overview

Fourier-Optics-Bench is a virtual physical-optics laboratory for teaching. It combines diffraction and interference, 1D/2D Fourier transforms, Fresnel propagation, Rayleigh resolution, interferometry, polarization, digital holography, grating spectroscopy, Gaussian-beam propagation, optical coherence, single-photon interference, photon statistics, second-harmonic generation, the Kerr effect, 1D photonic crystals, and Gaussian and bipartite quantum states. Controls recalculate teaching models in the browser without external services.

### Teaching modules

- **Slits and gratings:** single slit, Young double slit, and arrays with a configurable number of apertures.
- **Propagation and Fourier optics:** Fraunhofer/Fresnel comparison, 2D FFTs of circular, square, rectangular and hexagonal apertures, and 4f spatial filtering.
- **Resolution:** Airy disk and Rayleigh criterion for circular pupils.
- **Interferometry:** Michelson and Fabry–Pérot models with phase displacement, resonant transmission, finesse, and free spectral range.
- **Polarization:** Jones vectors, quarter-/half-wave plates, Malus’ law, Stokes parameters, and polarization ellipse.
- **Digital holography:** synthetic off-axis hologram recording, Fourier-sideband selection, and complex-field reconstruction.
- **Spectroscopy:** grating equation, angular dispersion, resolving power, and comparison of two nearby spectral lines.
- **Gaussian beams:** waist, Rayleigh range, divergence, beam radius, wavefront curvature, and beam-quality factor $M^2$.
- **Optical coherence:** first-order Gaussian coherence envelope, 1/e coherence length, and visibility for unequal arm intensities.
- **Single-photon interference:** ideal Mach–Zehnder interferometer, detector probabilities, and the complementarity of path distinguishability and visibility.
- **Photon statistics:** Poissonian, single-mode thermal, and Fock distributions; variance, Fano factor, and second-order correlation.
- **Nonlinear optics:** phase-matched second-harmonic generation and intensity-dependent Kerr response.
- **Photonic crystals:** 1D dielectric multilayers, Bloch trace, allowed bands, and finite-stack transmission gaps.
- **Squeezed states:** quadrature ellipse, covariance matrix, thermal noise, and uncertainty bound.
- **Density matrices and entanglement:** Bell state mixed with white noise, purity, concurrence, negativity, and the PPT criterion.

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


For a Gaussian spectral-intensity profile with FWHM bandwidth Δλ (narrow-band approximation), the temporal coherence envelope is:

```math
|g^{(1)}(\tau)|=\exp\left[-\frac{(\pi\Delta\nu\,\tau)^2}{4\ln 2}\right],\qquad
\Delta\nu\approx\frac{c\,\Delta\lambda}{\lambda_0^2}.
```

This laboratory defines coherence length at $|g^{(1)}|=e^{-1}$: $L_c=2\sqrt{\ln 2}\,c/(\pi\Delta\nu)$. For two arms with intensity ratio $r=I_2/I_1$, visibility is $V=2\sqrt{r}|g^{(1)}|/(1+r)$.

For a single-photon Mach–Zehnder interferometer with a pure path marker, the output probability is $P(D_0)=[1+V\cos\phi]/2$ and $V=\sqrt{1-D^2}$; the ideal model therefore saturates $D^2+V^2=1$.

For one mode with mean photon number $\mu$, the ideal distributions are Poissonian $P_n=e^{-\mu}\mu^n/n!$, single-mode thermal $P_n=\mu^n/(1+\mu)^{n+1}$, and Fock $P_n=\delta_{n,N}$. The Fano factor is $F=\mathrm{Var}(n)/\mu$ and the zero-delay second-order correlation is $g^{(2)}(0)=\langle n(n-1)\rangle/\mu^2$. The coherent, thermal and Fock cases have $(F,g^{(2)}(0))=(1,1)$, $(\mu+1,2)$ and $(0,1-1/N)$, respectively, for $N\geq1$.

For second-harmonic generation (SHG), in the plane-wave, undepleted-pump approximation, the relative intensity depends on crystal length and phase mismatch:

```math
I_{2\omega}(L)\propto L^2\left[\frac{\sin(\Delta k L/2)}{\Delta k L/2}\right]^2,\qquad \Delta k=k_{2\omega}-2k_\omega.
```

The third-order Kerr response is approximated by $n(I)=n_0+n_2I$, giving an index change $\Delta n=n_2I$ and nonlinear phase $\phi_{NL}=2\pi\Delta n L/\lambda$. The simulator’s SHG output is a relative signal proxy, not an absolute conversion efficiency.

For a periodic 1D dielectric stack at normal incidence, the Bloch half-trace of one A/B unit cell is:

```math
\cos(K\Lambda)=\cos\delta_A\cos\delta_B-\frac{1}{2}\left(\frac{n_A}{n_B}+\frac{n_B}{n_A}\right)\sin\delta_A\sin\delta_B,\qquad \delta_j=\frac{2\pi n_jd_j}{\lambda}.
```

Allowed bands satisfy $|\cos(K\Lambda)|\leq1$; gaps occur where its magnitude exceeds 1. The displayed transmission is for a finite number of unit cells, not only the infinite-crystal band classification.

For a single-mode squeezed thermal state, using vacuum quadrature variance $1/2$, squeeze parameter $r$, and rotation angle $\vartheta$:

```math
V=(\bar n+\tfrac{1}{2})R(\vartheta)\begin{pmatrix}e^{-2r}&0\\0&e^{2r}\end{pmatrix}R^T(\vartheta),\qquad \det V=(\bar n+\tfrac{1}{2})^2\geq\tfrac{1}{4}.
```

For the Bell state mixed with white noise, $\rho=p|\Phi^+\rangle\langle\Phi^+|+(1-p)I_4/4$, the example calculates purity $\mathrm{Tr}(\rho^2)=(1+3p^2)/4$ and negativity $\mathcal{N}=\max[0,(3p-1)/4]$. Within this family, the state is entangled for $p>1/3$; this is not a general classifier for arbitrary bipartite states.


### Scope and limitations

The coherence and quantum-optics modules use a narrow-band Gaussian spectrum and single-mode state models. The path marker is pure and the Mach–Zehnder is balanced; thermal statistics are single-mode. Multimode spatial correlations, imperfect detection and general quantum states are not modelled. These are idealized teaching models. Diffraction and holography are scalar, monochromatic and coherent; apertures and transforms are discretely sampled and finite. The holography module reconstructs a synthetic sideband rather than processing camera captures. The spectrometer assumes an ideal uniform grating, normal incidence and two equal-weight lines; $\mathcal{R}=mN$ is the classical theoretical limit. Gaussian propagation uses the paraxial approximation and an effective $M^2$ factor. Jones, interferometry and scalar propagation remain separate calculations; there is no fully coupled vector Maxwell solver. The SHG and Kerr models use plane waves and an undepleted pump for the relative second-harmonic signal; they do not predict absolute conversion efficiency and omit walk-off, absorption, and pump depletion. The photonic crystal is a lossless, isotropic 1D binary stack at normal incidence, without material dispersion. The squeezed state is a single-mode Gaussian model. The density matrix represents one specific two-qubit Bell-white-noise family; it is not a general quantum-state engine.

### Languages, accessibility and development

The interface is available in Spanish, French and English. Dark mode is enabled by default, with a light theme available. Canvas plots include accessible descriptions.

- HTML5, CSS3, and vanilla JavaScript; no runtime dependencies.
- Tests run with `node --test tests/*.test.js`.
- Automatic deployment through GitHub Actions and GitHub Pages.
- The published version DOI is recorded in `CITATION.cff`; scientific-source DOIs are listed in [docs/scientific-references.md](docs/scientific-references.md).

### Mathematical rendering on GitHub

GitHub renders Markdown mathematics with MathJax. This README uses `$...$` for inline expressions and fenced `math` blocks for display equations. Blank lines surround every display block. Alternative backslash-delimited syntax is avoided for more consistent behavior across Markdown viewers. See the [official GitHub documentation](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/writing-mathematical-expressions).

### Cite the software and Zenodo DOIs

The latest archived release is **v0.6.0**, published on 30 December 2026. To cite that exact release, use its version-specific DOI: [10.5281/zenodo.25800823](https://doi.org/10.5281/zenodo.25800823). The current source tree is being prepared as **v0.7.0**; its version-specific DOI will be added after this version is archived in Zenodo. To cite the project without selecting a particular release, use the concept DOI [10.5281/zenodo.25799519](https://doi.org/10.5281/zenodo.25799519), which represents all versions and always resolves to the latest one. The previous **v0.5.0** release retains its historical DOI: [10.5281/zenodo.25799520](https://doi.org/10.5281/zenodo.25799520). The current `CITATION.cff` describes source version v0.7.0; its version DOI will be added after Zenodo archival.

### Author and license

Copyright © 2026 Pedro Sordo Martínez. This project is distributed under the terms of the GNU Affero General Public License, version 3 or later. See `LICENSE`.

“Technosphere in the service of the Biosphere.” — “Peace Is The Way.”

---

## Project metadata

- **Repository:** <https://github.com/amurlaniakea/Fourier-Optics-Bench>
- **GitHub Pages:** <https://amurlaniakea.github.io/Fourier-Optics-Bench/>
- **Author:** Pedro Sordo Martínez · `amurlaniakea@gmail.com`
- **License:** AGPL-3.0-or-later
- **Current source version:** v0.7.0 (release candidate)
- **Latest archived release:** v0.6.0
- **Version DOI (latest archived v0.6.0):** <https://doi.org/10.5281/zenodo.25800823>
- **v0.7.0 DOI:** pending Zenodo archival
- **Previous version DOI (v0.5.0):** <https://doi.org/10.5281/zenodo.25799520>
- **Concept DOI (all versions; resolves to latest):** <https://doi.org/10.5281/zenodo.25799519>
