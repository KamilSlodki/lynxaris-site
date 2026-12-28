# lynxaris-site

Sitio público de **Lynxaris — Trade Risk Intelligence** (`lynxaris.com`).

HTML y CSS estáticos, **sin framework y sin build**. Es deliberado: para un sitio de cinco
páginas, un generador solo añade dependencias y fricción, y el HTML plano da el mejor LCP posible
— que es un factor de posicionamiento, no un detalle.

**Es la superficie canónica del dominio** (ADR-0069 del proyecto). La aplicación Next.js vivirá en
`app.lynxaris.com` con `noindex` hasta su lanzamiento; hasta entonces, este repositorio es lo
único que se indexa bajo la marca.

## Estructura

| Archivo | Qué es |
|---|---|
| `index.html` | La home. Incluye la pieza del corredor como SVG en línea |
| `about.html` · `security.html` · `privacy.html` · `terms.html` | Institucionales. Cloudflare Pages las sirve sin extensión (`/about`) |
| `404.html` | Página de error. Pages la sirve con **código 404 real** |
| `assets/site.css` | Todo el CSS. En archivo, no en línea: permite CSP sin `'unsafe-inline'` y se cachea |
| `assets/globe.js` | El globo del **hero**, a sangre. JS vanilla, sin build, mismo origen (la CSP no admite `'unsafe-inline'`) |
| `assets/land-110m.json` | Geometría de costa del globo (62 KB, Natural Earth 1:110m, dominio público) |
| `assets/land-dots-110m.json` | Retícula de 2.960 puntos de tierra muestreada sobre esa misma costa (26 KB). Generada por `scripts/globe/build-land-dots.mjs` en el repo de la aplicación |
| `assets/lynxaris-wordmark.png` | Wordmark, tinta blanca, 1110×128 (11 KB: el RGB es constante, solo el alfa lleva información) |
| `assets/space-grotesk-subset.woff2` | Tipografía de titular, self-hosted (SIL OFL 1.1, licencia junto al archivo) |
| `assets/og-image.png` | Tarjeta 1200×630 para LinkedIn y compartidos |
| `_og-source.html` | **Fuente reproducible** de la og:image. `noindex` + `Disallow` |
| `robots.txt` · `sitemap.xml` | Indexación + puntero al sitemap. Actualizar `lastmod` al publicar |
| `_redirects` | Redirects de Cloudflare Pages (incluye `www` → apex). **Aquí**, no en config de framework |
| `_headers` | Cabeceras de seguridad, CSP y HSTS |

## Medición y datos de campo

Hasta el 2026-09-04 este sitio se medía en laboratorio y se llamaba «p75» al
resultado. Un p75 es un percentil de una población de visitantes; una corrida en
el portátil de quien programa no lo es. Hoy hay dos escalones:

| Herramienta (repo de la app) | Qué mide | Qué NO es |
|---|---|---|
| `scripts/perf/field-vitals.mjs` | LCP, INP, CLS y TTFB **contra este dominio**: DNS, TLS, CDN y HTML reales | No es RUM: sigue siendo una máquina, no una población |
| `scripts/perf/check-field-beacon.mjs` | Si hay analítica de campo activa, y si la CSP tiene permisos sin usar | — |

Medido el 2026-09-04 contra `lynxaris.com`, móvil 390×844:

| | sin freno | CPU ×4 |
|---|---|---|
| TTFB | 71 ms | 58 ms |
| LCP | 240 ms | 584 ms |
| INP | 32 ms | 24 ms |
| CLS | 0 | 0 |

Presupuestos del estudio externo (más estrictos que los «buenos» de Google a
propósito): LCP ≤ 2.000 ms · INP ≤ 150 ms · CLS ≤ 0,05 · TTFB ≤ 500 ms. **Todos
se cumplen con margen, también frenado.**

> ⚠️ La primera versión del medidor daba TTFB 2.918 ms y LCP 3.192 ms contra un
> sitio que con `curl` responde en 130 ms. La causa era la primera resolución DNS
> de un contexto nuevo de Chromium en esa máquina (~2 s), el mismo DNS
> intermitente que hace fallar a veces el runbook de Central. El script calienta
> antes de medir y ahora imprime el desglose DNS/TCP/espera, para que un TTFB
> alto se pueda atribuir en vez de culpar al servidor.

### Medición propia sin cookies (15/12/2026)

Decisión del owner (opción A, alineada con S-02 de Central: sin cookies y sin banner): `assets/lyx-analytics.js`
manda por `sendBeacon` (texto, sin comprobación CORS previa) cada página vista y cada clic en un enlace o
botón a `https://api.lynxaris.com/v1/analytics/events` (por eso `connect-src` incluye `api.lynxaris.com`).
Nada se guarda en el navegador; el servidor no guarda la IP (resumen diario con sal que se borra a los dos
días), ni nada de bots, ni de quien manda GPC/DNT; 13 meses de retención. Clics: `data-track` del elemento
(`cta-*` para las llamadas a la acción), `nav-<ancla>`, `link:<ruta>`, `out:<dominio>` o `mailto`. Lo ve el
superadmin en `https://app.lynxaris.com/app/admin/analytics`. Código del servidor:
`Sanctionverify/sanctionverify-api/services/web_analytics.py`. `/privacy` lo describe tal cual: si cambia lo que
se mide, cambia la política en el mismo commit (lección LEG-06 de SelloQR).

