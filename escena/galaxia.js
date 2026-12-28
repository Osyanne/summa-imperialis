import * as THREE from 'three';
import { NUMEROS } from '../contenido/temas.js';
import { FISURA, NIHILUS, OJO, TERRA } from '../contenido/atlas.js';
import { ASPECTOS, SIEMPRE } from './aspectos.js';
import { azar, bloque, fundir, hierro, laton, matriz, texturaRuido, torno } from './materiales.js';
import { SUELO } from './arco.js';
import { comun, humo } from './particulas.js';

export const RADIO = 15; // distancia del centro a cada arco
export const PASO = Math.PI / 6; // doce temas, uno cada 30 grados
const BORDE = { dentro: 11.4, fuera: 18.6 };
const ROTULOS = { Terra: TERRA, 'Ojo del Terror': OJO, 'Imperium Nihilus': NIHILUS, 'Necrontyr y C’tan': [-4.2, 4.4], Ancestrales: [4.2, -4.4] };

const campana = rn => (rn() + rn() + rn() - 1.5) / 1.5;
/** Punto de un brazo espiral a distancia `r` del centro. */
const brazo = (rn, r, i, ancho) => {
  const g = i * Math.PI + r * 0.42 + campana(rn) * ancho;
  return [Math.cos(g) * r, Math.sin(g) * r];
};

