import * as THREE from 'three';

import { azar } from './azar.js';
export { azar };

const gestor = new THREE.LoadingManager();
// Se cumple también si falla alguna imagen: mejor una piedra lisa que una app que no abre.
export const listo = new Promise(ok => { gestor.onLoad = ok; });
const cargador = new THREE.TextureLoader(gestor);

export function imagen(ruta, { color = false, repite = true, limite = 0 } = {}) {
  const t = cargador.load(new URL(`../recursos/${ruta}`, import.meta.url).href, textura => {
    if (!limite) return;
    // En el anillo de bolsillo la carta solo ocupa el interior de un arco.
    const foto = textura.image, escala = limite / Math.max(foto.width, foto.height);
    if (escala >= 1) return;
    const copia = document.createElement('canvas');
    copia.width = Math.round(foto.width * escala);
    copia.height = Math.round(foto.height * escala);
    copia.getContext('2d').drawImage(foto, 0, 0, copia.width, copia.height);
    textura.image = copia;
  });
  if (repite) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const relievePiedra = imagen('texturas/piedra-relieve.jpg');
const relieveMetal = imagen('texturas/metal-relieve.jpg');
export const texturaRuido = imagen('texturas/ruido.jpg');
export const texturaHumo = imagen('texturas/humo.jpg', { repite: false });

export const piedra = new THREE.MeshStandardMaterial({
  map: imagen('texturas/piedra-color.jpg', { color: true }),
  bumpMap: relievePiedra, bumpScale: 5, roughnessMap: relievePiedra, vertexColors: true,
});
const metal = (archivo, extra) => new THREE.MeshStandardMaterial({
  map: imagen(`texturas/${archivo}`, { color: true }),
  bumpMap: relieveMetal, bumpScale: 2.2, roughnessMap: relieveMetal, metalnessMap: relieveMetal, metalness: 1,
  vertexColors: true, ...extra,
});
export const hierro = metal('hierro-color.jpg');
export const laton = metal('laton-color.jpg');

/** Bloque con todos los cantos biselados, centrado en el origen. */
export function bloque(w, h, d, b = 0.014) {
  const x = w / 2, y = h / 2;
  const forma = new THREE.Shape([
    [-x + b, -y], [x - b, -y], [x, -y + b], [x, y - b], [x - b, y], [-x + b, y], [-x, y - b], [-x, -y + b],
  ].map(p => new THREE.Vector2(...p)));
  return new THREE.ExtrudeGeometry(forma, {
    depth: d - 2 * b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1,
  }).translate(0, 0, b - d / 2);
}

export const torno = (perfil, lados = 12) => new THREE.LatheGeometry(perfil.map(p => new THREE.Vector2(...p)), lados);

const _pos = new THREE.Vector3(), _giro = new THREE.Quaternion(), _euler = new THREE.Euler(), _esc = new THREE.Vector3();
export function matriz(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  return new THREE.Matrix4().compose(_pos.set(x, y, z), _giro.setFromEuler(_euler.set(rx, ry, rz)), _esc.set(sx, sy, sz));
}

/**
 * Une piezas `[geometría, matriz, tono]` en una sola malla. La textura se proyecta por caras y se mueve al azar
 * en cada pieza, así cada sillar parece una piedra distinta. `desgaste` desplaza las esquinas para que no queden perfectas.
 */
export function fundir(piezas, { escala = 1, desgaste = 0, variacion = 0.14, semilla = 1, tinte } = {}) {
  const rn = azar(semilla), planas = new Map();
  const plana = g => planas.get(g) ?? planas.set(g, g.index ? g.toNonIndexed() : g).get(g);
  const total = piezas.reduce((n, [g]) => n + plana(g).attributes.position.count, 0);
  const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), col = new Float32Array(total * 3), uv = new Float32Array(total * 2);
  const v = new THREE.Vector3(), n = new THREE.Vector3(), mn = new THREE.Matrix3();
  const golpe = (x, y, z, s) => { const q = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + s) * 43758.5453; return (q - Math.floor(q) - 0.5) * desgaste; };
  let i = 0;
  for (const [geo, m, tono = 1] of piezas) {
    const { position: { array: P, count }, normal: { array: N } } = plana(geo).attributes;
    const du = rn(), dv = rn(), s = rn() * 50, claro = tono * (1 + (rn() - 0.5) * 2 * variacion);
    mn.getNormalMatrix(m);
    for (let t = 0; t < count * 3; t += 9) {
      const ax = P[t + 3] - P[t], ay = P[t + 4] - P[t + 1], az = P[t + 5] - P[t + 2];
      const bx = P[t + 6] - P[t], by = P[t + 7] - P[t + 1], bz = P[t + 8] - P[t + 2];
      const cx = Math.abs(ay * bz - az * by), cy = Math.abs(az * bx - ax * bz), cz = Math.abs(ax * by - ay * bx);
      for (let k = t; k < t + 9; k += 3, i++) {
        const x = P[k], y = P[k + 1], z = P[k + 2];
        uv[i * 2] = (cx > cy && cx > cz ? z : x) * escala + du;
        uv[i * 2 + 1] = (cy > cx && cy > cz ? z : y) * escala + dv;
        v.set(x + golpe(x, y, z, s), y + golpe(y, z, x, s), z + golpe(z, x, y, s)).applyMatrix4(m).toArray(pos, i * 3);
        n.set(N[k], N[k + 1], N[k + 2]).applyMatrix3(mn).normalize().toArray(nor, i * 3);
        col.fill(claro * (tinte ? tinte(v, n) : 1), i * 3, i * 3 + 3);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

/** Lo que reflejan los metales: una cripta con velas a un lado y una ventana fría al otro. */
export function entorno(renderer) {
  const cripta = new THREE.Scene();
  const luz = (color, fuerza, x, y, z, w, h) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(fuerza), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    cripta.add(m);
  };
  cripta.add(new THREE.Mesh(new THREE.SphereGeometry(20, 16, 12), new THREE.MeshBasicMaterial({ color: '#0d0a09', side: THREE.BackSide })));
  luz('#ffb469', 9, -7, 2, 5, 1.2, 5);
  luz('#ff8a3c', 14, -4, -2, 8, 0.8, 0.8);
  luz('#ffc78a', 10, 6, 1, 7, 0.7, 2.4);
  luz('#7f93a6', 3.2, 8, 7, -5, 3, 8);
  luz('#a94020', 3, 0, -9, 0, 12, 12);
  luz('#cdbfa6', 2.4, 0, 10, 2, 5, 5);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const { texture } = pmrem.fromScene(cripta, 0.03);
  pmrem.dispose();
  return texture;
}
