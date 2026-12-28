import * as THREE from 'three';
import { azar, bloque, fundir, hierro, laton, matriz, piedra, texturaRuido, torno } from './materiales.js';
import { brasas, comun } from './particulas.js';
import { TAU, malla, grupo, aro, engranaje, ascua, halo } from './taller.js';
import { reliquiasImperio } from './reliquias-imperio.js';
import { reliquiasEjercitos } from './reliquias-ejercitos.js';
import { reliquiasFronteras } from './reliquias-fronteras.js';

/** Peana de piedra sobre la que flota cada objeto. */
const peana = () => malla([
  [torno([[0, 0], [0.5, 0], [0.5, 0.1], [0.44, 0.13], [0.46, 0.2], [0.36, 0.26], [0.3, 0.34], [0.33, 0.4], [0.42, 0.45], [0.42, 0.52], [0, 0.52]], 8), matriz()],
], piedra, { escala: 1.2, desgaste: 0.012 });

// ───────────────────────── I. Esfera armilar ─────────────────────────
function armilar() {
  const rn = azar(31), marcas = (r, n, ancho, grueso, sale = 0) => Array.from({ length: n }, (_, i) => {
    const g = (i / n) * TAU, l = i % 5 ? ancho * 0.45 : ancho * 0.85;
    return [new THREE.BoxGeometry(l, i % 5 ? 0.007 : 0.012, grueso), matriz(Math.cos(g) * (r + sale), Math.sin(g) * (r + sale), 0, 0, 0, g), 1.15];
  });
  // Fijo: meridiano, horizonte, brazos y pie.
  const fijo = [[aro(1.02, 0.1, 0.05), matriz()], [aro(1.1, 0.16, 0.035), matriz(0, 0, 0, Math.PI / 2)]];
  const pie = [[torno([[0, -1.62], [0.4, -1.62], [0.41, -1.57], [0.3, -1.52], [0.13, -1.47], [0.075, -1.4], [0.11, -1.34], [0.06, -1.28], [0.055, -1.18], [0.12, -1.12], [0.08, -1.06], [0, -1.06]], 24), matriz()]];
  for (let i = 0; i < 4; i++) {
    const g = (i / 4) * TAU + Math.PI / 4, brazo = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.05, -1.2, 0), new THREE.Vector3(1.12, -1.12, 0), new THREE.Vector3(1.1, -0.02, 0));
    fijo.push([new THREE.TubeGeometry(brazo, 22, 0.022, 7), matriz(0, 0, 0, 0, g)]);
    pie.push([new THREE.SphereGeometry(0.05, 12, 8), matriz(Math.cos(g) * 1.1, 0.03, -Math.sin(g) * 1.1)]);
    pie.push([new THREE.TorusGeometry(0.1, 0.028, 7, 14, 3.6), matriz(Math.cos(g) * 0.42, -1.6, -Math.sin(g) * 0.42, 0, g, 2.6), 0.95]);
  }
  const grados = [...marcas(1.02, 120, 0.09, 0.062), ...marcas(1.1, 120, 0.14, 0.045).map(([g, m, t]) => [g, matriz(0, 0, 0, Math.PI / 2).multiply(m), t])];

  // Jaula celeste: coluros, ecuador, trópicos, polares y la banda de la eclíptica.
  const R = 0.88, jaula = [[aro(R, 0.035, 0.03), matriz()], [aro(R, 0.035, 0.03), matriz(0, 0, 0, 0, Math.PI / 2)], [aro(R, 0.045, 0.045), matriz(0, 0, 0, Math.PI / 2)]];
  for (const y of [0.36, -0.36, 0.8, -0.8]) jaula.push([aro(R * Math.sqrt(1 - y * y), 0.026, 0.026), matriz(0, y * R, 0, Math.PI / 2)]);
  const banda = [[aro(R + 0.02, 0.018, 0.2), matriz(0, 0, 0, Math.PI / 2 + 0.41)]];
  for (let i = 0; i < 72; i++) {
    const g = (i / 72) * TAU, m = matriz(0, 0, 0, 0.41).multiply(matriz(Math.cos(g) * (R + 0.032), i % 6 ? 0.075 : 0, Math.sin(g) * (R + 0.032), 0, -g));
    banda.push([new THREE.BoxGeometry(0.012, i % 6 ? 0.035 : 0.19, 0.008), m, 0.55]);
    if (i % 6 === 3) banda.push([[() => new THREE.TorusGeometry(0.03, 0.008, 5, 12), () => new THREE.OctahedronGeometry(0.034), () => new THREE.TorusGeometry(0.03, 0.009, 4, 3)][(i / 6 | 0) % 3](), m.clone().multiply(matriz(0, -0.085, 0, 0, Math.PI / 2)), 0.5]);
  }
  banda.push([new THREE.CylinderGeometry(0.014, 0.014, 2.24, 8), matriz()], [new THREE.ConeGeometry(0.035, 0.16, 8), matriz(0, 1.19, 0)], [new THREE.SphereGeometry(0.045, 12, 8), matriz(0, 1.09, 0)], [new THREE.SphereGeometry(0.045, 12, 8), matriz(0, -1.03, 0)]);
  const celeste = grupo(malla(jaula, hierro), malla(banda, laton));

  // Cardán interior y mundos en sus brazos.
  const cardan = grupo(malla([[aro(0.64, 0.05, 0.028), matriz()], ...marcas(0.64, 60, 0.05, 0.036)], laton));
  const cardan2 = grupo(malla([[aro(0.55, 0.04, 0.05), matriz(0, 0, 0, Math.PI / 2)]], hierro));
  const mundos = Array.from({ length: 4 }, (_, i) => {
    const r = 0.27 + i * 0.075, tam = 0.028 + rn() * 0.022;
    const g = grupo(malla([[new THREE.CylinderGeometry(0.006, 0.006, r, 6), matriz(r / 2, 0, 0, 0, 0, Math.PI / 2)], [new THREE.SphereGeometry(tam, 16, 12), matriz(r, 0.03, 0), 1.1], [new THREE.TorusGeometry(tam * 1.6, 0.005, 4, 24), matriz(r, 0.03, 0, 1.2, 0.3)]], i % 2 ? hierro : laton));
    g.rotation.set((rn() - 0.5) * 0.5, rn() * TAU, (rn() - 0.5) * 0.5);
    return g;
  });
  const sol = ascua(0.17), chispas = brasas({ n: 26, sitio: r => [(r() - 0.5) * 0.2, 0, (r() - 0.5) * 0.2], tam: 0.028, sube: 0.9, vida: 3, semilla: 3 });
  const gira = grupo(celeste, cardan, cardan2, ...mundos, sol.malla, halo(1.5, '#ff7a2a', 0.85), chispas);
  gira.rotation.z = 0.41; // el eje inclinado, como el de la Tierra
  return {
    grupo: grupo(malla(fijo, hierro), malla(grados, laton), malla(pie, laton), gira), sube: 0.13,
    anima(t) {
      celeste.rotation.y = t * 0.12;
      cardan.rotation.set(t * 0.31, t * 0.17, 0); cardan2.rotation.set(-t * 0.23, 0, t * 0.27);
      mundos.forEach((m, i) => { m.rotation.y = i * 2 + t * (0.9 - i * 0.17); });
      return (sol.pulso.value = 0.92 + 0.12 * Math.sin(t * 1.7) + 0.05 * Math.sin(t * 7.1));
    },
  };
}

