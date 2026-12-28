import * as THREE from 'three';
import { cinta, arcos, cirios, velas } from './arco.js';
import { anillo, firmamento, flota, galaxia, PASO, RADIO } from './galaxia.js';
import { entorno, hierro, listo, piedra, texturaRuido } from './materiales.js';
import { objeto, tieneObjeto } from './objetos.js';
import { brasas, comun, humo, llamas } from './particulas.js';
import { portada, velos } from './portada.js';
import { revelado } from './revelado.js';

const { lerp, clamp, smoothstep } = THREE.MathUtils;
const suave = k => (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
const N = 12;

// Dónde se pone la cámara en cada sitio: [posición, hacia dónde mira, campo de visión, cuánto sube y cuánto va a la derecha la imagen].
const POSES = {
  ancha: { mapa: [[0, 6.3, 31], [0, 2.3, 8], 42, 0.03, 0], altar: [[0, 2.1, 23.5], [0, 2.02, 15], 38, 0, 0.15], dentro: [[0, 1.5, 14.54], [0, 1.5, 10], 42, 0, 0], epocas: [[0, 25, 17], [0, 3.3, 0], 42, 0, 0.14] },
  alta: { mapa: [[0, 10.5, 33.5], [0, 2.6, 6], 50, 0.07, 0], altar: [[0, 1.9, 25], [0, 1.75, 15], 42, 0.17, 0], dentro: [[0, 1.5, 14.54], [0, 1.5, 10], 42, 0, 0], epocas: [[0, 46, 24], [0, 3.3, 0], 50, 0.2, 0] },
};
// Camino de la entrada, un punto cada 1,4 segundos: cruza el arco, ve la galaxia y sale por encima.
const ENTRADA = {
  dura: 8.4,
  p: [[0, 1.3, 26.5], [0, 1.34, 24], [0, 1.42, 20.2], [0, 1.55, 15.5], [0, 3.1, 11.3], [0, 8.4, 16.5]],
  m: [[0, 1.75, 15], [0, 1.75, 14], [0, 1.8, 11], [0, 2.4, 0], [0, 3.3, 0], [0, 3.1, 1]],
};

/** Letras de fuego que se prenden en el hueco del arco durante la entrada. */
function rotulo(texto) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 400;
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '550 210px "Grenze Gotisch"';
  x.fillText(texto, 512, 205, 1000);
  const uniforms = { ...comun, letras: { value: new THREE.CanvasTexture(c) }, ruido: { value: texturaRuido }, arde: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.586), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: /* glsl */`
      uniform sampler2D letras, ruido; uniform float t, arde; varying vec2 vUv;
      void main() {
        float n = texture2D(ruido, vUv * vec2(1.1, .45)).r * .7 + texture2D(ruido, vUv * vec2(2.4, 1.) - vec2(0., t * .05)).g * .3;
        float frente = arde * 1.35 - n - vUv.x * .22, viva = smoothstep(0., .05, frente), filo = viva * smoothstep(.16, 0., frente);
        float a = texture2D(letras, vUv + (texture2D(ruido, vUv + t * .03).rg - .5) * .012 * (1. - viva * .7)).a;
        vec3 k = mix(vec3(1.15, .66, .30), vec3(3.6, 1.2, .25), filo) * (.78 + .3 * n);
        gl_FragColor = vec4(k * a * viva, 1.);
      }`,
  }));
  m.renderOrder = 6;
  return { malla: m, arde: uniforms.arde };
}

/**
 * Monta la escena y devuelve los mandos. `alGirar(i)` avisa de qué tema queda delante; `alTocar()`, de un toque sobre él.
 * Lanza un error si el equipo no tiene WebGL: quien llama se queda entonces con la lista de temas.
 */
