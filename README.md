# lynxaris-site

Sitio público de **Lynxaris — Trade Risk Intelligence** (`lynxaris.com`).

HTML y CSS estáticos, **sin framework y sin build**. Es deliberado: para una página, un
generador solo añade dependencias y fricción, y el HTML plano da el mejor LCP posible —
que es un factor de posicionamiento, no un detalle.

## Estructura

| Archivo | Qué es |
|---|---|
| `index.html` | La página. CSS en línea, sin peticiones externas (ni fuentes, ni CDN, ni analítica) |
| `robots.txt` | Indexación abierta + puntero al sitemap |
| `sitemap.xml` | Una URL. Actualizar `lastmod` al publicar cambios |
| `_redirects` | Redirects de Cloudflare Pages. **Aquí**, no en config de framework |
| `_headers` | Cabeceras de seguridad |

## Despliegue

Cloudflare Pages, cuenta del owner. Coste 0 €.

- Build command: *(ninguno)*
- Build output directory: `/`
- Dominio: `lynxaris.com` (registrado en IONOS, DNS delegado a Cloudflare)

## Reglas de contenido (no negociables)

Heredadas del informe F0 de Central. Este sitio **no publica**:

- Testimonios de clientes. No hay clientes todavía.
- Certificaciones no obtenidas (ISO 27001, SOC 2) ni SLA que no se miden.
- Cifras sin fuente y sin fecha.

Cuando una afirmación sea cierta, entra **con su evidencia enlazada**. Es la misma regla que
el producto aplica a sus propias métricas (`isPresentableMetric`: sin `as_of` + `source` +
`methodology_ref`, no se pinta).

## Accesibilidad

Contraste verificado por cálculo, no a ojo. Todos los pares de texto superan WCAG 2.1 AA
(4.5:1) y los bordes funcionales superan 3:1 (criterio 1.4.11). `prefers-reduced-motion`
respetado.

## Pendiente

- Conectar el repo a Cloudflare Pages y apuntar el DNS.
- P2 del plan: pilares de contenido regulatorio, que es lo que de verdad posiciona.
- Cifra canónica de corredores y chokepoints (medida en BD): hoy la página **no da ninguna
  cifra** precisamente porque hay cuatro versiones en circulación sin conciliar.

Plan completo: `Central/docs/adoptions/sanctionverify/reports/2026-07-30-plan-sitio-publico-lynxaris.md`