// ───────────────────────── II. Máquina partida ─────────────────────────
function maquina() {
  const M = 0.05, rn = azar(77);
  const rueda = (geo, mat, z, x = 0, y = 0) => { const m = malla([[geo, matriz()], [torno([[0, 0.06], [0.05, 0.05], [0.07, 0.02], [0.07, -0.02], [0.05, -0.05], [0, -0.06]], 12), matriz(0, 0, 0, Math.PI / 2), 1.15]], mat); m.position.set(x, y, z); return m; };
  const dist = (a, b) => ((a + b) * M) / 2;
  // Tren de ruedas: cada una engrana con la anterior, así que giran en sentido contrario y a su relación.
  const tren = [{ d: 34, z: -0.16, mat: hierro, x: -0.12, y: 0.1, o: { radios: 7, rotos: [3, 4, 5, 6, 20] } }];
  for (const [d, ang, z, mat, o] of [[18, -0.55, -0.16, laton, { radios: 5 }], [12, 0.75, -0.16, hierro, { radios: 0, buje: 0.4 }]]) {
    const p = tren.at(-1), D = dist(p.d, d);
    tren.push({ d, z, mat, o, x: p.x + Math.cos(ang) * D, y: p.y + Math.sin(ang) * D, ang });
  }
  tren.push({ d: 24, z: 0.2, mat: laton, x: -0.12, y: 0.1, o: { radios: 6, rotos: [10, 11] }, solo: -0.6 }, { d: 14, z: 0.2, mat: hierro, o: { radios: 4 }, x: -0.12 + Math.cos(2.5) * dist(24, 14), y: 0.1 + Math.sin(2.5) * dist(24, 14), solo: 0.6 * (24 / 14), ang: 2.5 });
  const ruedas = tren.map(k => rueda(engranaje(k.d, M, 0.1, k.o), k.mat, k.z, k.x, k.y));

  // Carcasa: dos placas caladas con el borde roto a la derecha.
  const placa = (z, roto) => {
    const pts = [];
    for (let i = 0; i <= 40; i++) { const g = 0.62 + (i / 40) * (TAU - 1.5); pts.push(new THREE.Vector2(Math.cos(g) * 1.02, Math.sin(g) * 1.02)); }
    for (const [x, y] of roto) pts.push(new THREE.Vector2(x, y));
    const f = new THREE.Shape(pts);
    for (let i = 0; i < 6; i++) { // ventanas ojivales alrededor
      const g = 1.05 + i * 0.74, h = new THREE.Path(), en = (u, v) => { const c = Math.cos(g), s = Math.sin(g); return [c * (0.56 + v) - s * u, s * (0.56 + v) + c * u]; };
      h.moveTo(...en(-0.13, 0)); h.lineTo(...en(-0.17, 0.17)); h.quadraticCurveTo(...en(-0.14, 0.29), ...en(0, 0.36)); h.quadraticCurveTo(...en(0.14, 0.29), ...en(0.17, 0.17)); h.lineTo(...en(0.13, 0)); h.closePath();
      f.holes.push(h);
    }
    f.holes.push(new THREE.Path().absarc(-0.12, 0.1, 0.3, 0, TAU, true));
    return [new THREE.ExtrudeGeometry(f, { depth: 0.05, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1, curveSegments: 14 }), matriz(0, 0, z)];
  };
  const caja = [placa(-0.34, [[0.72, -0.5], [0.52, -0.38], [0.6, -0.2], [0.42, -0.08], [0.56, 0.1], [0.46, 0.26], [0.7, 0.36]]), placa(0.34, [[0.6, -0.62], [0.4, -0.52], [0.46, -0.34], [0.24, -0.26], [0.36, -0.06], [0.3, 0.2], [0.52, 0.3], [0.5, 0.48]])];
  const adorno = [];
  for (let i = 0; i < 9; i++) {
    const g = 0.95 + i * 0.555;
    caja.push([new THREE.CylinderGeometry(0.032, 0.032, 0.76, 8), matriz(Math.cos(g) * 0.96, Math.sin(g) * 0.96, 0.03, Math.PI / 2)]);
    for (const z of [-0.37, 0.43]) adorno.push([new THREE.SphereGeometry(0.044, 10, 7), matriz(Math.cos(g) * 0.96, Math.sin(g) * 0.96, z)]);
  }
  const arcoLaton = new THREE.TorusGeometry(1.03, 0.028, 7, 80, TAU - 1.5);
  adorno.push([arcoLaton, matriz(0, 0, -0.31, 0, 0, 0.62)], [arcoLaton, matriz(0, 0, 0.37, 0, 0, 0.62)]);
  // Horno: el corazón que aún late, tras una reja.
  const horno = [[torno([[0.3, -0.42], [0.34, -0.38], [0.34, -0.3], [0.27, -0.27], [0.27, 0.27], [0.34, 0.3], [0.34, 0.38], [0.3, 0.42]], 28), matriz(-0.12, 0.1, 0.03, Math.PI / 2)]];
  for (let i = 0; i < 6; i++) { const g = (i / 6) * TAU; horno.push([new THREE.BoxGeometry(0.03, 0.3, 0.03), matriz(-0.12 + Math.cos(g) * 0.15, 0.1 + Math.sin(g) * 0.15, 0.44, 0, 0, g + Math.PI / 2)]); }
  horno.push([aro(0.12, 0.03, 0.04, 24), matriz(-0.12, 0.1, 0.44)]);
  const corazon = ascua(0.24, { vivo: '#ff5a18', vetas: 1.5 }); corazon.malla.position.set(-0.12, 0.1, 0.12);
  // Tubos y cables cortados que cuelgan del lado roto.
  const cables = [];
  for (const [a, b, c, r] of [[[0.3, -0.4, 0.1], [0.75, -0.3, 0.2], [0.72, -0.95, 0.12], 0.026], [[0.2, -0.3, -0.1], [0.6, -0.5, 0], [0.48, -1.12, 0.1], 0.018], [[0.3, 0.4, 0], [0.9, 0.5, 0.1], [0.98, 0.02, 0.18], 0.022], [[-0.5, -0.7, 0.2], [-0.4, -1.15, 0.3], [-0.05, -1.1, 0.2], 0.03], [[-0.62, 0.7, 0], [-0.9, 1.2, 0], [-0.3, 1.16, 0], 0.03]])
    cables.push([new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(...[a, b, c].map(p => new THREE.Vector3(...p))), 18, r, 7), matriz(), 0.8]);
  // Trozos arrancados que flotan a la derecha.
  const trozos = [[0.82, 0.34, 0.3, 0.16], [1, -0.16, 0.1, 0.12], [0.86, -0.5, 0.34, 0.1], [1.12, 0.14, -0.1, 0.09], [0.74, 0.04, 0.42, 0.075], [1.2, -0.42, 0, 0.06], [1.08, 0.5, 0.05, 0.07]].map(([x, y, z, e], i) => {
    const m = malla([[i % 3 === 0 ? new THREE.ExtrudeGeometry(new THREE.Shape([[-1, -0.6], [-0.2, -0.9], [0.9, -0.3], [0.7, 0.5], [0, 0.9], [-0.7, 0.4]].map(p => new THREE.Vector2(...p))), { depth: 0.4, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 1 }) : i % 3 === 1 ? bloque(1.4, 0.8, 0.5, 0.12) : new THREE.TorusGeometry(0.8, 0.22, 6, 10, 2.2), matriz()]], i % 2 ? laton : hierro);
    m.position.set(x, y, z); m.scale.setScalar(e); m.userData = { x, y, giro: rn() * 0.6 + 0.2, fase: rn() * TAU };
    return m;
  });
  const chispas = brasas({ n: 34, sitio: r => [0.4 + r() * 0.4, -0.4 + r() * 0.7, r() * 0.3], tam: 0.024, sube: 1, vida: 2.6, semilla: 8 }), luzHorno = halo(1.7, '#ff5c1a', 0.7);
  luzHorno.position.set(-0.12, 0.1, 0.3);
  return {
    grupo: grupo(...ruedas, malla(caja, hierro), malla(adorno, laton), malla(horno, hierro), malla(cables, hierro), corazon.malla, luzHorno, chispas, ...trozos), sube: 0.06,
    anima(t) {
      // Latido doble; la maquinaria solo avanza con cada golpe, y a tirones.
      const c = t / 1.9, f = c % 1, golpe = Math.exp(-((f - 0.12) ** 2) / 0.0018) + 0.65 * Math.exp(-((f - 0.3) ** 2) / 0.003);
      const avance = Math.floor(c) + THREE.MathUtils.smootherstep(f, 0.08, 0.2) * 1.12 - THREE.MathUtils.smoothstep(f, 0.2, 0.34) * 0.12;
      let g = avance * (TAU / 34) * 2;
      ruedas.forEach((r, i) => {
        const k = tren[i];
        if (k.solo) { r.rotation.z = avance * k.solo * (TAU / 24) * 2 + (k.ang ? Math.PI / 14 : 0); return; }
        if (i) g = -g * (tren[i - 1].d / k.d);
        r.rotation.z = g + (i ? k.ang + Math.PI / k.d : 0);
      });
      for (const m of trozos) {
        const { x, y, giro, fase } = m.userData;
        m.position.x = x + golpe * 0.035 * x + Math.sin(t * 0.6 + fase) * 0.02; m.position.y = y + Math.sin(t * 0.8 + fase) * 0.035;
        m.rotation.set(t * giro * 0.5 + fase, t * giro * 0.4, fase);
      }
      luzHorno.material.uniforms.fuerza.value = 0.3 + golpe * 0.85;
      return (corazon.pulso.value = 0.35 + golpe * 1.15);
    },
  };
}

