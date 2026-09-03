/* Lynxaris - globo de alcance (canvas 2D, motor propio).
 *
 * QUE ES: la seccion "Reach" del sitio publico. Portado del hero de la
 * aplicacion (sanctionverify-frontend/lib/globe/projection.ts +
 * components/landing/HeroGlobe.tsx), que a su vez existe porque acoplar la
 * portada al mapa operativo era mala idea: maplibre esta clavado en 4.7.1 y su
 * proyeccion de globo llego despues.
 *
 * POR QUE UN PORTE Y NO UN BUNDLE: este sitio no tiene build ni peticiones a
 * terceros, y su CSP no admite 'unsafe-inline'. Un fichero JS propio servido
 * desde el mismo origen cumple las tres cosas; importar el componente React no
 * cumple ninguna.
 *
 * HONESTIDAD (mismo contrato que la pieza del corredor): la GEOMETRIA es real
 * -costa Natural Earth 1:110m de dominio publico, coordenadas canonicas de los
 * chokepoints que usa el producto, rutas great-circle igual que
 * services/geo_interpolation.py-. Lo ilustrativo es QUE rutas se dibujan, y se
 * declara en el chip. Aqui NO se pinta estado de ningun corredor: un estado sin
 * fecha ni fuente no se publica.
 *
 * TINTA: los colores son los tokens de site.css, no los del hero de la app
 * (que esta calibrado sobre navy). El acento --accent NO aparece: la regla D4
 * lo reserva para marca, enlaces y foco, y un globo decorativo no es ninguna de
 * las tres.
 *
 * PRESUPUESTO: la geometria (62 KB) se descarga SOLO cuando la seccion se
 * acerca al viewport. Quien no baja no la paga. El bucle se para fuera de
 * pantalla, con la pestana oculta, con prefers-reduced-motion y en tactil.
 */
