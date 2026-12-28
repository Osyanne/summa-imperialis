import * as THREE from 'three';
import { azar, bloque, fundir, matriz, piedra, torno } from './materiales.js';
import { comun } from './particulas.js';

// El vano: medio ancho, altura de la jamba y desplazamiento del centro de las dos curvas.
export const VANO = { a: 0.78, h: 1.5, c: 0.5 };
export const CLAVE = VANO.h + Math.sqrt((VANO.a + VANO.c) ** 2 - VANO.c ** 2); // punta del arco
export const SUELO = -0.42; // las gradas bajan desde 0 hasta aquí

/** Línea de un arco apuntado, del suelo a la izquierda al suelo a la derecha. `d` la separa hacia fuera. */
export class Ojiva extends THREE.Curve {
  constructor(d = 0) {
    super();
    this.R = VANO.a + VANO.c + d;
    this.x = VANO.a + d;
    this.curva = this.R * Math.acos(VANO.c / this.R);
    this.medio = VANO.h + this.curva;
  }
  en(s, v = new THREE.Vector3()) {
    const lado = s > this.medio ? 1 : -1, r = lado > 0 ? 2 * this.medio - s : s;
    if (r < VANO.h) return v.set(lado * this.x, r, 0);
    const g = (r - VANO.h) / this.R;
    return v.set(lado * (this.R * Math.cos(g) - VANO.c), VANO.h + this.R * Math.sin(g), 0);
  }
  angulo(s) {
    const lado = s > this.medio ? 1 : -1, r = lado > 0 ? 2 * this.medio - s : s;
    return lado * (Math.max(0, r - VANO.h) / this.R - Math.PI / 2);
  }
  getPoint(t, v) { return this.en(t * 2 * this.medio, v); }
}

/** Contorno del vano como forma plana, para la pintura y su recorte. */
export function formaVano(d = 0) {
  const o = new Ojiva(d);
  return new THREE.Shape(Array.from({ length: 49 }, (_, i) => o.getPoint(i / 48)).map(p => new THREE.Vector2(p.x, p.y)));
}

const FONDO = -0.34;
const GABLETE = { x: 1.62, y: 2.08, punta: 4.5 };