### El permiso de CSP de Cloudflare Insights: en uso desde que se activó la medición

`_headers` autoriza `https://static.cloudflareinsights.com` en `script-src` y
`https://cloudflareinsights.com` en `connect-src`. Hasta el 07/12/2026 este README lo daba por
no usado. **Se usa**: Cloudflare inyecta en el edge `beacon.min.js` (comprobado el 07/12 cargando
`https://lynxaris.com/` en un navegador; con `curl` no aparece, porque la inyección no llega a
todo cliente). No está en el HTML de este repositorio.

Consecuencia: `privacy.html` nombra esa excepción a «todo se sirve desde este dominio». Si la
medición se apaga en el panel de Cloudflare, retirar el permiso de `_headers` y la frase.

> El comentario que explica esto vivió unos minutos dentro de `_headers` y se
> sacó a propósito: un error de parseo en ese fichero deja el sitio **sin CSP y
> sin HSTS**, y aquí ya hubo un incidente por editarlo (la regla `www → apex`
> con host absoluto tumbó el enrutado y devolvió 500 en toda ruta inexistente).
> La documentación va donde no puede romper producción.

## Despliegue

Cloudflare Pages, cuenta del owner. Coste 0 €.

- Build command: *(ninguno)*
- Build output directory: `/`
- Dominio: `lynxaris.com` + `www` (registrado en IONOS, DNS delegado a Cloudflare)
- Permisos de GitHub de Cloudflare: **acotados a este repositorio**. Si la pantalla de conexión
  ofrece otros repos preseleccionados, quitarlos — daría escritura sobre código y despliegues
  ajenos.

## Verificación (obligatoria antes y después de publicar)

```bash
bash Central/scripts/verify-lynxaris-site.sh          # producción
bash Central/scripts/verify-lynxaris-site.sh lynxaris-site.pages.dev   # preview
```

31 comprobaciones, exit 0/1. Cubre disponibilidad, cabeceras, SEO técnico, el contrato de
veracidad F0, peso y DNS. **Ningún cambio se publica con el script en rojo.**

## La pieza del corredor

El SVG del hero **no está dibujado a mano**: se deriva de los datos reales del producto.

- **Costa**: Natural Earth 1:110m (dominio público), el mismo fichero que usa el globo de la
  aplicación, recortado a la ventana con clipping de polígono.
- **Chokepoints**: los **9 canónicos**, con las coordenadas verificadas tras la corrección de
  Suez y Bab el-Mandeb del 2026-07-30.
- **Ruta**: interpolación *great-circle*, la misma que aplica el motor en producción. Los
  waypoints intermedios existen para que la línea dibujada se quede en agua navegable: una ruta
  marítima que cruza Francia destruye la credibilidad del único gráfico de la página.
- **Lo ilustrativo es el ESTADO**, no la geografía, y se declara en un chip visible. Es el mismo
  contrato de honestidad que rige el globo de la aplicación.

## El mapa de la red (`assets/network.svg`, 04/12)

**Generado, no dibujado**: `Sanctionverify/scripts/geo/build_site_network.py` lee los corredores del
producto (`get_all_corridors` + `build_geojson_linestring`, lo que sirve `/v1/routes/corridors`), los nueve
chokepoints canónicos y la tierra de `land-dots-110m.json`, en proyección Equal Earth. El trazado por pasos
reales (`reference`, ADR-0083) va sólido; la aproximación entre nodos (`strategic`), más tenue, y la leyenda
lo dice. **No pinta estado**. Debajo, la misma red como texto (`<details>`), generada de los mismos datos.

**Variante móvil (07/12)**: el mismo generador escribe `assets/network-mobile.svg`, que se sirve por
debajo de 700 px (`<picture>`). Trazos más gruesos y, en cada estrecho, su **número** en lugar del nombre:
a 390 px los nombres quedaban en 3,4 px; el número queda en ~12. La lista de estrechos de la página va en
el mismo orden (`CHOKEPOINT_COORDS`) y enseña el número solo en pantalla estrecha. Si cambia el orden de
los estrechos en el producto, hay que reordenar la lista: el generador imprime el orden al terminar.
Regenerar tras cambiar corredores:

```bash
cd Sanctionverify/sanctionverify-api
PYTHONPATH=. ../venv/Scripts/python.exe ../scripts/geo/build_site_network.py C:/Proyectos/github/lynxaris-site
```

