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
| `assets/space-grotesk-subset.woff2` | Tipografía de titular, self-hosted (SIL OFL 1.1, licencia junto al archivo) |
| `assets/og-image.png` | Tarjeta 1200×630 para LinkedIn y compartidos |
| `_og-source.html` | **Fuente reproducible** de la og:image. `noindex` + `Disallow` |
| `robots.txt` · `sitemap.xml` | Indexación + puntero al sitemap. Actualizar `lastmod` al publicar |
| `_redirects` | Redirects de Cloudflare Pages (incluye `www` → apex). **Aquí**, no en config de framework |
| `_headers` | Cabeceras de seguridad, CSP y HSTS |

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