function construir(ligero) {
  const rn = azar(7), piezas = [];
  const pon = (geo, m, tono) => piezas.push([geo, m, tono]);
  // En vertical las juntas apenas ocupan un píxel. Conserva el perfil y el calado.
  const sillar = ligero ? (x, y, z) => new THREE.BoxGeometry(x, y, z) : bloque;

  // Roscas de sillares: cada una sale más hacia delante que la anterior, como en una portada abocinada.
  for (const [d, w, z, largo] of [[0, 0.17, 0, 0.2], [0.17, 0.2, 0.14, 0.27], [0.37, 0.24, 0.27, 0.33], [0.63, 0.13, 0.38, 0.24]]) {
    const o = new Ojiva(d + w / 2);
    for (const [ini, tramo] of [[0, VANO.h], [VANO.h, o.curva], [o.medio, o.curva], [o.medio + o.curva, VANO.h]]) {
      const n = Math.max(1, Math.round(tramo / largo)), l = tramo / n, geo = sillar(l * 0.985, w, z - FONDO, 0.013);
      for (let i = 0; i < n; i++) {
        const s = ini + (i + 0.5) * l, p = o.en(s);
        pon(geo, matriz(p.x, p.y, (z + FONDO) / 2 + (rn() - 0.5) * 0.014, 0, 0, o.angulo(s) + (rn() - 0.5) * 0.012), 0.82 + z * 0.55);
      }
    }
  }

  // Columnillas que suben por la jamba y siguen por la curva, con basa y capitel.
  const basa = torno([[0, 0], [0.1, 0], [0.1, 0.05], [0.085, 0.07], [0.095, 0.1], [0.075, 0.13], [0.062, 0.14], [0.07, 0.16], [0.05, 0.18]], 10);
  const capitel = torno([[0.046, -0.2], [0.064, -0.185], [0.05, -0.17], [0.05, -0.12], [0.062, -0.05], [0.095, 0]], 10);
  const hoja = new THREE.TorusGeometry(0.026, 0.013, 5, 7, 4.2);
  const abaco = bloque(0.21, 0.05, 0.21, 0.012);
  for (const [d, z, r] of [[0.16, 0.05, 0.042], [0.37, 0.19, 0.05], [0.63, 0.33, 0.05]]) {
    pon(new THREE.TubeGeometry(new Ojiva(d), ligero ? 32 : 84, r, ligero ? 4 : 7), matriz(0, 0, z), 1.02);
    for (const lado of [-1, 1]) {
      const x = lado * (VANO.a + d);
      if (ligero) { pon(abaco, matriz(x, VANO.h, z), 1.1); continue; }
      pon(basa, matriz(x, 0, z), 0.95);
      pon(capitel, matriz(x, VANO.h, z), 1.08);
      pon(abaco, matriz(x, VANO.h + 0.02, z), 1.1);
      for (let i = 0; i < 7; i++) {
        const g = (i / 7) * Math.PI * 2;
        pon(hoja, matriz(x + Math.sin(g) * 0.085, VANO.h - 0.045, z + Math.cos(g) * 0.085, 0, g - Math.PI / 2, 0.6), 1.12);
      }
    }
  }

  // Lóbulos: la puntilla de piedra que cuelga dentro del arco.
  const fuera = new Ojiva(0.03), dentro = [], borde = [], N = ligero ? 42 : 120;
  for (let i = 0; i <= N; i++) {
    const s = VANO.h - 0.02 + (i / N) * (2 * fuera.curva + 0.04), p = fuera.en(s), g = fuera.angulo(s) + Math.PI / 2;
    const sale = 0.055 + 0.13 * (1 - Math.abs(Math.sin((i / N) * Math.PI * 7)) ** 0.62) * Math.sin((i / N) * Math.PI) ** 0.25;
    borde.push(new THREE.Vector2(p.x, p.y));
    dentro.push(new THREE.Vector2(p.x - Math.cos(g) * sale, p.y - Math.sin(g) * sale));
  }
  const biselado = { bevelEnabled: !ligero, bevelThickness: 0.016, bevelSize: 0.012, bevelSegments: 1, curveSegments: 6 };
  pon(new THREE.ExtrudeGeometry(new THREE.Shape([...borde, ...dentro.reverse()]), { depth: 0.07, ...biselado }), matriz(0, 0, -0.16), 0.9);

  // Gablete: el triángulo de encima, con un trébol calado.
  const { x: gx, y: gy, punta } = GABLETE, tras = new Ojiva(0.5), pared = [[-gx, gy], [0, punta], [gx, gy]].map(p => new THREE.Vector2(...p));
  for (let i = 60; i >= 0; i--) { const p = tras.getPoint(i / 60); if (p.y > gy) pared.push(new THREE.Vector2(p.x, p.y)); }
  const panel = new THREE.Shape(pared);
  panel.holes.push(new THREE.Path(Array.from({ length: 48 }, (_, i) => {
    const g = (i / 48) * Math.PI * 2, r = 0.085 + 0.095 * Math.abs(Math.cos(1.5 * (g - Math.PI / 2)));
    return new THREE.Vector2(Math.cos(g) * r, 3.83 + Math.sin(g) * r);
  })));
  pon(new THREE.ExtrudeGeometry(panel, { depth: 0.24, ...biselado }), matriz(0, 0, -0.06), 0.85);
  const cresta = new THREE.TorusGeometry(0.06, 0.027, 6, 9, 4.4), largo = Math.hypot(gx, punta - gy), sube = Math.atan2(punta - gy, gx);
  for (const lado of [-1, 1]) {
    for (const [ancho, sale, z] of [[0.13, 0.05, 0.3], [0.07, -0.05, 0.36]]) {
      const n = ligero ? 1 : 7, geo = sillar(largo / n - 0.006, ancho, z + 0.12, 0.014);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        pon(geo, matriz(lado * (gx * (1 - t) + Math.sin(sube) * sale), gy + (punta - gy) * t + Math.cos(sube) * sale, z / 2 - 0.06, 0, 0, -lado * sube), 1.02);
      }
    }
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.6) / 7.4;
      if (!ligero) pon(cresta, matriz(lado * (gx * (1 - t) + 0.13), gy + (punta - gy) * t + 0.1, 0.12, 0, lado > 0 ? 0 : Math.PI, 0.3), 1.1);
    }
  }

  // Florones: remate de la punta y de los pináculos.
  const floron = torno([[0, 0], [0.05, 0], [0.035, 0.08], [0.075, 0.11], [0.03, 0.15], [0.03, 0.24], [0.06, 0.29], [0, 0.4]], 8);
  const petalo = new THREE.TorusGeometry(0.055, 0.024, 5, 8, 4);
  const remate = (x, y, z, e) => {
    pon(floron, matriz(x, y, z, 0, 0, 0, e), 1.1);
    if (ligero) return;
    for (let i = 0; i < 4; i++) {
      const g = (i * Math.PI) / 2;
      pon(petalo, matriz(x + Math.cos(g) * 0.085 * e, y + 0.17 * e, z - Math.sin(g) * 0.085 * e, 0, g, 0.5, e), 1.12);
    }
  };
  remate(0, punta + 0.03, 0.1, 1.35);

  // Pináculos a los lados.
  const cubo = sillar(0.34, 0.4, 0.34, 0.02), faja = sillar(0.42, 0.06, 0.42, 0.018), nicho = sillar(0.19, 0.3, 0.05, 0.02);
  const aguja = new THREE.ConeGeometry(0.2, 1.15, 4, 5).rotateY(Math.PI / 4), frontis = new THREE.CylinderGeometry(0.001, 0.2, 0.26, 3, 1).scale(1, 1, 0.35);
  for (const lado of [-1, 1]) {
    const x = lado * 1.79, z = 0.06;
    for (let i = 0; i < 7; i++) {
      pon(cubo, matriz(x, 0.2 + i * 0.4, z, 0, (rn() - 0.5) * 0.03), 0.95);
      if (i % 2 === 0) pon(nicho, matriz(x, 0.2 + i * 0.4, z + 0.17), 0.55);
    }
    for (const y of [0.03, 0.82, 1.62, 2.42, 2.82]) pon(faja, matriz(x, y, z), 1.08);
    for (let i = 0; i < 4; i++) {
      const g = (i * Math.PI) / 2;
      pon(frontis, matriz(x + Math.sin(g) * 0.17, 2.97, z + Math.cos(g) * 0.17, 0, g), 1.05);
    }
    pon(aguja, matriz(x, 3.42, z), 1);
    if (ligero) { remate(x, 3.96, z, 0.72); continue; }
    for (let i = 0; i < 4; i++) {
      for (const [sx, sz, g] of [[1, 1, -0.785], [-1, 1, -2.356], [1, -1, 0.785], [-1, -1, 2.356]]) {
        const r = 0.17 * (1 - i / 4.6);
        pon(cresta, matriz(x + sx * r, 3.02 + i * 0.23, z + sz * r, 0, g, 0.3, 0.62), 1.1);
      }
    }
    remate(x, 3.96, z, 0.72);
  }

  // Clave: el sillar que cierra el arco.
  pon(torno([[0, 0.12], [0.05, 0.11], [0.075, 0.07], [0.13, 0.055], [0.14, 0]], 12), matriz(0, CLAVE + 0.74, 0.4, Math.PI / 2), 1.15);

  // Gradas.
  for (const [i, ancho, fondo] of [[0, 4.2, 1.15], [1, 4.75, 1.75], [2, 5.3, 2.35]]) {
    const n = ligero ? 1 : 7 + i;
    for (let k = 0; k < n; k++) {
      const w = (ancho / n) * 0.992;
      pon(sillar(w, 0.135, fondo, 0.02), matriz(-ancho / 2 + (k + 0.5) * (ancho / n), -0.07 - i * 0.14, 0.2 + (rn() - 0.5) * 0.02, 0, (rn() - 0.5) * 0.006), 0.92 - i * 0.05);
    }
  }

  return fundir(piezas, {
    escala: 0.8, desgaste: 0.016, semilla: 3,
    // El hollín se acumula en lo hundido y al pie.
    tinte: (v, n) => (0.62 + 0.38 * THREE.MathUtils.smoothstep(v.z, -0.2, 0.34)) * (0.72 + 0.28 * THREE.MathUtils.smoothstep(v.y, -0.3, 0.9)) * (n.y < -0.5 ? 0.6 : 1),
  });
}