/** Estrellas, polvo y brillo central. `zonas` son 12 valores de 0 a 1: cuánto ha encendido cada tema su sector. */
export function galaxia(detalle) {
  const grupo = new THREE.Group(), rn = azar(11), n = Math.round(46000 * detalle);
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), dat = new Float32Array(n * 2), c = new THREE.Color();
  const tono = ['#ffe9c4', '#ff9d57', '#8f3d20', '#8fa3b8', '#e9dcc3'].map(h => new THREE.Color(h));
  for (let i = 0; i < n; i++) {
    let x, y, z, luz = 0.35 + rn() ** 3 * 1.5, r;
    if (i < n * 0.24) { // bulbo
      r = Math.abs(campana(rn) + campana(rn)) * 1.7;
      const g = rn() * Math.PI * 2;
      [x, y, z] = [Math.cos(g) * r, campana(rn) * 0.95 * Math.exp(-r / 1.7), Math.sin(g) * r];
      c.copy(tono[0]).lerp(tono[1], Math.min(1, r / 2.2));
    } else if (i < n * 0.93) { // brazos: dos fuertes y dos débiles
      const debil = i % 5 > 2;
      r = 0.9 + rn() ** 0.8 * 9.8;
      [x, z] = brazo(rn, r, (i % 2) + (debil ? 0.5 : 0), (debil ? 0.7 : 0.46) + 0.8 / (r + 0.8));
      y = campana(rn) * (0.12 + 0.55 * Math.exp(-r / 2.4));
      const q = rn();
      c.copy(tono[1]).lerp(tono[q < 0.2 ? 2 : q < 0.62 ? 3 : 4], Math.min(1, r / 4.5 + rn() * 0.3));
      if (debil) luz *= 0.6;
    } else { // halo
      r = 2 + rn() * 10;
      const g = rn() * Math.PI * 2;
      [x, y, z] = [Math.cos(g) * r, campana(rn) * 1.9, Math.sin(g) * r];
      c.copy(tono[4]); luz *= 0.5;
    }
    pos.set([x, y, z], i * 3); col.set([c.r * luz, c.g * luz, c.b * luz], i * 3); dat.set([0.026 + rn() ** 7 * 0.075, rn()], i * 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('dato', new THREE.BufferAttribute(dat, 2));
  const uniforms = {
    ...comun, ruido: { value: texturaRuido }, giro: { value: 0 }, dial: { value: 0 }, zonas: { value: new Float32Array(12) }, fuerza: { value: 1 }, ola: { value: new THREE.Vector2() },
    ...Object.fromEntries(Object.entries(SIEMPRE).filter(([k]) => k !== 'rotulos').map(([k, v]) => [k, { value: typeof v === 'string' ? new THREE.Color(v) : v }])),
  };
  const estrellas = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms,
    vertexShader: /* glsl */`
      attribute vec3 color; attribute vec2 dato;
      uniform sampler2D ruido; uniform vec2 ola; uniform vec3 bandoA, bandoB;
      uniform float t, alto, giro, dial, zonas[12], tenue, bandos, luzTerra, radioTerra, colonias, tumbas, tormenta, ojo, choque, grieta;
      varying vec3 vC;
      const vec2 TERRA = vec2(${TERRA}), OJO = vec2(${OJO});
      void main() {
        // ── La época, en el plano propio de la galaxia ──
        vec3 b = position; vec2 q = b.xz; float r = length(q), crece = 1.;
        vec3 c = color * (.8 + .2 * sin(t * (1. + 3. * dato.y) + dato.y * 60.)) * tenue;
        float l = dot(c, vec3(.35, .45, .2));
        float lado = smoothstep(-.35, .35, cos(atan(q.y, q.x) - r * .42)), roce = 4. * lado * (1. - lado);
        c = mix(c, l * mix(bandoB, bandoA, lado) * 3., bandos * .9);
        c += bandos * roce * roce * step(.985, fract(dato.y * 57. + t * .21)) * vec3(4., 1.6, .5); // destellos donde chocan
        float colonia = step(.9, dato.y) * colonias, tumba = step(dato.y, .035) * tumbas;
        c += vec3(1.5, .95, .42) * colonia * (.55 + .45 * sin(t * 2. + dato.y * 900.));
        c = mix(c, vec3(.42, 1.15, .74) * (.72 + .6 * sin(t * .8 + dato.y * 700.)), tumba);
        crece += colonia * .9 + tumba * 2.4;
        float nube = texture2D(ruido, q * .05 + vec2(t * .008, -t * .005)).r * .65 + texture2D(ruido, q * .12 - t * .011).g * .35, aisla = smoothstep(.42, .62, nube);
        c = mix(c, c * aisla * 1.5 + vec3(.34, .07, .10) * l * (1. - aisla), tormenta);
        float dT = distance(q, TERRA), onda = dT - mod(t * 1.5, radioTerra * 1.1 + .6);
        c += (c + .05) * vec3(2., 1.25, .5) * smoothstep(radioTerra * 1.05, radioTerra * .5, dT) * luzTerra;
        c += (c + .12) * vec3(2.6, 1.5, .55) * exp(-onda * onda * 5.) * step(dT, radioTerra * 1.1) * luzTerra;
        vec2 o = q - OJO; float dO = length(o), boca = exp(-dO * dO / 2.4) * ojo, g = boca * 1.6, golpe = dO - mod(t * 2.4, 17.);
        c = mix(c, vec3(2.3, .42, .5) * (l + .1), boca * .9) * (1. - ojo * smoothstep(.75, .3, dO) * .9);
        c += (c + .1) * vec3(3.2, .9, .8) * exp(-golpe * golpe * 2.5) * choque;
        b.xz = OJO + mat2(cos(g), sin(g), -sin(g), cos(g)) * o;
        float s = q.y - (-1.6 + .3 * q.x + .45 * sin(q.x * 1.1)), tramo = smoothstep(-7.5, -5.5, q.x) * grieta;
        c = mix(c, vec3(2.1, .32, .55) * (l + .08), exp(-s * s * 2.4) * tramo * .9) * (1. - .7 * exp(-s * s * 22.) * tramo);
        c *= mix(vec3(1.), vec3(.34, .36, .46), smoothstep(-.2, -1.6, s) * grieta);
        b.z += sign(s) * .35 * exp(-s * s * 2.) * tramo;
        // ── Lo que depende de los arcos: temas terminados y ola de luz ──
        float cg = cos(giro), sg = sin(giro);
        vec3 p = vec3(b.x * cg + b.z * sg, b.y, b.z * cg - b.x * sg);
        float a = mod((atan(p.x, p.z) + dial) / 6.283185 * 12. + 24., 12.);
        int i = int(a);
        float zona = mix(zonas[i], zonas[(i + 1) % 12], smoothstep(.2, .8, fract(a))) * smoothstep(1.2, 4., length(p.xz));
        c *= mix(vec3(.8), vec3(2.4, 1.75, 1.15), zona);
        float w = distance(p.xz, 11. * vec2(sin(ola.x), cos(ola.x))) - ola.y * 26.;
        w = exp(-w * w * .45) * step(.001, ola.y) * (1. - ola.y);
        vC = c + (c + .1) * vec3(5., 2.6, 1.) * w;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_PointSize = max(1.2, dato.x * (crece + zona * .35 + w) * alto * projectionMatrix[1][1] * .5 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float fuerza; varying vec3 vC;
      void main() { float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vC * pow(max(0., 1. - r), 1.6) * fuerza, 1.); }`,
  }));
  estrellas.frustumCulled = false;

  const enBrazo = (ancho, desde, hasta, corre = 0) => (r2, i) => {
    const r = desde + r2() * (hasta - desde), [x, z] = brazo(r2, r, (i % 4) / 2 + corre, ancho);
    return [x, campana(r2) * 0.25, z];
  };
  const quieto = { deriva: [0, 0.25, 0], vida: 40, cerca: 0.5 };
  const nebulosa = new THREE.Group();
  nebulosa.add(
    humo({ n: Math.round(90 * detalle), tam: 3.1, sitio: enBrazo(0.32, 1.6, 9.8), luz: '#a04a24', sombra: '#32110a', opacidad: 0.46, suma: true, semilla: 2, ...quieto }),
    humo({ n: Math.round(64 * detalle), tam: 3.2, sitio: enBrazo(0.42, 4.2, 10.6, 0.1), luz: '#4d7390', sombra: '#122230', opacidad: 0.44, suma: true, semilla: 3, ...quieto }),
    humo({ n: Math.round(60 * detalle), tam: 2.3, sitio: enBrazo(0.2, 1.8, 9.5, -0.13), luz: '#0d0807', sombra: '#020101', opacidad: 0.62, semilla: 4, ...quieto }),
  );
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = 128;
  const x = lienzo.getContext('2d'), radial = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [k, v] of [[0, 1], [0.12, 0.62], [0.35, 0.18], [0.7, 0.035], [1, 0]]) radial.addColorStop(k, `rgba(255,255,255,${v})`);
  x.fillStyle = radial; x.fillRect(0, 0, 128, 128);
  const brillo = new THREE.CanvasTexture(lienzo);
  const nucleo = [[7.5, '#ff9a4a', 1.5], [17, '#8a3412', 0.7]].map(([tam, color, fuerza]) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo, color: new THREE.Color(color).multiplyScalar(fuerza), blending: THREE.AdditiveBlending, depthWrite: false }));
    s.scale.setScalar(tam);
    return s;
  });
  // Lo que solo asoma en algunas épocas: tormentas, el humo de la Fisura y del Ojo, la luz de Terra y los rótulos.
  const herida = humo({ n: Math.round(130 * detalle), tam: 1.6, sitio: r2 => { const px = -6 + r2() * 15; return [px, campana(r2) * 0.2, FISURA(px) + campana(r2) * 0.45]; }, luz: '#7d2433', sombra: '#260a12', opacidad: 0, suma: true, semilla: 6, deriva: [0, 0.3, 0], vida: 16, cerca: 0.5 });
  const boca = humo({ n: Math.round(30 * detalle), tam: 1.5, sitio: r2 => [OJO[0] + campana(r2) * 0.9, campana(r2) * 0.2, OJO[1] + campana(r2) * 0.7], luz: '#a8323a', sombra: '#2a0a12', opacidad: 0, suma: true, semilla: 7, deriva: [0, 0.4, 0], vida: 12, cerca: 0.5 });
  const tempestad = humo({ n: Math.round(64 * detalle), tam: 2.6, sitio: r2 => { const g = r2() * 6.283, l = 2.4 + Math.sqrt(r2()) * 6.6; return [Math.cos(g) * l, 0.2 + campana(r2) * 0.2, Math.sin(g) * l]; }, luz: '#8a3b48', sombra: '#1b0a12', opacidad: 0, semilla: 8, deriva: [0, 0.3, 0], vida: 18, cerca: 0.5 });
  const faro = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo, color: new THREE.Color('#ffc46a').multiplyScalar(2.2), opacity: 0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  faro.position.set(TERRA[0], 0, TERRA[1]);
  const rotulos = Object.entries(ROTULOS).map(([texto, [rx, rz]]) => {
    const c2 = document.createElement('canvas'), l = c2.getContext('2d'), tipo = '600 64px "Grenze Gotisch"';
    l.font = tipo; c2.width = Math.ceil(l.measureText(texto).width) + 40; c2.height = 96;
    l.font = tipo; l.textAlign = 'center'; l.textBaseline = 'middle'; l.shadowColor = '#000'; l.shadowBlur = 14; l.fillStyle = '#f3e6cd';
    for (let k = 0; k < 3; k++) l.fillText(texto, c2.width / 2, 50); // tres pasadas: la sombra coge cuerpo
    const mapa = new THREE.CanvasTexture(c2); mapa.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mapa, opacity: 0, transparent: true, depthTest: false, depthWrite: false }));
    s.position.set(rx, 0.3, rz); s.center.set(0.5, -0.12); s.renderOrder = 5; s.userData = { texto, prop: c2.width / c2.height };
    return s;
  });
  const marcas = new THREE.Group().add(tempestad, herida, boca, faro, ...rotulos);
  // La ola de luz de un tema terminado, sobre el plano de la galaxia.
  const cresta = new THREE.Mesh(new THREE.PlaneGeometry(32, 32).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { ola: uniforms.ola, ruido: uniforms.ruido },
    vertexShader: 'varying vec2 q; void main() { q = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec2 ola; uniform sampler2D ruido; varying vec2 q;
      void main() {
        float d = distance(q, 11. * vec2(sin(ola.x), cos(ola.x))) - ola.y * 26.;
        float w = (exp(-d * d * 5.) + .4 * exp(-d * d * .16) * step(d, 0.)) * (1. - ola.y) * smoothstep(13., 9., length(q));
        gl_FragColor = vec4(vec3(1.9, .92, .32) * w * (.35 + 1.1 * texture2D(ruido, q * .11).r), 1.);
      }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  }));
  const inclinado = new THREE.Group();
  inclinado.add(estrellas, nebulosa, marcas, cresta, ...nucleo);
  inclinado.position.y = 3.3;
  grupo.add(inclinado);
  const opacidades = nebulosa.children.map(m => m.material.uniforms.opacidad.value), colores = nucleo.map(s => s.material.color.clone()), color = new THREE.Color();
  let meta = SIEMPRE;
  return {
    grupo, inclinado, brillo, uniforms,
    gira(a) { uniforms.giro.value = nebulosa.rotation.y = marcas.rotation.y = a; },
    /** Pone la galaxia como en una época de aspectos.js; sin nombre, como siempre. */
    aspecto(nombre) { meta = { ...SIEMPRE, ...ASPECTOS[nombre] }; },
    /** Acerca la imagen a la época elegida; `k` de 0 a 1. `letra` es el alto de los rótulos en unidades de la escena. */
    avanza(k, letra) {
      for (const n in meta) {
        if (n === 'rotulos') continue;
        const u = uniforms[n];
        if (typeof meta[n] === 'string') u.value.lerp(color.set(meta[n]), k); else u.value += (meta[n] - u.value) * k;
      }
      const u = uniforms, luz = 0.35 + 0.65 * u.tenue.value;
      cresta.visible = u.ola.value.y > 0;
      nebulosa.children.forEach((m, i) => { m.material.uniforms.opacidad.value = opacidades[i] * u.tenue.value * (1 - 0.75 * u.bandos.value); });
      nucleo.forEach((s, i) => s.material.color.copy(colores[i]).multiplyScalar(luz));
      for (const [m, v, tope] of [[tempestad, u.tormenta.value, 0.6], [herida, u.grieta.value, 0.68], [boca, u.ojo.value, 0.55]]) { m.visible = v > 0.01; m.material.uniforms.opacidad.value = v * tope; }
      faro.material.opacity = Math.min(1, u.luzTerra.value); faro.visible = faro.material.opacity > 0.01; faro.scale.setScalar(1.5 + 0.5 * u.luzTerra.value);
      for (const s of rotulos) {
        s.material.opacity += ((meta.rotulos.includes(s.userData.texto) ? 1 : 0) - s.material.opacity) * k; s.visible = s.material.opacity > 0.01;
        s.scale.set(letra * s.userData.prop, letra, 1);
      }
    },
  };
}

