import * as THREE from 'three';
import { bloque, hierro, laton, matriz, torno } from './materiales.js';
import { TAU, aro, ascua, grupo, halo, malla } from './taller.js';

const talla = (forma, fondo, bisel) => new THREE.ExtrudeGeometry(forma, {
  depth: fondo - 2 * bisel, bevelThickness: bisel, bevelSize: bisel, bevelOffset: -bisel, bevelSegments: 2,
}).translate(0, 0, bisel - fondo / 2);
const poligono = puntos => new THREE.Shape(puntos.map(p => new THREE.Vector2(...p)));
const esmalte = (color, luz) => new THREE.MeshStandardMaterial({
  color, emissive: luz, roughness: 0.19, metalness: 0.28, flatShading: true,
});

// VII. Las dos lanzas sujetan un escudo abombado. Siete luces laten en su orla.
function escudo() {
  const acero = [], oro = [], gemas = [];
  const asta = torno([[0, -1.3], [0.045, -1.22], [0.035, -1.14], [0.034, 0.96], [0.06, 1.06], [0, 1.06]]);
  const hoja = talla(poligono([[-0.03, 1], [-0.108, 1.15], [0, 1.61], [0.108, 1.15], [0.03, 1]]), 0.054, 0.012);
  const collar = torno([[0, -0.06], [0.061, -0.06], [0.072, -0.042], [0.045, 0], [0.078, 0.05], [0.078, 0.073], [0, 0.073]]);
  const paño = new THREE.MeshStandardMaterial({ color: '#a71d0b', roughness: 0.88, side: THREE.DoubleSide });
  const cintas = [-1, 1].map(lado => {
    const z = -0.21 + lado * 0.049, angulo = -lado * 0.72, en = m => matriz(0, 0, z, 0, 0, angulo).multiply(m);
    acero.push([asta, en(matriz())], [hoja, en(matriz()), 2.2]);
    oro.push([collar, en(matriz(0, 0.98, 0))], [collar, en(matriz(0, -1.17, 0))],
      [new THREE.OctahedronGeometry(1), en(matriz(0, 1.24, 0, 0, 0, 0, 0.042, 0.32, 0.052))]);
    // El borde cosido queda fijo a la lanza. El resto del paño recibe la onda con retardo.
    const cinta = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.84, 4, 18), paño);
    cinta.position.set(lado * 0.635, 0.71, z);
    cinta.castShadow = cinta.receiveShadow = true;
    return cinta;
  });
  acero.push([torno([[0, -0.085], [0.78, -0.085], [0.84, -0.06], [0.84, 0.03], [0.64, 0.085], [0.29, 0.16], [0, 0.18]], 48), matriz(0, 0, 0, Math.PI / 2)]);
  oro.push([aro(0.82, 0.096, 0.16, 36), matriz(0, 0, -0.006)], [aro(0.61, 0.024, 0.038, 32), matriz(0, 0, 0.095)],
    [aro(0.24, 0.072, 0.105, 22), matriz(0, 0, 0.184)], [aro(0.51, 0.052, 0.046, 26), matriz(0, 0, -0.092)]);
  const remache = new THREE.SphereGeometry(0.024, 8, 5), rayo = new THREE.OctahedronGeometry(1);
  const cerco = aro(0.054, 0.02, 0.05, 9);
  for (let i = 0; i < 28; i++) {
    const a = i * TAU / 28, radial = (...p) => matriz(0, 0, 0, 0, 0, a).multiply(matriz(...p));
    acero.push([remache, radial(0, 0.821, 0.072), 1.8]);
    oro.push([remache, radial(0, 0.702, -0.085)]);
    if (i % 2 === 0) oro.push([rayo, radial(0, 0.373, 0.14, -0.19, 0, 0, 0.087, i % 4 ? 0.15 : 0.23, 0.07)]);
    if (i % 4 === 0) {
      oro.push([cerco, radial(0, 0.692, 0.077)]);
      gemas.push([new THREE.IcosahedronGeometry(0.047), radial(0, 0.692, 0.092)]);
    }
  }
  // El reverso conserva el asa y las correas con que se sujeta la rodela.
  for (const x of [-0.24, 0.24]) oro.push([new THREE.TorusGeometry(0.29, 0.037, 7, 18, Math.PI), matriz(x, 0, -0.08, 0, Math.PI / 2, -Math.PI / 2)]);
  gemas.push([new THREE.IcosahedronGeometry(0.208, 1), matriz(0, 0, 0.226, 0, 0, 0, 1, 1, 0.63)]);
  const rubi = esmalte('#3a0904', '#ff3809'), luz = halo(1.42, '#ff6117', 0.4);
  luz.position.z = 0.36;
  return {
    grupo: grupo(malla(acero, hierro), malla(oro, laton), malla(gemas, rubi), luz, ...cintas), sube: 0.03,
    anima(t) {
      cintas.forEach(({ geometry }, k) => {
        const { position, uv } = geometry.attributes, lado = k ? 1 : -1;
        for (let i = 0; i < position.count; i++) {
          const u = uv.getX(i) - 0.5, v = 1 - uv.getY(i), onda = 3.6 * t - 8 * v + u + k;
          position.setXYZ(i, u * 0.18 + lado * v * (0.45 + 0.095 * Math.sin(onda)),
            -v * (0.81 + 0.18 * Math.abs(u)) - lado * u * 0.15, v * 0.14 * Math.cos(onda));
        }
        position.needsUpdate = true;
        geometry.computeVertexNormals();
      });
      const pulso = Math.sin(2.3 * t);
      rubi.emissiveIntensity = 1.7 + pulso * 0.55;
      luz.material.uniforms.fuerza.value = 0.34 + pulso * 0.18;
      return 0.72 + pulso * 0.12;
    },
  };
}