/** `n` arcos iguales en una sola malla; cada uno se coloca con `setMatrixAt`. */
export function arcos(n, ligero = false) {
  const malla = new THREE.InstancedMesh(construir(ligero), piedra, n);
  malla.castShadow = malla.receiveShadow = true;
  return malla;
}

/** Sitios de las velas de un arco: `[x, y, z, alto]`. */
export function velas() {
  const rn = azar(21), sitios = [];
  for (const lado of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const grada = i % 3, x = lado * (1.02 + rn() * 1.1 + grada * 0.12), z = 0.62 + grada * 0.31 + rn() * 0.08;
      sitios.push([x, -0.14 * grada, z, 0.12 + rn() * 0.3]);
    }
    sitios.push([lado * 1.79, 0.85, 0.26, 0.14], [lado * 1.71, 1.65, 0.25, 0.1]);
  }
  return sitios;
}

/** Cera de las velas, más clara cuanto más cerca de la llama. */
export function cirios(sitios, ligero = false) {
  const g = ligero ? torno([[0.052, 0], [0.045, 0.8], [0.046, 1], [0, 0.95]], 5)
    : torno([[0, 0], [0.052, 0], [0.047, 0.1], [0.044, 0.82], [0.052, 0.88], [0.046, 0.97], [0.03, 1], [0.018, 0.94], [0, 0.93]], 8);
  const { position: p } = g.attributes, col = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    c.set('#120a05').lerp(new THREE.Color('#ffae5c').multiplyScalar(1.35), Math.max(0, p.getY(i) * 1.15 - 0.15) ** 2.4);
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ vertexColors: true }), sitios.length);
  sitios.forEach(([x, y, z, alto], i) => m.setMatrixAt(i, matriz(x, y, z, 0, i, 0, 1, alto, 1)));
  m.frustumCulled = false;
  return m;
}