(function () {
  'use strict';

  var canvas = document.getElementById('reach-globe');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var D2R = Math.PI / 180;

  /* ------------------------------------------------------------------ datos */

  /* Los 9 chokepoints canonicos. Mismas coordenadas que models/chokepoint.py
   * tras la correccion de Suez y Bab el-Mandeb del 2026-07-30 (Suez estaba en
   * El Cairo, ~120 km). Se enumeran por nombre en el HTML; aqui solo posicion.
   * No se publican CIFRAS de corredores ni de chokepoints: la conciliacion D2
   * sigue abierta y el guard del runbook la vigila. */
  var CHOKEPOINTS = [
    { lon: 1.5, lat: 51.0 },      // Dover
    { lon: -5.3, lat: 35.9 },     // Gibraltar
    { lon: 29.0667, lat: 41.1167 }, // Bosforo
    { lon: 32.35, lat: 30.5 },    // Suez
    { lon: 43.33, lat: 12.58 },   // Bab el-Mandeb
    { lon: 56.25, lat: 26.5667 }, // Ormuz
    { lon: 101.8333, lat: 2.4 },  // Malaca
    { lon: -79.68, lat: 9.08 },   // Panama
    { lon: 18.5, lat: -34.4 }     // Cabo de Buena Esperanza
  ];

  /* Rutas ILUSTRATIVAS entre puertos reales. El motor interpola great-circle
   * entre waypoints, que es como el producto calcula la geometria de un
   * corredor: una linea recta en una esfera es una mentira cartografica. */
  var ROUTES = [
    { kind: 'trade', points: [[4.48,51.92],[-5.3,35.9],[32.35,30.5],[43.33,12.58],[80,6],[101.83,2.4],[121.47,31.23]] },
    { kind: 'alt',   points: [[4.48,51.92],[-5.3,35.9],[-17,14],[18.5,-34.4],[55,-12],[80,6],[101.83,2.4],[121.47,31.23]] },
    { kind: 'trade', points: [[4.48,51.92],[-30,48],[-74,40.7]] },
    { kind: 'trade', points: [[121.47,31.23],[160,40],[-155,35],[-118.2,33.7]] },
    { kind: 'trade', points: [[55.06,25.01],[56.25,26.57],[65,20],[101.83,2.4]] }
  ];

  /* Tokens de site.css. Si cambian alli, cambian aqui: el globo tiene que ser
   * hermano de la pieza del corredor, no un injerto de otra paleta. */
  var INK = {
    sphereTop: '#12333a',       /* --raise-2 */
    sphereMid: '#0d262c',       /* --raise   */
    sphereBottom: '#061418',
    halo: 'rgba(58,125,140,.16)', /* --line-2, atmosfera */
    limb: '#3a7d8c',            /* --line-2, borde funcional */
    graticule: 'rgba(32,70,79,.55)', /* --line al 55%, igual que .corridor .grat */
    land: '#12373f',            /* identico a .corridor .land */
    landStroke: '#33697a',
    landDot: '93, 168, 186',    /* punteado: la opacidad la pone la profundidad */
    landDotStroke: 'rgba(51, 105, 122, 0.42)',
    routeHalo: 'rgba(58,125,140,.28)', /* identico a .corridor .halo */
    route: '#b3c9ce',           /* --text-2, igual que .corridor .route */
    node: '#8aa5ac'             /* --text-3, igual que .corridor .n-way */
  };

  /* --------------------------------------------------------- matematica pura */

  /* Ortografica. Devuelve null en la cara oculta (con margen para no cortar
   * las lineas justo en el limbo). */
  function project(lon, lat, cam) {
    var l = (lon - cam.lon) * D2R, f = lat * D2R, f0 = cam.lat * D2R;
    var cosf = Math.cos(f);
    var z = Math.sin(f0) * Math.sin(f) + Math.cos(f0) * cosf * Math.cos(l);
    if (z < -0.02) return null;
    return {
      x: cam.radius * cosf * Math.sin(l),
      y: -(cam.radius * (Math.cos(f0) * Math.sin(f) - Math.sin(f0) * cosf * Math.cos(l))),
      /* z = coseno del angulo con el eje de camara. Lo usa el punteado para
       * apagar y encoger los puntos hacia el limbo. Esta funcion NO lo
       * devolvia, y como en JavaScript `undefined < 0.62` es false y
       * `0.75 + 0.95 * undefined` es NaN, los puntos se dibujaban con radio NaN
       * — que el canvas ignora EN SILENCIO. El globo salia sin un solo punto y
       * sin un solo error en consola. */
      z: z
    };
  }

  /* Interpolacion great-circle (slerp). Misma geometria que
   * services/geo_interpolation.py en el backend. */
  function greatCircle(a, b, t) {
    var l1 = a[0] * D2R, f1 = a[1] * D2R, l2 = b[0] * D2R, f2 = b[1] * D2R;
    var d = 2 * Math.asin(Math.sqrt(
      Math.pow(Math.sin((f2 - f1) / 2), 2) +
      Math.cos(f1) * Math.cos(f2) * Math.pow(Math.sin((l2 - l1) / 2), 2)));
    if (d < 1e-9) return [a[0], a[1]];
    var A = Math.sin((1 - t) * d) / Math.sin(d), B = Math.sin(t * d) / Math.sin(d);
    var x = A * Math.cos(f1) * Math.cos(l1) + B * Math.cos(f2) * Math.cos(l2);
    var y = A * Math.cos(f1) * Math.sin(l1) + B * Math.cos(f2) * Math.sin(l2);
    var z = A * Math.sin(f1) + B * Math.sin(f2);
    return [Math.atan2(y, x) / D2R, Math.atan2(z, Math.sqrt(x * x + y * y)) / D2R];
  }

  /* PRESUPUESTO DE RASTERIZADO (ADR-0068 del proyecto, medido en Chromium):
   * el coste de un globo animado NO es el JavaScript -proyectar 5.613 puntos
   * cuesta 0,09 ms- sino el AREA del canvas que hay que rasterizar y subir al
   * compositor en cada frame. 1,3 Mpx daban 64% de frames con tiron; con
   * presupuesto, 3,6%. Se prefiere un tope de PIXELES a uno de devicePixelRatio
   * porque al compositor le da igual el DPR: le importan los pixeles. */
  var PIXEL_BUDGET = 900000, MIN_SCALE = 0.6;
  function renderScale(w, h, dpr) {
    var css = w * h;
    if (!isFinite(css) || css <= 0) return 1;
    var d = Math.min(Math.max(isFinite(dpr) && dpr > 0 ? dpr : 1, 0.5), 2);
    return css * d * d <= PIXEL_BUDGET ? d : Math.max(Math.sqrt(PIXEL_BUDGET / css), MIN_SCALE);
  }

  /* ------------------------------------------------------------------ estado */

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(pointer: coarse)').matches;
  var still = reduced || coarse;   /* fotograma fijo: ni bucle ni deriva */

  var rings = null;                /* costa, cuando llegue */
  var dots = null;                 /* puntos de tierra, cuando lleguen */
  var visible = false;
  var raf = 0;
  var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
  var scale = 1;

  /* Sondeo de la maquina real. El canvas 2D es DIFERIDO: medir con
   * performance.now() alrededor de draw() mide construir los comandos, no
   * ejecutarlos (5,4 ms medidos con el frame real en 100 ms). Lo unico honesto
   * es el intervalo entre fotogramas PRESENTADOS. */
  var probe = [], prevTs = 0, tier = 'animate', tierDone = false;
  function decideTier() {
    probe.sort(function (a, b) { return a - b; });
    var med = probe[Math.floor(probe.length / 2)];
    tier = med > 50 ? 'still' : (med > 22.2 ? 'throttle' : 'animate');
    tierDone = true;
    if (tier === 'still') stop();
  }

  var routePts = ROUTES.map(function (r) {
    var pts = [];
    for (var s = 0; s < r.points.length - 1; s++) {
      for (var i = 0; i <= 32; i++) pts.push(greatCircle(r.points[s], r.points[s + 1], i / 32));
    }
    return { kind: r.kind, pts: pts };
  });

  /* ----------------------------------------------------------------- dibujo */

  function path(pts, cam, cx, cy) {
    var started = false;
    for (var i = 0; i < pts.length; i++) {
      var p = project(pts[i][0], pts[i][1], cam);
      if (!p) { started = false; continue; }
      if (started) ctx.lineTo(cx + p.x, cy + p.y);
      else { ctx.moveTo(cx + p.x, cy + p.y); started = true; }
    }
  }

  function ring(flat, cam, cx, cy) {
    var started = false;
    for (var k = 0; k < flat.length; k += 2) {
      var p = project(flat[k], flat[k + 1], cam);
      if (!p) { started = false; continue; }
      if (started) ctx.lineTo(cx + p.x, cy + p.y);
      else { ctx.moveTo(cx + p.x, cy + p.y); started = true; }
    }
  }

  function draw(now) {
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    var time = (now - t0) / 1000;
    var cam = { lon: 34 + (still ? 0 : time * 1.6), lat: 16, radius: Math.min(w, h) * 0.46 };
    var cx = w * 0.5, cy = h * 0.5;

    ctx.clearRect(0, 0, w, h);

    /* Atmosfera: separa la esfera del fondo. Sin ella el globo se funde con la
     * pagina -pasó en la app: 6.974 px pintados y aun asi imperceptible. */
    var glow = ctx.createRadialGradient(cx, cy, cam.radius * 0.94, cx, cy, cam.radius * 1.22);
    glow.addColorStop(0, INK.halo);
    glow.addColorStop(1, 'rgba(58,125,140,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, cam.radius * 1.22, 0, Math.PI * 2); ctx.fill();

    var sph = ctx.createRadialGradient(
      cx - cam.radius * 0.35, cy - cam.radius * 0.4, cam.radius * 0.2, cx, cy, cam.radius);
    sph.addColorStop(0, INK.sphereTop);
    sph.addColorStop(0.55, INK.sphereMid);
    sph.addColorStop(1, INK.sphereBottom);
    ctx.fillStyle = sph;
    ctx.beginPath(); ctx.arc(cx, cy, cam.radius, 0, Math.PI * 2); ctx.fill();

    ctx.beginPath(); ctx.arc(cx, cy, cam.radius, 0, Math.PI * 2);
    ctx.strokeStyle = INK.limb; ctx.lineWidth = 1.2; ctx.stroke();

    ctx.strokeStyle = INK.graticule; ctx.lineWidth = 1; ctx.beginPath();
    for (var lat = -60; lat <= 60; lat += 30) {
      var pl = []; for (var lo = -180; lo <= 180; lo += 6) pl.push([lo, lat]);
      path(pl, cam, cx, cy);
    }
    for (var lon = -180; lon < 180; lon += 30) {
      var pm = []; for (var la = -85; la <= 85; la += 6) pm.push([lon, la]);
      path(pm, cam, cx, cy);
    }
    ctx.stroke();

    if (rings) {
      ctx.beginPath();
      for (var r = 0; r < rings.length; r++) ring(rings[r], cam, cx, cy);
      if (dots) {
        /* Punteado: se conserva el trazo de costa, fino y tenue, porque los
         * puntos difuminan el contorno. Los puntos dan la textura; el trazo
         * mantiene la forma exacta. Sin relleno. */
        ctx.strokeStyle = INK.landDotStroke; ctx.lineWidth = 0.9; ctx.stroke();
      } else {
        ctx.fillStyle = INK.land; ctx.fill();
        ctx.strokeStyle = INK.landStroke; ctx.lineWidth = 0.9; ctx.stroke();
      }
    }

    if (dots) {
      /* Tres pasadas por profundidad: la opacidad no puede variar dentro de un
       * mismo fill(), y 2.960 fill() sueltos costarian mas que tres cambios de
       * estado. z es el coseno del angulo con el eje de camara, asi que los
       * puntos del limbo se apagan y se encogen solos. */
      for (var bd = 0; bd < 3; bd++) {
        var zMin = bd === 0 ? 0.62 : bd === 1 ? 0.3 : -0.02;
        var zMax = bd === 0 ? 1.01 : bd === 1 ? 0.62 : 0.3;
        ctx.fillStyle = 'rgba(' + INK.landDot + ', ' +
          (bd === 0 ? 0.92 : bd === 1 ? 0.62 : 0.3) + ')';
        ctx.beginPath();
        for (var di = 0; di < dots.length; di += 2) {
          var dp = project(dots[di], dots[di + 1], cam);
          if (!dp || dp.z < zMin || dp.z >= zMax) continue;
          var dr = 0.75 + 0.95 * dp.z;
          ctx.moveTo(cx + dp.x + dr, cy + dp.y);
          ctx.arc(cx + dp.x, cy + dp.y, dr, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    }

    for (var i = 0; i < routePts.length; i++) {
      var rt = routePts[i], alt = rt.kind === 'alt';
      ctx.beginPath(); path(rt.pts, cam, cx, cy);
      ctx.strokeStyle = INK.routeHalo; ctx.lineWidth = alt ? 3 : 5;
      ctx.setLineDash([]); ctx.stroke();
      ctx.beginPath(); path(rt.pts, cam, cx, cy);
      ctx.strokeStyle = INK.route; ctx.lineWidth = alt ? 1 : 1.6;
      ctx.setLineDash(alt ? [5, 5] : []); ctx.stroke();
      ctx.setLineDash([]);
    }

    for (var n = 0; n < CHOKEPOINTS.length; n++) {
      var p = project(CHOKEPOINTS[n].lon, CHOKEPOINTS[n].lat, cam);
      if (!p) continue;
      ctx.beginPath(); ctx.arc(cx + p.x, cy + p.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = INK.node; ctx.fill();
      ctx.strokeStyle = INK.sphereBottom; ctx.lineWidth = 1.2; ctx.stroke();
    }
  }

  /* ------------------------------------------------------------------ bucle */

  function frame(now) {
    raf = 0;
    if (probe.length < 24 && !tierDone) {
      if (prevTs) probe.push(now - prevTs);
      prevTs = now;
      if (probe.length === 24) decideTier();
    }
    draw(now);
    if (visible && !still && tier !== 'still') schedule();
  }

  function schedule() {
    if (raf) return;
    raf = window.requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
    prevTs = 0;
  }

  function resize() {
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    scale = renderScale(w, h, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    /* Asignar canvas.width BORRA el buffer, asi que se repinta SIEMPRE y no
     * solo cuando hay bucle: con el rAF parado (fuera de viewport, reduced
     * motion, tactil) el globo se quedaba en blanco tras cualquier resize.
     * Reproducido en navegador en la app. */
    draw((window.performance && performance.now) ? performance.now() : Date.now());
  }

  /* La geometria solo se pide cuando la seccion se acerca: quien no baja no
   * paga los 62 KB. Si falla, el globo pinta esfera y rutas igualmente. */
  var loaded = false;
  function loadGeometry() {
    if (loaded) return;
    loaded = true;
    fetch('/assets/land-110m.json')
      .then(function (r) { return r.json(); })
      .then(function (d) {
        rings = d.rings;
        draw((window.performance && performance.now) ? performance.now() : Date.now());
      })
      .catch(function () { /* sin costa: esfera + rutas */ });

    /* Los puntos van DESPUES de la costa: si esta segunda peticion falla queda
     * el trazo, que es geometria completa y no una version degradada de nada.
     * Vienen en decimas de grado (mitad de fichero) y se pasan a grados una vez
     * aqui, no 60 veces por segundo dentro del bucle. */
    fetch('/assets/land-dots-110m.json')
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var g = new Float64Array(d.dots.length), k;
        for (k = 0; k < d.dots.length; k++) g[k] = d.dots[k] / 10;
        dots = g;
        draw((window.performance && performance.now) ? performance.now() : Date.now());
      })
      .catch(function () { /* sin puntos: queda el trazo de costa */ });
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries, obs) {
      /* HAY QUE MIRAR isIntersecting. El observer dispara UNA VEZ al empezar a
       * observar, con isIntersecting=false — sin esta comprobacion la
       * geometria se descargaba en la carga inicial y el "solo si bajas" era
       * un comentario, no un comportamiento. Cazado verificando por efecto
       * (peticiones de red), no leyendo el codigo. */
      if (!entries[0].isIntersecting) return;
      obs.disconnect();
      loadGeometry();
    }, { rootMargin: '400px' }).observe(canvas);

    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && !still && tier !== 'still') schedule(); else stop();
    }, { threshold: 0.01 }).observe(canvas);
  } else {
    loadGeometry();
    visible = true;
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else if (visible && !still && tier !== 'still') schedule();
  });

  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);

  resize();
})();