export async function crearEscena(lienzo, { temas, inicial = 0, calma = false, movil = false, calidad = 'equilibrado', alGirar, alTocar, alExplorar }) {
  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, powerPreference: movil ? 'default' : 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  await Promise.all([listo, document.fonts.load('600 40px "Grenze Gotisch"')]);
  const detalle = movil ? 0.45 : 1;

  const mundo = new THREE.Scene(), vista = new THREE.PerspectiveCamera(42, 1, 0.08, 220), rev = revelado(renderer);
  mundo.environment = entorno(renderer);

  // ── Lo que gira: anillo, arcos, velas y cuadros ──
  const dial = new THREE.Group(), matrices = Array.from({ length: N }, (_, i) => new THREE.Matrix4().makeRotationY(i * PASO).setPosition(Math.sin(i * PASO) * RADIO, 0, Math.cos(i * PASO) * RADIO));
  const portales = arcos(N, movil); matrices.forEach((m, i) => portales.setMatrixAt(i, m));
  const luces = velas().filter((_, i) => !movil || i % 2 === 0);
  const sitios = matrices.flatMap(m => luces.map(([x, y, z, alto]) => [...new THREE.Vector3(x, y, z).applyMatrix4(m).toArray(), alto]));
  const fuego = llamas(sitios.map(([x, y, z, alto]) => [x, y + alto + 0.115, z, 0.34]));
  const cortinas = velos(matrices), nada = new THREE.Matrix4().makeScale(0, 0, 0);
  const cortina = (i, visible) => { cortinas.setMatrixAt(i, visible ? matrices[i] : nada); cortinas.instanceMatrix.needsUpdate = true; };
  dial.add(portales, cirios(sitios, movil), fuego, cortinas, anillo({ hierro: hierro.map.image }));
  const nichos = temas.map((_, i) => {
    const g = new THREE.Group(); g.applyMatrix4(matrices[i]); dial.add(g);
    return { g, presencia: 0 };
  });
  // Al abrir solo se ven tres arcos. Los demás conservan el humo hasta que se acercan.
  function prepara(i) {
    const n = nichos[i];
    if (n.cuadro) return;
    n.cuadro = portada(i, movil);
    n.g.add(n.cuadro.grupo);
    cortina(i, false);
  }

  // ── Lo que no gira ──
  const cielo = firmamento(detalle), gal = galaxia(detalle), barcos = flota(gal.brillo, movil ? 3 : 5);
  gal.inclinado.rotation.x = 0.3;
  const niebla = humo({ n: 26, tam: 4.6, sitio: rn => [(rn() - 0.5) * 34, -0.5 + rn() * 0.6, (rn() - 0.2) * 20], luz: '#6b5a4a', opacidad: 0.13 });
  const chispas = brasas({ n: Math.round(280 * detalle), sitio: rn => { const g = rn() * 6.283, r = 11 + rn() * 8; return [Math.sin(g) * r, -0.3, Math.cos(g) * r]; }, sube: 4, vida: 9, tam: 0.045 });
  const clave = new THREE.SpotLight('#ffc792', 0, 0, 0.6, 0.75), relleno = new THREE.PointLight('#ff7a30', 0), centro = new THREE.PointLight('#ff8b45', 0, 0, 1.9), luna = new THREE.DirectionalLight('#8197b0', 0), foco = new THREE.PointLight('#ff7a2c', 0, 9, 1.8);
  clave.position.set(-4.2, 5.4, RADIO + 7.4); clave.target.position.set(0, 1.6, RADIO);
  clave.castShadow = true; clave.shadow.mapSize.setScalar(movil ? 1024 : 2048); clave.shadow.bias = -0.0006; clave.shadow.normalBias = 0.02; clave.shadow.camera.near = 3; clave.shadow.camera.far = 16;
  relleno.position.set(1.7, 0.45, RADIO + 1.6); centro.position.set(0, 3.3, 0); luna.position.set(5, 9, 14); foco.position.set(0, 1.55, RADIO + 1.15);
  mundo.add(cielo, gal.grupo, barcos.grupo, dial, niebla, chispas, clave, clave.target, relleno, centro, luna, foco);

  // ── Estado ──
  const raton = { x: 0, y: 0 }, mira = new THREE.Vector2(), paseo = { x: 0, y: 0, vx: 0, vy: 0 };
  const giro = { en: inicial, v: 0, meta: inicial, agarrado: false }, mano = { y: 0.35, x: 0.12, vy: 0, vx: 0 };
  const ahora = { p: new THREE.Vector3(), m: new THREE.Vector3(), f: 42, sube: 0, lado: 0 }, antes = { p: new THREE.Vector3(), m: new THREE.Vector3(), f: 42, sube: 0, lado: 0 };
  const vuelo = { k: 1, dura: 1, alza: 0, golpe: 0, aleja: 0 };
  const cambio = { k: 1, de: null, a: null, ahora: undefined, conHumo: false }; // qué parte del cuadro se mira
  const ola = { i: 0, k: 0 }, zonas = new Array(N).fill(0);
  let giroGal = 0;
  const perfiles = { ahorro: 0, equilibrado: 1, alto: 2 };
  let nivel = movil ? perfiles[calidad] : 3;
  let modo = 'mapa', elegido = inicial, abre = 0, reloj = 0, despierta = 0, entrada = null, letrero = null, tapa = 1, tapaMeta = 0, ancho = 1, alto = 1;
  const alLlegar = [];

  const pose = (cual = modo) => {
    const [p, m, f, sube, lado] = POSES[vista.aspect >= 1.25 ? 'ancha' : 'alta'][cual];
    return { p, m, f, sube, lado };
  };
  const delante = () => ((Math.round(giro.meta) % N) + N) % N;
  const grabado = {}; // cinta con el título, solo del arco elegido
  const grabar = (i, texto = temas[i].titulo) => {
    if (grabado.i === i && grabado.texto === texto) return;
    grabado.malla?.removeFromParent(); grabado.malla?.geometry.dispose(); grabado.malla?.material.map.dispose(); grabado.malla?.material.emissiveMap.dispose(); grabado.malla?.material.dispose();
    Object.assign(grabado, cinta(texto, piedra.map.image), { i, texto });
    nichos[i].g.add(grabado.malla);
  };
  const traer = i => {
    const n = nichos[i];
    if (n.objeto || !tieneObjeto(temas[i].id)) return;
    n.objeto = objeto(temas[i].id);
    n.objeto.raiz.position.set(0, 0, 0.98);
    n.g.add(n.objeto.raiz);
  };

  function vuela(nuevo, { dura = 2.3, alza = 0.6, golpe = 10, aleja = 0 } = {}) {
    modo = nuevo;
    antes.p.copy(ahora.p); antes.m.copy(ahora.m); antes.f = ahora.f; antes.sube = ahora.sube; antes.lado = ahora.lado; antes.abre = abre;
    Object.assign(vuelo, { k: 0, dura: movil ? 0.8 : dura, alza, golpe, aleja });
    if (calma) { // sin vuelos: un fundido corto
      Object.assign(vuelo, { k: 1 }); tapa = 1;
    }
    paseo.x = paseo.y = paseo.vx = paseo.vy = 0;
  }
  function girarA(i) {
    prepara(i);
    prepara((i + 1) % N);
    prepara((i + N - 1) % N);
    // Construir la reliquia puede bloquear el primer giro hacia cada tema.
    if (!movil) traer(i);
    giro.meta = giro.en + ((((i - giro.en + N / 2) % N) + N) % N) - N / 2;
    giro.meta = Math.round(giro.meta);
    if (calma) { giro.en = giro.meta; tapa = 1; }
    if (i !== elegido) { elegido = i; alGirar?.(i); }
  }

  // ── Tamaño y calidad ──
  function talla() {
    if (!lienzo.clientWidth || !lienzo.clientHeight) return;
    ancho = lienzo.clientWidth || innerWidth; alto = lienzo.clientHeight || innerHeight;
    const d = Math.min(devicePixelRatio, (movil ? [0.8, 1.2, 1.5] : [0.75, 1, 1.5, 2])[nivel]);
    renderer.setPixelRatio(d); renderer.setSize(ancho, alto, false);
    vista.aspect = ancho / alto; vista.updateProjectionMatrix();
    comun.alto.value = alto * d;
    rev.ajusta(Math.round(ancho * d), Math.round(alto * d), { muestras: nivel > 1 ? 4 : 0, conHalo: nivel > 0 });
    clave.castShadow = nivel > (movil ? 1 : 0);
  }
  new ResizeObserver(talla).observe(lienzo); talla();
  // Por debajo de unas 40 imágenes por segundo baja un escalón. Si ni el mínimo mejora, el tope lo pone el sistema
  // (ahorro de batería): recupera la calidad y deja de medir.
  const pulso = { n: 0, suma: 0, base: null, fijo: false };
  const vigila = dt => {
    if (dt > 0.2 || pulso.fijo) return;
    pulso.suma += dt;
    if (++pulso.n < 50) return;
    const media = pulso.suma / 50;
    pulso.n = pulso.suma = 0;
    if (media > (movil ? 0.043 : 0.025) && nivel > 0) { pulso.base ??= [media, nivel]; nivel--; talla(); }
    else if (!movil && nivel === 0 && media > pulso.base[0] * 0.9) { nivel = pulso.base[1]; pulso.fijo = true; talla(); }
  };

  // ── Dedo y ratón ──
  let toque = null;
  const px = new THREE.Vector3();
  // La luz central abre la misma carta que la brújula del encabezado.
  function sobreNucleo(x, y) {
    px.setFromMatrixPosition(gal.inclinado.matrixWorld).project(vista);
    return Math.hypot((x - (.5 + px.x * .5) * ancho) / 2.1, y - (.5 - px.y * .5) * alto) < .068 * alto;
  }
  lienzo.addEventListener('pointerdown', e => {
    if (entrada || toque) return;
    toque = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp, ultimo: e.timeStamp, lejos: 0 };
    lienzo.setPointerCapture(e.pointerId);
    if (modo === 'mapa') { giro.agarrado = true; giro.v = 0; }
    mano.vx = mano.vy = 0;
  });
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') {
      lienzo.style.cursor = !toque && !entrada && modo === 'mapa' && sobreNucleo(e.clientX, e.clientY) ? 'zoom-in' : '';
    }
    if (e.pointerType === 'mouse') { raton.x = (e.clientX / ancho) * 2 - 1; raton.y = (e.clientY / alto) * 2 - 1; }
    if (!toque || e.pointerId !== toque.id) return;
    const dx = e.clientX - toque.x, dy = e.clientY - toque.y;
    toque.x = e.clientX; toque.y = e.clientY; toque.lejos = Math.max(toque.lejos, Math.hypot(e.clientX - toque.x0, e.clientY - toque.y0));
    if (modo === 'mapa') {
      const d = -dx / (Math.min(ancho, 900) * 0.42), dt = clamp((e.timeStamp - toque.ultimo) / 1000, 0.004, 0.12);
      giro.en += d;
      giro.v = lerp(giro.v, clamp(d / dt, -10, 10), 1 - Math.exp(-dt * 24));
      toque.ultimo = e.timeStamp;
    }
    else if (modo === 'altar') { mano.vy = dx * 0.011; mano.vx = dy * 0.006; mano.y += mano.vy; mano.x += mano.vx; }
    else { paseo.vx = (dx / alto) * 4.2; paseo.vy = (-dy / alto) * 4.2; paseo.x += paseo.vx; paseo.y += paseo.vy; }
  });
  const suelta = e => {
    if (!toque || e.pointerId !== toque.id) return;
    const corto = toque.lejos < 9 && e.timeStamp - toque.t < 500, { x, y } = toque;
    giro.v *= e.type === 'pointercancel' || calma ? 0 : Math.exp(-(e.timeStamp - toque.ultimo) / 85);
    toque = null; giro.agarrado = false;
    if (corto && e.type === 'pointerup') {
      if (modo === 'mapa') { // el arco más cercano al dedo
        if (sobreNucleo(x, y)) { alExplorar?.(); return; }
        let mejor = -1, d = Infinity;
        matrices.forEach((m, i) => {
          px.setFromMatrixPosition(m).setY(1.7).applyMatrix4(dial.matrixWorld);
          const lejos = px.distanceTo(vista.position); px.project(vista);
          const q = Math.hypot((px.x * 0.5 + 0.5) * ancho - x, (0.5 - px.y * 0.5) * alto - y) * (lejos / 17);
          if (q < d) { d = q; mejor = i; }
        });
        if (d < alto * 0.2) { if (mejor === elegido) alTocar?.(); else girarA(mejor); }
      } else if (modo === 'altar') alTocar?.();
    }
    if (modo === 'mapa' && !corto) girarA(((Math.round(giro.en + clamp(giro.v * 0.14, -1, 1)) % N) + N) % N);
  };
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);

  // ── Un fotograma ──
  const destino = new THREE.Vector3(), objetivo = new THREE.Vector3();
  function paso(dt) {
    reloj += dt * (calma ? 0.4 : 1); comun.t.value = reloj;
    const lento = v => 1 - Math.exp(-dt * v);

    if (!giro.agarrado) { giro.v += ((giro.meta - giro.en) * 26 - giro.v * 8.2) * dt; giro.en += giro.v * dt; }
    if (toque) { const f = Math.exp(-dt * 9); mano.vx *= f; mano.vy *= f; paseo.vx *= f; paseo.vy *= f; }
    dial.rotation.y = -giro.en * PASO; dial.updateMatrixWorld();
    if (modo === 'epocas') giroGal += (Math.round(giroGal / 6.283185) * 6.283185 - giroGal) * lento(1.6); else giroGal += dt * 0.012; // en las épocas, el norte arriba
    gal.gira(giroGal); barcos.mueve(reloj);
    gal.avanza(calma ? 1 : lento(1.5), (30 / alto) * 2 * vista.position.distanceTo(gal.inclinado.position) * Math.tan(THREE.MathUtils.degToRad(vista.fov / 2)));
    if (ola.k) ola.k = ola.k + dt / 3.6 < 1 ? ola.k + dt / 3.6 : 0;
    gal.uniforms.dial.value = giro.en * PASO; gal.uniforms.ola.value.set((ola.i - giro.en) * PASO, ola.k);
    zonas.forEach((v, i) => { gal.uniforms.zonas.value[i] += ((modo === 'epocas' ? 0 : v) - gal.uniforms.zonas.value[i]) * lento(1.2); });

    // Cámara
    if (entrada) {
      entrada.t += dt;
      const u = Math.min(1, entrada.t / ENTRADA.dura);
      ahora.p.lerp(entrada.p.getPoint(u, destino), entrada.t < 0.1 ? 1 : lento(3.6)); ahora.m.lerp(entrada.m.getPoint(u, objetivo), entrada.t < 0.1 ? 1 : lento(3.6));
      ahora.f = lerp(38, 58, smoothstep(entrada.t, 2.6, 4.6)) - 16 * smoothstep(entrada.t, 5.4, 8.2); ahora.sube = pose('mapa').sube * smoothstep(entrada.t, 5, 8.4); ahora.lado = 0;
      letrero.arde.value = smoothstep(entrada.t, 0.7, 2.5) * (1 - smoothstep(entrada.t, 3.3, 3.95));
      fuego.material.uniforms.fuerza.value = smoothstep(entrada.t, 0.1, 1.4);
      grabado.enciende.value = smoothstep(entrada.t, 0.9, 3);
      despierta = lerp(0.16 * smoothstep(entrada.t, 0, 1.2), 1, smoothstep(entrada.t, 3.7, 5.6));
      tapaMeta = 0; rev.final.velo.value = Math.max(tapa, entrada.t < 5.6 ? Math.exp(-(((ahora.p.z - RADIO - 0.1) / 0.75) ** 2)) * 0.98 : 0);
      if (ahora.p.z < RADIO + 0.15 && !entrada.cruzado) { entrada.cruzado = true; letrero.malla.removeFromParent(); if (nichos[elegido].cuadro) cortina(elegido, false); }
      if (entrada.t > ENTRADA.dura - 0.4) terminaEntrada();
    } else {
      const { p, m, f, sube, lado } = pose();
      vuelo.k = Math.min(1, vuelo.k + dt / vuelo.dura);
      const e = suave(vuelo.k), arco = Math.sin(Math.PI * e), vaiven = calma ? 0 : modo === 'mapa' ? 1 : modo === 'altar' ? 0.24 : modo === 'epocas' ? 0.6 : 0;
      destino.set(p[0] + (raton.x * 1.5 + Math.sin(reloj * 0.19) * 0.7) * vaiven, p[1] + (-raton.y * 0.8 + Math.sin(reloj * 0.16) * 0.4) * vaiven, p[2]);
      ahora.p.lerpVectors(antes.p, destino, e); ahora.p.y += arco * vuelo.alza; ahora.p.z += arco * vuelo.aleja;
      ahora.m.lerpVectors(antes.m, objetivo.set(...m), e);
      ahora.f = lerp(antes.f, f, e) + arco * vuelo.golpe; ahora.sube = lerp(antes.sube, sube, e); ahora.lado = lerp(antes.lado, lado, e);
      abre = lerp(antes.abre ?? 0, modo === 'dentro' ? 1 : 0, e);
      despierta += (1 - despierta) * lento(1.5);
      rev.final.velo.value = Math.max(tapa, modo === 'dentro' || antes.abre > 0.5 ? smoothstep(arco, 0.86, 1) * 0.35 : 0);
      if (vuelo.k === 1) while (alLlegar.length) alLlegar.shift()();
    }
    tapa += (tapaMeta - tapa) * lento(calma ? 5 : 2.4); if (tapa < 0.004) tapa = 0;
    vista.position.copy(ahora.p); vista.lookAt(ahora.m); vista.fov = ahora.f;
    vista.setViewOffset(ancho, alto, -ahora.lado * ancho, ahora.sube * alto, ancho, alto); vista.updateMatrixWorld();

    // Luces
    gal.uniforms.fuerza.value = despierta * (modo === 'altar' ? lerp(1, 0.62, vuelo.k) : 1);
    centro.intensity = 430 * despierta; luna.intensity = 0.55 * despierta; clave.intensity = lerp(26, 128, despierta); relleno.intensity = lerp(2.4, 5.5, despierta);
    mundo.environmentIntensity = lerp(0.1, 0.5, despierta);

    // Cuadros y objetos
    mira.x += (clamp((toque && modo !== 'mapa' ? 0 : raton.x) * 0.9 + Math.sin(reloj * 0.23) * 0.7 + paseo.x * 0.35, -1.6, 1.6) - mira.x) * lento(2);
    mira.y += (clamp(raton.y * -0.6 + Math.cos(reloj * 0.17) * 0.5, -1.2, 1.2) - mira.y) * lento(2);
    if (!toque) { paseo.x += paseo.vx; paseo.y += paseo.vy; paseo.vx *= Math.exp(-dt * 5); paseo.vy *= Math.exp(-dt * 5); mano.y += mano.vy + dt * 0.16; mano.vy *= Math.exp(-dt * 3.4); mano.x += mano.vx; mano.vx *= Math.exp(-dt * 6); mano.x += (0.1 - mano.x) * lento(1.1); }
    mano.x = clamp(mano.x, -0.7, 0.9);
    paseo.x = clamp(paseo.x, -4, 4); paseo.y = clamp(paseo.y, -4, 4);
    if (cambio.k < 1) {
      cambio.k = Math.min(1, cambio.k + dt / 1.5);
      const e = suave(cambio.k);
      cambio.ahora = cambio.de.map((v, j) => lerp(v, cambio.a[j], e));
    }
    const dentro = modo === 'dentro' && vuelo.k === 1;
    for (const o of [cielo, gal.grupo, barcos.grupo, niebla, chispas, portales, cortinas, fuego]) o.visible = !dentro;
    if (modo === 'epocas') barcos.grupo.visible = false;
    let brillo = 0;
    nichos.forEach((n, i) => {
      const lejos = Math.abs(((((i - giro.en + N / 2) % N) + N) % N) - N / 2), frente = i === elegido;
      n.g.visible = lejos < 1.6 && (!dentro || frente);
      if (!n.g.visible) return;
      if (!n.cuadro && !entrada) prepara(i);
      if (n.cuadro) {
        n.cuadro.grupo.visible = !entrada || entrada.t > 6.6; // la entrada cruza hacia la galaxia, no hacia el cuadro
        const visto = !n.cuadro.grupo.visible ? 0 : modo === 'mapa' ? 0.7 : frente ? 1 : 0.4;
        n.cuadro.uniforms.luz.value += (visto * despierta - n.cuadro.uniforms.luz.value) * lento(2.5);
        n.cuadro.encuadra(frente ? abre : 0, { lejos: pose('altar').p[2] - RADIO, vista, mueve: frente ? paseo : { x: 0, y: 0 }, mira, plano: frente ? cambio.ahora : undefined });
        n.cuadro.uniforms.humoCambio.value = frente && cambio.conHumo ? Math.sin(Math.PI * cambio.k) : 0;
        n.cuadro.chispas.value += (1 - n.cuadro.chispas.value) * lento(1.4);
      }
      if (n.objeto) {
        n.presencia += ((frente && !entrada && (movil ? modo === 'altar' : modo !== 'dentro') ? 1 : 0) - n.presencia) * lento(modo === 'dentro' ? 9 : 3.2);
        const s = n.presencia < 0.01 ? 0 : n.presencia;
        n.objeto.raiz.visible = s > 0;
        if (s) {
          n.objeto.raiz.scale.setScalar(s); n.objeto.raiz.position.y = (s - 1) * 0.5;
          n.objeto.cuerpo.rotation.set(mano.x, mano.y, 0);
          brillo = n.objeto.anima(reloj) * s; foco.color.set(n.objeto.color);
        }
      }
    });
    foco.intensity = brillo * 5;
    if (!entrada && grabado.enciende) grabado.enciende.value += ((modo === 'altar' ? 1 : modo === 'dentro' ? 1 : 0.0) - grabado.enciende.value) * lento(modo === 'altar' ? 1.5 : 3);
  }

  function terminaEntrada() {
    if (!entrada) return;
    const { fin } = entrada;
    letrero.malla.removeFromParent(); if (nichos[elegido].cuadro) cortina(elegido, false);
    fuego.material.uniforms.fuerza.value = 1;
    entrada = null; vuela('mapa', { dura: 1.6, alza: 0, golpe: 0 });
    grabar(elegido); grabado.enciende.value = 0;
    fin();
  }

  girarA(inicial); if (!movil) grabar(inicial);
  const p0 = pose('mapa'); ahora.p.set(...p0.p); ahora.m.set(...p0.m); ahora.f = p0.f; ahora.sube = p0.sube; antes.abre = 0; vuelo.k = 1;
  antes.p.copy(ahora.p); antes.m.copy(ahora.m);
  await renderer.compileAsync(mundo, vista);
  let ultimo = performance.now();
  let siguiente = ultimo, pausado = false;
  function fotograma(ms) {
    if (movil) {
      // Objetivo de 30 fps. Mantener el plazo entre fotogramas evita saltos en pantallas de 90 y 120 Hz.
      if (ms < siguiente - 1) return;
      siguiente = Math.max(siguiente + 1000 / 30, ms);
    }
    const dt = clamp((ms - ultimo) / 1000, 0, 0.075);
    vigila((ms - ultimo) / 1000);
    ultimo = ms;
    paso(dt); rev.pinta(mundo, vista, reloj);
  }
  function actividad() {
    ultimo = siguiente = performance.now();
    renderer.setAnimationLoop(pausado || document.hidden ? null : fotograma);
  }
  document.addEventListener('visibilitychange', actividad);
  actividad();

  return {
    /** Cruza el arco. Se cumple al llegar al mapa, o al saltarla. */
    entrada() {
      grabar(elegido, 'El lore de Warhammer 40.000');
      letrero = rotulo('Summa Imperialis'); letrero.malla.position.set(0, 1.5, 0.12); nichos[elegido].g.add(letrero.malla);
      cortina(elegido, true); despierta = 0; tapa = 1;
      const aleja = vista.aspect < 1.25 ? 1.55 : 1; // en vertical, más atrás: si no, se corta el rótulo
      const curva = l => new THREE.CatmullRomCurve3(l.map(p => new THREE.Vector3(...p)), false, 'centripetal');
      return new Promise(fin => {
        const { p, m } = pose('mapa');
        entrada = { t: 0, fin, cruzado: false, p: curva([...ENTRADA.p.map(([x, y, z], i) => [x, y, i < 3 ? RADIO + (z - RADIO) * aleja : z]), p]), m: curva([...ENTRADA.m, m]) };
      });
    },
    salta: terminaEntrada,
    mapa() { gal.aspecto(); if (modo !== 'mapa') vuela('mapa', { dura: 2.1, alza: 1.2, golpe: 6 }); },
    altar(i) {
      gal.aspecto();
      const otro = i !== elegido || modo === 'altar';
      girarA(i); grabar(i);
      if (movil) traer(i);
      if (modo === 'altar' && !otro) return;
      mano.y = 0.35;
      vuela('altar', modo === 'altar' ? { dura: 2, alza: 1.6, golpe: 6, aleja: 5.5 } : modo === 'dentro' ? { dura: 1.9, alza: 0, golpe: 14 } : { dura: 2.4, alza: 0.4, golpe: 9 });
    },
    /** Entra en el cuadro, o cambia de sitio dentro de él. `plano` = [x, y, aumento] y `zona` = [izquierda, abajo, derecha, arriba], de -1 a 1. */
    dentro(i, plano, zona) {
      const nuevo = [...plano, ...zona], ya = modo === 'dentro' && i === elegido && cambio.ahora;
      girarA(i); grabar(i);
      paseo.vx = paseo.vy = 0;
      if (!ya || calma) { Object.assign(cambio, { k: 1, a: nuevo, ahora: nuevo, conHumo: false }); if (ya) tapa = 1; } else {
        Object.assign(cambio, { conHumo: plano.some((v, j) => v !== cambio.a[j]), k: 0, de: cambio.ahora, a: nuevo });
        if (cambio.conHumo) paseo.x = paseo.y = 0;
      }
      if (modo !== 'dentro') vuela('dentro', { dura: 2.3, alza: 0, golpe: 20 });
    },
    /** La galaxia desde arriba, como era en una época de aspectos.js. */
    epocas(aspecto) { gal.aspecto(aspecto); if (modo !== 'epocas') vuela('epocas', { dura: 2.6, alza: 1, golpe: 4 }); },
    /** Enciende la zona de los temas terminados: una lista de 12 valores de 0 a 1. */
    progreso(lista) { lista.forEach((v, i) => { zonas[i] = v; }); },
    /** Al terminar un tema: cuando la cámara llega al mapa, sale una ola de luz de su arco y se enciende su zona. */
    celebra(i) { alLlegar.push(() => { ola.i = i; ola.k = calma ? 0 : 0.002; zonas[i] = 1; }); },
    /** Lluvia de chispas en el cuadro. */
    chispea() { const c = nichos[elegido].cuadro; if (c && !calma) c.chispas.value = 5; },
    /** Deja de dibujar mientras otra pantalla tapa la escena. */
    pausa(si) {
      if (pausado === si) return;
      pausado = si;
      if (si) { toque = null; giro.agarrado = false; }
      actividad();
    },
    get calidad() { return calidad; },
    calidadMovil(valor) {
      if (!movil || !Object.hasOwn(perfiles, valor)) return;
      calidad = valor; nivel = perfiles[valor];
      pulso.n = pulso.suma = 0;
      talla();
    },
    girarA,
  };
}