/** El título del tema, grabado en la rosca del arco. `enciende` lo va prendiendo de izquierda a derecha. */
export function cinta(texto, foto) {
  const W = 2048, H = 92, lienzo = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d'); };
  const color = lienzo(), brasa = lienzo();
  color.fillStyle = color.createPattern(foto, 'repeat'); color.fillRect(0, 0, W, H);
  color.fillStyle = 'rgba(20,14,10,.35)'; color.fillRect(0, 0, W, H);
  brasa.fillStyle = '#000'; brasa.fillRect(0, 0, W, H);
  const escribe = (c, tinta, dx, dy) => {
    c.fillStyle = tinta; c.font = '600 82px "Grenze Gotisch"'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.letterSpacing = '6px';
    c.fillText(texto, W / 2 + dx, H / 2 + 4 + dy, W * 0.96);
  };
  escribe(color, 'rgba(205,180,150,.55)', 2, 3); escribe(color, '#0d0806', 0, 0); escribe(brasa, '#fff', 0, 0);
  const N = 90, dentro = new Ojiva(0.385), fuera = new Ojiva(0.605), pos = [], nor = [], uv = [], idx = [], v = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    for (const [o, y] of [[dentro, 0], [fuera, 1]]) {
      o.en(VANO.h + (i / N) * 2 * o.curva, v);
      pos.push(v.x, v.y, 0.292); nor.push(0, 0, 1); uv.push(i / N, y);
    }
    if (i < N) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  const map = new THREE.CanvasTexture(color.canvas), emissiveMap = new THREE.CanvasTexture(brasa.canvas), enciende = { value: 0 };
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = emissiveMap.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.9, emissive: '#ff6a1f', emissiveIntensity: 2.6, emissiveMap });
  m.onBeforeCompile = s => {
    s.uniforms.enciende = enciende; s.uniforms.t = comun.t;
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float enciende, t;\nvoid main() {')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float frente = enciende * 1.15 - vEmissiveMapUv.x;
        totalEmissiveRadiance *= smoothstep(0., .03, frente) * (.62 + 2.4 * smoothstep(.14, .0, frente) + .12 * sin(t * 2.3 + vEmissiveMapUv.x * 40.));`);
  };
  const malla = new THREE.Mesh(g, m);
  malla.receiveShadow = true;
  return { malla, enciende };
}