## El globo (hoy en el hero; la sección Reach se retiró el 04/12)

Portado del hero de la aplicación (`sanctionverify-frontend/lib/globe/projection.ts` +
`components/landing/HeroGlobe.tsx`) a JS vanilla. **No se importa el componente React**: este
sitio no tiene build, no llama a terceros y su CSP no admite `'unsafe-inline'`.

- **El hero no se toca.** La pieza del corredor sigue siendo la primera lectura: responde al H1
  («decide y muestra por qué») mejor que un planeta, que dice «somos globales». El globo entra
  donde un planeta sí dice algo: el alcance.
- **Tinta**: los tokens de `site.css`, no la paleta navy de la app. `--accent` **no aparece**:
  D4 lo reserva para marca, enlaces y foco.
- **No pinta estado de ningún corredor.** Un estado sin fecha ni fuente no se publica. Y
  **enumera en vez de contar**, para no romper el guard «sin cifra de corredores/chokepoints».
- **Rendimiento**: presupuesto de rasterizado por área (ADR-0068 del proyecto), bucle parado
  fuera de viewport, con la pestaña oculta, en táctil y con `prefers-reduced-motion`.

**Verificación por efecto** (las promesas de arriba son comportamiento, no código legible):

```bash
# desde sanctionverify-frontend/ — el arnés vive ahí porque ESM resuelve los
# imports desde la carpeta del fichero y este repo no tiene node_modules
(cd ../../github/lynxaris-site && python -m http.server 8099) &
node tests/e2e/verify-lynxaris-globe.mjs      # 5/5, exit 0
```

## Reglas de contenido (no negociables)

Heredadas del informe F0 de Central. Este sitio **no publica**:

- Testimonios de clientes. No hay clientes todavía.
- Certificaciones no obtenidas (ISO 27001, SOC 2) ni SLA que no se miden.
- Cifras sin fuente y sin fecha.
- **Cifras de escala que el lector no pueda verificar desde la propia página.** El proyecto sabe
  que son 26 corredores y 9 chokepoints, y aun así el sitio **enumera** en lugar de contar: los 9
  chokepoints con su coordenada y las 24 fuentes con su licencia y su enlace oficial. Comunica lo
  mismo y es comprobable.

Cuando una afirmación sea cierta, entra **con su evidencia enlazada**. Es la misma regla que el
producto aplica a sus propias métricas (`isPresentableMetric`: sin `as_of` + `source` +
`methodology_ref`, no se pinta).

## Accesibilidad

Contraste verificado **por cálculo, no a ojo**: todos los pares de texto superan WCAG 2.1 AA
(4.5:1) y los bordes funcionales superan 3:1 (criterio 1.4.11). Los tres colores de estado dan
7,91:1 (clear), 10,24:1 (review) y 6,61:1 (risk) sobre el fondo. El estado se codifica de forma
**redundante** —forma, etiqueta y color— así que la pieza funciona impresa en blanco y negro.
`prefers-reduced-motion` respetado; skip-link en todas las páginas.

## Pendiente

- Pilares de contenido regulatorio (SEO-3): los 4 hubs. Es lo que de verdad posiciona.
- HSTS con `max-age` largo una vez confirmado el corto (hoy 1 día, deliberadamente reversible).
- Workflow de CI del propio repo (LYX-T0-01): hoy se publica sin ningún gate automático.

Plan y doctrina: `Central/docs/adoptions/sanctionverify/reports/` —
`2026-07-30-plan-sitio-publico-lynxaris.md`, `2026-08-04-estudio-elevacion-premium-sitio-lynxaris.md`
(Parte II, D1–D11), `2026-08-27-manual-seo-operativo-lynxaris.md` y el runbook de verificación.

## Rama `direccion-d` (28/12/2026) — sin publicar

Nueva portada (propuesta D aprobada por el owner) y sección Intelligence. `index.html`, `assets/d.css`, `assets/d.js`,
`assets/img/map-*-land.svg` e `intelligence/*.html` son **generados**: no editarlos a mano. El generador vive fuera del repositorio,
en `C:\Proyectos\Lynxaris-archivo\borradores\propuestas-web-2026-12-28\` (`build_d.py <raíz del repo>`, `build_intel.py`, `d.src.css`,
`d.js`; vista previa con `node serve.mjs <raíz del repo> 8794`).

Antes de fusionar en `main` (que publica):
- Releer el aviso de USTR de la pieza del arancel (número del Federal Register, lectura de «net of MFN», partidas a 8–10 dígitos).
- Las páginas interiores (`technology`, `trust`, `security`, `about`, `privacy`, `terms`) siguen con `lx.css` y la cabecera anterior.
- La portada no publica cifra de corredores (decisión D2 abierta) y debe pesar menos de 60 KB.
- `bash /c/Proyectos/Central/scripts/verify-lynxaris-site.sh` contra la vista previa y contra producción.