// VIII. Piedra espiritual. Dos lunas de marfil y una jaula de hilos de latón envuelven la gema.
function relicario() {
  const nacar = [], oro = [], cuentas = [];
  const perfil = new THREE.Shape();
  perfil.moveTo(0, -1.14);
  perfil.bezierCurveTo(0.65, -0.95, 1.18, -0.06, 0.54, 0.92);
  perfil.bezierCurveTo(0.81, 0.05, 0.46, -0.64, 0, -1.14);
  const luna = talla(perfil, 0.128, 0.022), perla = new THREE.IcosahedronGeometry(1, 1);
  const hilo = (puntos, r) => new THREE.TubeGeometry(new THREE.CubicBezierCurve3(...puntos.map(p => new THREE.Vector3(...p))), 30, r, 6);
  const filo = hilo([[0, -1.14, 0], [0.65, -0.95, 0], [1.18, -0.06, 0], [0.54, 0.92, 0]], 0.018);
  const arco = hilo([[0, -1.01, 0], [0.56, -0.51, 0], [0.96, 0.33, 0], [0, 1.12, 0]], 0.017);
  for (const lado of [0, Math.PI]) {
    const en = (...p) => matriz(0, 0, 0, 0, lado).multiply(matriz(...p));
    nacar.push([luna, en()]);
    oro.push([filo, en()], [arco, en(0, 0, 0, 0, 0.9)], [arco, en(0, 0, 0, 0, -0.9)]);
    // Engastes sobre cada cara de la media luna.
    for (const z of [-0.061, 0.061]) {
      for (const [x, y, r] of [[0.694, -0.13, 0.052], [0.631, -0.31, 0.036], [0.542, -0.47, 0.023]]) {
        oro.push([aro(r, 0.017, 0.024, 9), en(x, y, z)]);
        cuentas.push([perla, en(x, y, z, 0, 0, 0, r, r, 0.78 * r)]);
      }
    }
  }
  const casquillo = torno([[0, -0.12], [0.12, -0.08], [0.14, -0.043], [0.078, -0.02], [0.048, 0.08], [0, 0.19]], 16);
  oro.push([casquillo, matriz(0, 1.1, 0)], [casquillo, matriz(0, -1.07, 0, Math.PI)],
    [aro(0.485, 0.027, 0.033, 32), matriz(0, -0.13, 0, Math.PI / 2)]);
  const marfil = new THREE.MeshStandardMaterial({ color: '#ffeed5', metalness: 0.23, roughness: 0.37 });
  const turquesa = esmalte('#073847', '#10abc1');
  // Desfasar las hileras de la talla rompe los costados planos en facetas triangulares.
  const cristal = torno([[0, -0.78], [0.32, -0.55], [0.425, -0.18], [0.403, 0.08], [0.188, 0.5], [0, 0.807]], 9);
  const p = cristal.attributes.position, v = new THREE.Vector3(), eje = new THREE.Vector3(0, 1, 0);
  for (let i = 1; i < p.count; i += 2) {
    v.fromBufferAttribute(p, i).applyAxisAngle(eje, TAU / 18);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  cristal.computeVertexNormals();
  const gema = new THREE.Mesh(cristal, esmalte('#16cdeb', '#064099'));
  gema.castShadow = true;
  const luz = halo(1.86, '#4ae6ff', 0.48), satelites = [];
  for (let i = 0; i < 5; i++) {
    const a = TAU * i / 5;
    satelites.push([perla, matriz(0.54 * Math.cos(a), 0, 0.54 * Math.sin(a), 0, 0, 0, 0.05)]);
  }
  const ronda = malla(satelites, turquesa);
  return {
    grupo: grupo(malla(nacar, marfil), malla(oro, laton), malla(cuentas, turquesa), gema, ronda, luz), sube: 0.04,
    anima(t) {
      const pulso = Math.sin(t * 1.6);
      gema.rotation.y = -t * 0.42;
      gema.position.y = 0.042 * pulso;
      gema.material.emissiveIntensity = 0.42 + 0.18 * pulso;
      ronda.rotation.set(0.37, t * 0.64, 0);
      turquesa.emissiveIntensity = 0.58 + 0.2 * pulso;
      luz.material.uniforms.fuerza.value = 0.48 + 0.2 * pulso;
      return 0.68 + 0.17 * pulso;
    },
  };
}

// IX. Una cripta con cuatro puertas. La piedra de arriba se eleva y deja ver el núcleo.
function cripta() {
  const muros = [], cantos = [], circuitos = [], tapa = [];
  const escalon = (ancho, alto) => bloque(ancho, alto, ancho, 0.028);
  for (const [y, ancho, alto] of [[-1.04, 0.91, 0.15], [-0.87, 1.26, 0.134], [-0.7, 1.44, 0.13]]) {
    muros.push([escalon(ancho, alto), matriz(0, y, 0)]);
    if (y < -0.7) circuitos.push([escalon(ancho - 0.14, 0.09), matriz(0, y + alto / 2, 0)]);
  }
  const pilono = talla(poligono([[-0.19, -0.6], [-0.13, 0.68], [0.1, 0.57], [0.19, -0.6]]), 0.35, 0.029);
  const linea = new THREE.BoxGeometry(1, 1, 1);
  for (let i = 0; i < 4; i++) {
    const en = (...p) => matriz(0, 0, 0, 0, i * TAU / 4).multiply(matriz(...p));
    muros.push([pilono, en(0.466, 0, 0.466), 0.85]);
    cantos.push([bloque(0.38, 0.14, 0.38), en(0.466, -0.52, 0.466)], [bloque(0.29, 0.096, 0.39), en(0.45, 0.51, 0.466)]);
    // Incrustaciones en ambas caras exteriores de cada pilono.
    for (const [x, y, largo] of [[0.405, -0.24, 0.32], [0.464, -0.12, 0.54], [0.524, 0.13, 0.47]]) {
      circuitos.push([linea, en(x, y, 0.643, 0, 0, 0, 0.023, largo, 0.009)]);
      circuitos.push([linea, en(0.657 - (y + 0.6) / 13, y, x, 0, 0, Math.atan(1 / 13), 0.009, largo, 0.023)]);
    }
    cantos.push([aro(0.053, 0.021, 0.022, 10), en(0.405, 0.025, 0.647)]);
    circuitos.push([new THREE.OctahedronGeometry(0.036), en(0.405, 0.025, 0.654)]);
    cantos.push([aro(0.053, 0.021, 0.022, 10), en(0.61, 0.025, 0.405, 0, Math.PI / 2)]);
    circuitos.push([new THREE.OctahedronGeometry(0.036), en(0.617, 0.025, 0.405)]);
    tapa.push([bloque(0.12, 0.12, 0.67), en(0, 0.91, 0.267, 0.61, 0, 0), 1.4]);
  }
  tapa.push([escalon(1.24, 0.108), matriz(0, 0.69, 0)], [new THREE.ConeGeometry(0.84, 0.413, 4), matriz(0, 0.948, 0, 0, Math.PI / 4)]);
  const verde = esmalte('#092918', '#65ff46'), nucleo = ascua(0.355, { apagado: '#001b12', vivo: '#51ff56', vetas: 1.2 });
  const orbita = malla([[aro(0.428, 0.058, 0.077, 16), matriz()], [aro(0.445, 0.026, 0.04, 16), matriz(0, 0, 0, Math.PI / 2)]], laton);
  const techo = grupo(malla(tapa, hierro), malla([[escalon(0.56, 0.085), matriz(0, 0.632, 0)]], verde));
  const luz = halo(2.2, '#55ff66', 0.5);
  return {
    grupo: grupo(malla(muros, hierro), malla(cantos, laton), malla(circuitos, verde), nucleo.malla, orbita, techo, luz), sube: 0.02,
    anima(t) {
      const abre = 0.5 + 0.5 * Math.sin(t * 1.27);
      techo.position.y = 0.14 * abre;
      orbita.rotation.set(0.64, t * 0.6, -0.4 * t);
      verde.emissiveIntensity = 0.62 + 1.02 * abre;
      nucleo.pulso.value = 0.55 + 1.2 * abre;
      luz.material.uniforms.fuerza.value = 0.28 + 0.68 * abre;
      return 0.44 + 0.47 * abre;
    },
  };
}

export const reliquiasEjercitos = {
  'defensores-del-imperio': [escudo, '#ff912c'],
  aeldari: [relicario, '#5cddff'],
  necrones: [cripta, '#60ff6e'],
};