/** El anillo de hierro sobre el que se apoyan los doce arcos: une la ruta de I a XII. */
export function anillo(imagenes) {
  const grupo = new THREE.Group(), W = 1024, H = 928;
  const lienzo = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d'); };
  const color = lienzo(), relieve = lienzo();
  color.fillStyle = color.createPattern(imagenes.hierro, 'repeat'); color.fillRect(0, 0, W, H);
  color.fillStyle = 'rgba(12,9,8,.42)'; color.fillRect(0, 0, W, H);
  relieve.fillStyle = '#808080'; relieve.fillRect(0, 0, W, H);
  // Cada trazo se graba en el relieve y se rellena de latón en el color.
  const traza = (dibuja, ancho, tinta = '#a87c3c', fondo = '#2b2b2b') => {
    for (const [c, borde, centro] of [[color, 'rgba(0,0,0,.75)', tinta], [relieve, fondo, fondo]]) {
      c.lineWidth = ancho + 5; c.strokeStyle = borde; c.beginPath(); dibuja(c); c.stroke();
      c.lineWidth = ancho; c.strokeStyle = centro; c.beginPath(); dibuja(c); c.stroke();
    }
  };
  for (const [y, a] of [[24, 7], [46, 3], [196, 3], [214, 8], [700, 8], [720, 3], [842, 3], [862, 9], [H - 14, 5]]) traza(c => { c.moveTo(0, y); c.lineTo(W, y); }, a);
  for (let i = 0; i < 60; i++) { const x = (i + 0.5) * (W / 60), l = i % 5 === 2 ? 74 : 36; traza(c => { c.moveTo(x, 842); c.lineTo(x, 842 - l); }, i % 5 === 2 ? 4 : 2); }
  for (let i = 0; i < 8; i++) { // arquería ciega, con las puntas hacia el centro
    const w = W / 8, x = i * w;
    traza(c => { c.moveTo(x, 694); c.lineTo(x, 470); c.quadraticCurveTo(x + 4, 330, x + w / 2, 236); c.quadraticCurveTo(x + w - 4, 330, x + w, 470); c.lineTo(x + w, 694); }, 5);
    traza(c => { for (const k of [0.27, 0.73]) { const a = x + w * k; c.moveTo(a - 22, 690); c.lineTo(a - 22, 520); c.quadraticCurveTo(a - 20, 470, a, 440); c.quadraticCurveTo(a + 20, 470, a + 22, 520); c.lineTo(a + 22, 690); } }, 3);
    traza(c => { c.moveTo(x + w / 2 + 24, 372); c.arc(x + w / 2, 372, 24, 0, 7); }, 4, '#c08d43');
    traza(c => { const a = x + w / 2; c.moveTo(a, 66); c.lineTo(a + 38, 121); c.lineTo(a, 176); c.lineTo(a - 38, 121); c.closePath(); c.moveTo(x + 12, 121); c.arc(x, 121, 12, 0, 7); }, 4);
  }
  const textura = (c, srgb) => {
    const t = new THREE.CanvasTexture(c.canvas);
    t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const suelo = new THREE.RingGeometry(BORDE.dentro, BORDE.fuera, 240, 1).rotateX(-Math.PI / 2);
  const { position: p, uv } = suelo.attributes;
  for (let i = 0; i < p.count; i++) {
    const fila = i < 241 ? 0 : 1;
    uv.setXY(i, ((i % 241) / 240) * 12, fila);
  }
  const placa = new THREE.Mesh(suelo, new THREE.MeshStandardMaterial({
    map: textura(color, true), bumpMap: textura(relieve), bumpScale: 5, metalness: 0.86, roughness: 0.46,
  }));
  placa.position.y = SUELO; placa.receiveShadow = true;
  grupo.add(placa);

  // Números romanos en latón delante de cada arco.
  const c = document.createElement('canvas'); c.width = 1024; c.height = 768;
  const x = c.getContext('2d');
  x.font = '600 190px "Grenze Gotisch"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
  const pos = [], uvs = [], idx = [];
  NUMEROS.forEach((num, i) => {
    const cx = i % 4, cy = Math.floor(i / 4), g = i * PASO, r = 17.62, w = 0.86, h = 0.64;
    x.fillText(num, cx * 256 + 128, cy * 256 + 138, 236);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const rr = r - b * h, ll = a * w; // `b` hacia el centro es la parte alta de la letra
      pos.push(Math.sin(g) * rr + Math.cos(g) * ll, SUELO + 0.012, Math.cos(g) * rr - Math.sin(g) * ll);
      uvs.push((cx + (a + 1) / 2) / 4, 1 - (cy + (1 - b) / 2) / 3);
    }
    idx.push(...[0, 1, 2, 0, 2, 3].map(k => k + i * 4));
  });
  const gn = new THREE.BufferGeometry();
  gn.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  gn.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  gn.setIndex(idx); gn.computeVertexNormals();
  const numeros = new THREE.Mesh(gn, new THREE.MeshStandardMaterial({ color: '#c79446', metalness: 0.9, roughness: 0.38, alphaMap: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  grupo.add(numeros);

  // Canto dentado, como un engranaje enorme, y molduras.
  const piezas = [], diente = bloque(0.62, 0.42, 0.5, 0.05), remache = new THREE.SphereGeometry(0.075, 7, 5);
  for (let i = 0; i < 120; i++) {
    const g = (i / 120) * Math.PI * 2;
    piezas.push([diente, matriz(Math.sin(g) * (BORDE.fuera + 0.2), SUELO - 0.3, Math.cos(g) * (BORDE.fuera + 0.2), 0, g), 0.9]);
    if (i % 2) piezas.push([remache, matriz(Math.sin(g) * (BORDE.dentro + 0.22), SUELO + 0.03, Math.cos(g) * (BORDE.dentro + 0.22)), 1.1]);
  }
  for (const [r, y, a] of [[BORDE.fuera, SUELO - 0.02, 0.09], [BORDE.fuera, SUELO - 0.62, 0.12], [BORDE.dentro, SUELO, 0.1], [BORDE.dentro, SUELO - 0.5, 0.08]])
    piezas.push([new THREE.TorusGeometry(r, a, 7, 200), matriz(0, y, 0, Math.PI / 2)]);
  for (const r of [BORDE.fuera, BORDE.dentro]) piezas.push([new THREE.CylinderGeometry(r, r, 0.6, 160, 1, true), matriz(0, SUELO - 0.3, 0), 0.7]);
  const canto = new THREE.Mesh(fundir(piezas, { escala: 0.5, semilla: 8 }), hierro.clone());
  canto.material.side = THREE.DoubleSide;
  grupo.add(canto);
  return grupo;
}

/** Fondo: una bóveda oscura con nubes de óxido, y estrellas lejanas. */
export function firmamento(detalle) {
  const grupo = new THREE.Group(), rn = azar(17), n = Math.round(3200 * detalle), pos = [], col = [];
  for (let i = 0; i < n; i++) {
    const y = rn() * 2 - 1, g = rn() * Math.PI * 2, r = Math.sqrt(1 - y * y) * 95, l = 0.12 + rn() ** 7 * 1.3;
    pos.push(Math.cos(g) * r, y * 95, Math.sin(g) * r);
    col.push(l, l * (0.82 + rn() * 0.12), l * (0.62 + rn() * 0.4));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const puntos = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.7, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  const boveda = new THREE.Mesh(new THREE.SphereGeometry(100, 40, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { ...comun, ruido: { value: texturaRuido } },
    vertexShader: 'varying vec3 vD; void main() { vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: /* glsl */`
      uniform sampler2D ruido; uniform float t; varying vec3 vD;
      void main() {
        vec3 d = normalize(vD); vec2 p = d.xz / (abs(d.y) + .55);
        float a = texture2D(ruido, p * .09 + t * .0005).r, b = texture2D(ruido, p * .21 - t * .0007).g;
        float nube = smoothstep(.38, .92, a * .66 + b * .44), bajo = exp(-abs(d.y + .08) * 3.2);
        vec3 c = vec3(.0042, .0034, .0036) + vec3(.040, .015, .008) * nube * (.2 + bajo) + vec3(.022, .010, .006) * bajo * a + vec3(.006, .010, .016) * smoothstep(.5, .8, b) * (1. - bajo);
        gl_FragColor = vec4(c, 1.);
      }`,
  }));
  boveda.renderOrder = -2; puntos.renderOrder = -1;
  grupo.add(boveda, puntos);
  return grupo;
}

/** Barcazas de hierro con faroles, de diseño propio, que cruzan sobre la galaxia. */
export function flota(brillo, cuantas) {
  const piezas = [], oro = [], pon = (g, m, t) => piezas.push([g, m, t]);
  pon(torno([[0, -0.72], [0.1, -0.72], [0.12, -0.6], [0.085, -0.52], [0.13, -0.3], [0.15, 0.05], [0.11, 0.4], [0.05, 0.75], [0.012, 1.25], [0, 1.3]], 8), matriz(0, 0, 0, 0, 0, 0, 1, 1, 0.72));
  for (const [y, r] of [[-0.42, 0.125], [-0.2, 0.148], [0.05, 0.156], [0.3, 0.13], [0.52, 0.092]]) pon(new THREE.TorusGeometry(r, 0.016, 5, 12), matriz(0, y, 0, Math.PI / 2, 0, 0, 1, 0.72, 1), 1.2);
  const vela = new THREE.Shape([[0, 0], [0.09, 0.1], [0.1, 0.3], [0, 0.52], [-0.1, 0.3], [-0.09, 0.1]].map(p => new THREE.Vector2(...p)));
  const aleta = new THREE.ExtrudeGeometry(vela, { depth: 0.012, bevelEnabled: false });
  for (const [y, e] of [[-0.45, 1.15], [-0.22, 0.95], [0, 0.72], [0.2, 0.5]]) pon(aleta, matriz(0, y, 0.06, Math.PI / 2, 0, 0, e), 0.9); // velamen dorsal
  for (const lado of [-1, 1]) for (const [y, e] of [[-0.5, 0.8], [-0.3, 0.6]]) pon(aleta, matriz(0, y, 0, Math.PI / 2, lado * 2.1, 0, e), 0.85);
  for (const x of [-0.07, 0, 0.07]) pon(torno([[0.02, 0], [0.045, -0.12], [0.038, -0.12], [0.015, 0]], 8), matriz(x, -0.7, 0), 0.6);
  for (let i = 0; i < 9; i++) for (const lado of [-1, 1]) oro.push([new THREE.SphereGeometry(0.011, 5, 4), matriz(lado * (0.135 - Math.abs(i - 3.4) * 0.006), -0.38 + i * 0.105, 0.03)]);
  const casco = fundir(piezas, { escala: 1.4, semilla: 5 }).rotateX(Math.PI / 2), faroles = fundir(oro).rotateX(Math.PI / 2);
  const luz = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff9c48').multiplyScalar(3) });
  const estela = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vUv; void main() { float a = pow(max(0., vUv.y), 2.2) * pow(max(0., 1. - abs(vUv.x - .5) * 2.), 2.); gl_FragColor = vec4(vec3(1.3, .42, .12) * a, a); }',
  });
  const cola = new THREE.PlaneGeometry(0.2, 4.2).rotateX(Math.PI / 2).translate(0, 0, -2.85);
  const grupo = new THREE.Group(), naves = [];
  for (let i = 0; i < cuantas; i++) {
    const nave = new THREE.Group(), motor = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo, color: new THREE.Color('#ff8a3a').multiplyScalar(1.4), blending: THREE.AdditiveBlending, depthWrite: false }));
    motor.scale.setScalar(0.62); motor.position.z = -0.85;
    nave.add(new THREE.Mesh(casco, laton), new THREE.Mesh(faroles, luz), new THREE.Mesh(cola, estela), new THREE.Mesh(cola.clone().rotateZ(Math.PI / 2), estela), motor);
    nave.scale.setScalar(0.8 + (i % 3) * 0.28);
    grupo.add(nave); naves.push(nave);
  }
  const p = new THREE.Vector3(), q = new THREE.Vector3();
  // Órbitas inclinadas, cada una con su ritmo.
  const en = (i, t, v) => { const g = i * 2.4 + t * (0.045 - i * 0.004) * (i % 2 ? -1 : 1), r = 7.4 + i * 1.5; return v.set(Math.cos(g) * r, 5.1 + i * 0.55 + Math.sin(g * 2 + i) * 0.8, Math.sin(g) * r * 0.86); };
  return { grupo, mueve(t) { naves.forEach((n, i) => { n.position.copy(en(i, t, p)); n.lookAt(grupo.localToWorld(en(i, t + 0.4, q))); }); } };
}