// ───────────────────────── III. Corona sobre el mapa de bronce ─────────────────────────
function corona() {
  const rn = azar(12), S = 1024, lienzo = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c.getContext('2d'); };
  const color = lienzo(), relieve = lienzo();
  color.fillStyle = color.createPattern(laton.map.image, 'repeat'); color.fillRect(0, 0, S, S);
  color.fillStyle = 'rgba(38,20,8,.5)'; color.fillRect(0, 0, S, S);
  relieve.fillStyle = '#999'; relieve.fillRect(0, 0, S, S);
  const graba = (dibuja, ancho, a = 0.8) => { for (const c of [color, relieve]) { c.strokeStyle = c === color ? `rgba(14,7,3,${a})` : '#222'; c.lineWidth = ancho; c.beginPath(); dibuja(c); c.stroke(); } };
  const mundos = [{ x: 0, y: 0, r: 0, de: -1 }]; // rutas que se ramifican desde el centro
  for (let i = 0; mundos.length < 74 && i < 4000; i++) {
    const r = 0.1 + Math.sqrt(rn()) * 0.8, g = rn() * TAU, x = Math.cos(g) * r, y = Math.sin(g) * r;
    if (mundos.some(m => Math.hypot(m.x - x, m.y - y) < 0.085)) continue;
    let de = 0, d = 9;
    mundos.forEach((m, k) => { const q = Math.hypot(m.x - x, m.y - y); if (m.r < r && q < d) { d = q; de = k; } });
    if (d < 0.24) mundos.push({ x, y, r, de });
  }
  const px = v => (v * 0.93 + 1) * (S / 2);
  for (const r of [0.2, 0.4, 0.6, 0.8]) graba(c => c.arc(S / 2, S / 2, r * S * 0.465, 0, TAU), 2.5, 0.55);
  for (const [r, a] of [[0.9, 5], [0.98, 7], [1.035, 4]]) graba(c => c.arc(S / 2, S / 2, r * S * 0.465, 0, TAU), a);
  for (let i = 0; i < 120; i++) { const g = (i / 120) * TAU, a = i % 10 ? 0.945 : 0.915; graba(c => { c.moveTo(S / 2 + Math.cos(g) * a * S * 0.465, S / 2 + Math.sin(g) * a * S * 0.465); c.lineTo(S / 2 + Math.cos(g) * 0.98 * S * 0.465, S / 2 + Math.sin(g) * 0.98 * S * 0.465); }, i % 10 ? 2 : 4); }
  for (let i = 0; i < 12; i++) { const g = (i / 12) * TAU; graba(c => { c.moveTo(S / 2 + Math.cos(g) * S * 0.05, S / 2 + Math.sin(g) * S * 0.05); c.lineTo(S / 2 + Math.cos(g) * S * 0.418, S / 2 + Math.sin(g) * S * 0.418); }, 1.5, 0.4); }
  for (const m of mundos) if (m.de >= 0) graba(c => { c.moveTo(px(mundos[m.de].x), px(mundos[m.de].y)); c.lineTo(px(m.x), px(m.y)); }, 4);
  for (const m of mundos) graba(c => c.arc(px(m.x), px(m.y), m.r ? 6 : 15, 0, TAU), 5);
  const map = new THREE.CanvasTexture(color.canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const plato = new THREE.Mesh(new THREE.CircleGeometry(1, 72).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map, bumpMap: new THREE.CanvasTexture(relieve.canvas), bumpScale: 4, metalness: 0.92, roughness: 0.42 }));
  plato.position.y = 0.042; plato.receiveShadow = true;
  const mesa = [[torno([[0, -0.1], [0.72, -0.1], [0.9, -0.06], [1.02, -0.05], [1.05, 0], [1.02, 0.055], [0.985, 0.04]], 72), matriz()], [torno([[0, -0.95], [0.46, -0.95], [0.47, -0.88], [0.34, -0.83], [0.15, -0.74], [0.1, -0.6], [0.16, -0.52], [0.09, -0.44], [0.11, -0.26], [0.3, -0.14], [0.34, -0.09]], 28), matriz()]];
  for (let i = 0; i < 8; i++) { const g = (i / 8) * TAU; mesa.push([new THREE.TorusGeometry(0.17, 0.02, 6, 16, 2.5), matriz(Math.cos(g) * 0.42, -0.16, -Math.sin(g) * 0.42, 0, g, 2.7), 0.9], [new THREE.SphereGeometry(0.03, 10, 7), matriz(Math.cos(g) * 1.045, 0, -Math.sin(g) * 1.045), 1.1]); }

  // Luces de los mundos y chispa que recorre las rutas, según la distancia al centro.
  const frente = { value: 0 }, pos = [], dat = [];
  const pon = (x, y, r, tam) => { pos.push(x * 0.93, 0.055, y * 0.93); dat.push(r, tam); };
  for (const m of mundos) {
    pon(m.x, m.y, m.r, m.r ? 0.075 : 0.17);
    if (m.de >= 0) { const o = mundos[m.de], n = Math.ceil(Math.hypot(m.x - o.x, m.y - o.y) / 0.016); for (let i = 1; i < n; i++) pon(o.x + ((m.x - o.x) * i) / n, o.y + ((m.y - o.y) * i) / n, o.r + ((m.r - o.r) * i) / n, 0.017); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('dato', new THREE.Float32BufferAttribute(dat, 2));
  const luces = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...comun, frente },
    vertexShader: /* glsl */`
      attribute vec2 dato; uniform float t, alto, frente; varying float vE;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        vE = smoothstep(0., .05, frente - dato.x) * (.75 + 2.2 * smoothstep(.16, .0, frente - dato.x) + .2 * sin(t * 3. + dato.x * 70.));
        gl_PointSize = dato.y * length(modelMatrix[0].xyz) * alto * projectionMatrix[1][1] * .5 / -mv.z * (.8 + .4 * vE);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: 'varying float vE; void main() { float r = max(0., 1. - length(gl_PointCoord - .5) * 2.); gl_FragColor = vec4(vec3(1.5, .72, .24) * (r * r * .5 + pow(r, 6.) * 2.) * vE, 1.); }',
  }));
  luces.frustumCulled = false;

  // Corona radiada, como las de los emperadores romanos.
  const aroCorona = [[aro(0.4, 0.035, 0.13), matriz(0, 0, 0, Math.PI / 2)], [aro(0.41, 0.06, 0.022), matriz(0, 0.065, 0, Math.PI / 2), 1.15], [aro(0.41, 0.06, 0.022), matriz(0, -0.065, 0, Math.PI / 2), 1.15]];
  const hoja = l => new THREE.ExtrudeGeometry(new THREE.Shape([[0, 0.028], [l * 0.24, 0.05], [l, 0], [l * 0.24, -0.05], [0, -0.028]].map(p => new THREE.Vector2(...p))), { depth: 0.006, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 1 }).rotateX(Math.PI / 2);
  const larga = hoja(0.62), corta = hoja(0.36), gemas = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU, m = matriz(0, 0, 0, 0, a).multiply(matriz(0.42, 0.05, 0, 0, 0, i % 2 ? 0.95 : 0.62));
    aroCorona.push([i % 2 ? corta : larga, m, i % 2 ? 0.95 : 1.12]);
    if (i % 2 === 0) { aroCorona.push([aro(0.034, 0.014, 0.02, 14), matriz(0, 0, 0, 0, a).multiply(matriz(0.425, 0, 0, 0, Math.PI / 2))]); gemas.push([new THREE.OctahedronGeometry(0.026, 1), matriz(Math.cos(a) * 0.426, 0, -Math.sin(a) * 0.426)]); }
    else aroCorona.push([new THREE.SphereGeometry(0.013, 8, 6), matriz(Math.cos(a) * 0.424, 0, -Math.sin(a) * 0.424)]);
  }
  const rubi = new THREE.MeshStandardMaterial({ color: '#3a0705', emissive: '#ff3c12', emissiveIntensity: 1.1, roughness: 0.15, metalness: 0.1 });
  const pieza = grupo(malla(aroCorona, laton, { escala: 1.6 }), new THREE.Mesh(fundir(gemas), rubi), halo(1.5, '#ffb057', 0.28));
  // Haz que baja de la corona al mapa.
  const haz = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.05, 0.72, 40, 1, true), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...comun, ruido: { value: texturaRuido } },
    vertexShader: 'varying vec2 vUv; varying vec3 vN, vV; void main() { vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform sampler2D ruido; uniform float t; varying vec2 vUv; varying vec3 vN, vV; void main() { float n = texture2D(ruido, vUv * vec2(2., .5) + vec2(t * .01, t * .05)).g; float a = pow(abs(dot(vN, vV)), 1.6) * smoothstep(1., .5, vUv.y) * (.25 + n) * .34; gl_FragColor = vec4(vec3(1., .55, .2) * a, a); }',
  }));
  haz.position.y = 0.41;
  return {
    grupo: grupo(plato, malla(mesa, laton), luces, pieza, haz), sube: -0.04,
    anima(t) {
      const f = (t % 17) / 17; // la conquista avanza, se sostiene y vuelve a empezar
      frente.value = f < 0.72 ? 1.25 * (f / 0.72) ** 1.25 : 1.25 * (1 - THREE.MathUtils.smoothstep(f, 0.9, 1));
      pieza.position.y = 0.86 + Math.sin(t * 0.9) * 0.03; pieza.rotation.y = -t * 0.22;
      return 0.8 + 0.1 * Math.sin(t * 2.2);
    },
  };
}

const TALLER = {
  'galaxia-en-guerra': [armilar, '#ff7a2c'],
  'antes-del-imperio': [maquina, '#ff5a1c'],
  'emperador-gran-cruzada': [corona, '#ffb060'],
  ...reliquiasImperio,
  ...reliquiasEjercitos,
  ...reliquiasFronteras,
};
export const tieneObjeto = id => id in TALLER;

/** Objeto de un tema sobre su peana. `anima(t)` devuelve cuánta luz da en ese instante. */
export function objeto(id) {
  const [haz, color] = TALLER[id], o = haz();
  const pie = peana(), cuerpo = grupo(o.grupo), raiz = grupo(pie, cuerpo);
  cuerpo.scale.setScalar(0.54); cuerpo.position.y = 1.36 + o.sube;
  return { raiz, cuerpo, color, anima: o.anima };
}
