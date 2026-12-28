import * as THREE from 'three';
import { azar, fundir, hierro, laton, matriz, torno } from './materiales.js';
import { brasas } from './particulas.js';
import { TAU, ascua, grupo, halo, malla } from './taller.js';

// Perfil en XY, con el canto centrado en Z.
function relieve(puntos, fondo, bisel = 0) {
  const forma = new THREE.Shape(puntos.map(p => new THREE.Vector2(...p)));
  return new THREE.ExtrudeGeometry(forma, {
    depth: fondo, bevelEnabled: bisel > 0, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 1,
  }).translate(0, 0, -fondo / 2);
}
const luz = (piezas, color, fuerza) => new THREE.Mesh(fundir(piezas), new THREE.MeshBasicMaterial({
  color: new THREE.Color(color).multiplyScalar(fuerza), vertexColors: true,
}));

// IV. La espada y el nimbo están partidos a la misma altura.
function espada() {
  const grieta = [[-0.15, 0.11], [-0.042, 0.2], [0.035, 0.1], [0.15, 0.26]];
  const base = relieve([[-0.13, -0.6], ...grieta, [0.13, -0.6]], 0.055, 0.022);
  const punta = relieve([...grieta, [0.112, 0.74], [0, 1.09], [-0.112, 0.74]], 0.055, 0.022);
  const guarda = relieve([[0, -0.49], [0.46, -0.53], [0.69, -0.43], [0.6, -0.61], [0.24, -0.66],
    [0.13, -0.73], [-0.13, -0.73], [-0.24, -0.66], [-0.6, -0.61], [-0.69, -0.43], [-0.46, -0.53]], 0.13, 0.024);
  const puno = torno([[0, -1.24], [0.1, -1.17], [0.066, -1.09], [0.058, -0.73], [0.105, -0.69], [0, -0.6]], 12);
  const dorado = [[guarda, matriz()], [new THREE.OctahedronGeometry(0.12), matriz(0, -1.16)]];
  const vuelta = new THREE.TorusGeometry(0.066, 0.011, 5, 16);
  for (let i = 0; i < 9; i++) dorado.push([vuelta, matriz(0, -1.08 + i * 0.04, 0, 1.7)]);
  const tramo = new THREE.TorusGeometry(0.77, 0.024, 6, 60, Math.PI - 0.38);
  const rayo = new THREE.OctahedronGeometry(1);
  for (let i = 0; i < 2; i++) {
    const a = i * Math.PI;
    dorado.push([tramo, matriz(0, 0.18, -0.22, 0, 0, a + 0.19)]);
    for (let j = 0; j <= 14; j++) {
      const g = a + 0.2 + j * (Math.PI - 0.4) / 14;
      dorado.push([rayo, matriz(0.81 * Math.cos(g), 0.18 + 0.81 * Math.sin(g), -0.22, 0, 0, g, j % 2 ? 0.065 : 0.13, 0.026, 0.025)]);
    }
  }
  // Filetes y rubíes por las dos caras. Los cantos de la rotura comparten el mismo trazado.
  const alto = [], piedras = [];
  for (const lado of [-1, 1]) {
    dorado.push([new THREE.TorusGeometry(0.122, 0.022, 6, 24), matriz(0, -0.6, lado * 0.095)]);
    dorado.push([rayo, matriz(0, -0.19, lado * 0.05, 0, 0, 0, 0.034, 0.29, 0.018)]);
    alto.push([rayo, matriz(0, 0.58, lado * 0.05, 0, 0, 0, 0.034, 0.3, 0.018)]);
    piedras.push([new THREE.OctahedronGeometry(0.103, 1), matriz(0, -0.6, lado * 0.1)]);
    for (let i = 0; i < 3; i++) piedras.push([rayo, matriz(lado * (0.28 + 0.11 * i), -0.585, 0, 0, 0, 0, 0.03, 0.036, 0.12)]);
  }
  const rotura = relieve([...grieta, ...grieta.map(([x, y]) => [x, y + 0.025]).reverse()], 0.08);
  const brasa = luz([[rotura, matriz(0, 0.011)], ...piedras], '#ff431e', 2.5);
  const fragmento = grupo(malla([[punta, matriz(), 2.4]], hierro), malla(alto, laton), luz([[rotura, matriz(0, -0.036)]], '#ff6632', 2.5));
  const resplandor = halo(1.18, '#ff4717', 0.7);
  resplandor.position.set(0, 0.23, 0.06);
  const chispas = brasas({ n: 24, sitio: r => [0.28 * (r() - 0.5), 0.2, 0.1 * (r() - 0.5)], vida: 2.3, sube: 0.78, tam: 0.022 });
  const espada = grupo(malla([[puno, matriz()], [base, matriz(), 2.4]], hierro), malla(dorado, laton), brasa, fragmento, resplandor, chispas);
  espada.rotation.z = -0.24;
  return {
    grupo: espada, sube: 0.05,
    anima(t) {
      const pulso = 0.5 + 0.5 * Math.sin(1.8 * t);
      fragmento.position.set(0.035 * pulso, 0.095 + 0.09 * pulso, 0.04 * Math.sin(t));
      fragmento.rotation.y = Math.sin(t) * 0.17;
      resplandor.material.uniforms.fuerza.value = 0.48 + 0.54 * pulso;
      return 0.52 + 0.6 * pulso;
    },
  };
}

// V. La espiral se va deshaciendo en lascas. Dos planos de giro la mantienen visible de canto.
function voragine() {
  const rn = azar(51), astilla = new THREE.OctahedronGeometry(1);
  function remolino(radio, vueltas, brazos) {
    const hierroRoto = [], filos = [], rastros = [];
    for (let i = 0; i < brazos; i++) {
      const punto = f => {
        const r = 0.31 + f * radio, a = TAU * (i / brazos + f * vueltas);
        return new THREE.Vector3(r * Math.cos(a), r * Math.sin(a), 0.14 * Math.sin(a * 2 + i));
      };
      const curva = new THREE.CatmullRomCurve3(Array.from({ length: 33 }, (_, k) => punto(k / 32)));
      rastros.push([new THREE.TubeGeometry(curva, 54, 0.008, 5), matriz()]);
      for (let j = 0; j < 35; j++) {
        const f = (j + rn()) / 35, p = punto(f);
        const s = (0.025 + 0.096 * rn()) * (0.6 + 0.4 * f), g = Math.atan2(p.y, p.x) + 1.3;
        const m = matriz(p.x, p.y, p.z + (rn() - 0.5) * f * 0.32, rn() * 0.6, rn() * 0.45, g, s * 1.5, s * 0.58, s * 0.38);
        (j % 5 ? hierroRoto : filos).push([astilla, m, 1.45]);
        if (j % 2) rastros.push([astilla, matriz(p.x, p.y, p.z + 0.08, 0, 0, g, s * 0.6, 0.012, 0.012)]);
      }
    }
    return grupo(malla(hierroRoto, hierro), malla(filos, laton), luz(rastros, '#be78ff', 1.6));
  }
  const exterior = remolino(0.81, 0.84, 3), interior = remolino(0.56, 0.57, 2);
  const nucleo = ascua(0.285, { apagado: '#271146', vivo: '#b064ff', vetas: 1.3 });
  const aura = halo(2.2, '#aa52ff', 0.85);
  return {
    grupo: grupo(exterior, interior, nucleo.malla, aura), sube: 0.06,
    anima(t) {
      exterior.rotation.set(0.2 * Math.sin(t * 0.48), 0.26, -t * 0.31);
      interior.rotation.set(0.83, -0.92, t * 0.51);
      nucleo.malla.rotation.y = t * 0.34;
      const pulso = 1 + 0.15 * Math.sin(2.8 * t) + 0.06 * Math.sin(6.1 * t);
      nucleo.pulso.value = pulso;
      aura.material.uniforms.fuerza.value = 0.85 * pulso;
      return 0.79 * pulso;
    },
  };
}

// VI. Una ciudad en miniatura, con arbotantes que unen las torres al faro central.
function catedral() {
  const base = torno([[0, -1.12], [0.34, -1.12], [0.42, -1.02], [0.7, -0.88], [1, -0.83], [1, -0.72], [0, -0.72]], 32);
  const muros = [[base, matriz()]], oro = [], ventanas = [];
  const ojiva = relieve([[-0.03, 0], [0.03, 0], [0.03, 0.16], [0, 0.22], [-0.03, 0.16]], 0.017);
  const torre = torno([[0.31, 0], [0.31, 0.12], [0.26, 0.16], [0.26, 1.01], [0.32, 1.05], [0.32, 1.12], [0, 1.12]], 8);
  const aguja = torno([[0.32, 1.12], [0.3, 1.19], [0.16, 1.36], [0.06, 1.57], [0, 1.86]], 8);
  const moldura = new THREE.CylinderGeometry(0.288, 0.288, 0.036, 8);
  const arbotante = relieve([[0.2, 0.39], [0.78, -0.17], [0.78, -0.41], [0.67, -0.22], [0.54, -0.11], [0.2, -0.03]], 0.064, 0.008);
  const nervio = new THREE.CylinderGeometry(0.029, 0.045, 1.2, 6);
  for (let i = 0; i < 8; i++) {
    const giro = matriz(0, 0, 0, 0, TAU * i / 8), escala = i % 2 ? 0.59 : 0.77;
    const sitio = giro.clone().multiply(matriz(0.76, -0.72, 0, 0, 0, 0, escala));
    muros.push([torre, sitio], [arbotante, giro]);
    oro.push([aguja, sitio], [nervio, giro.clone().multiply(matriz(0.32, -0.12))]);
    for (const y of [0.16, 0.63, 1]) oro.push([moldura, sitio.clone().multiply(matriz(0, y))]);
    for (let j = 0; j < 8; j++) {
      const cara = sitio.clone().multiply(matriz(0, 0, 0, 0, TAU * (j + 0.5) / 8));
      ventanas.push([ojiva, cara.clone().multiply(matriz(0, 0.69, 0.242, 0, 0, 0, 1.2))]);
      if (j % 2) ventanas.push([ojiva, cara.clone().multiply(matriz(0, 0.26, 0.242, 0, 0, 0, 1.3))]);
    }
    oro.push([nervio, giro.clone().multiply(matriz(0.248, 0.66, 0, 0, 0, 0, 0.6, 0.29, 0.6))]);
  }
  muros.push([torre, matriz(0, -0.72, 0, 0, 0, 0, 1.2, 1.07, 1.2)]);
  oro.push([aguja, matriz(0, 0.32, 0, 0, 0, 0, 0.89, 0.52, 0.89)]);
  for (const [y, r] of [[-0.77, 1.01], [-0.86, 0.91], [0.47, 0.33], [0.87, 0.3]]) {
    oro.push([new THREE.TorusGeometry(r, 0.026, 6, 48), matriz(0, y, 0, Math.PI / 2)]);
  }
  const faro = ascua(0.188, { vivo: '#ffda81', vetas: 1.1 }), aura = halo(1.68, '#ffbf5c', 1);
  faro.malla.position.y = aura.position.y = 0.675;
  const vidrios = luz(ventanas, '#ffa83d', 1.75);
  return {
    grupo: grupo(malla(muros, hierro, { escala: 2.3 }), malla(oro, laton), vidrios, faro.malla, aura), sube: 0.02,
    anima(t) {
      const pulso = 0.9 + 0.18 * Math.sin(t * 1.5);
      faro.malla.rotation.y = -t * 0.28;
      faro.pulso.value = pulso * 1.4;
      aura.material.uniforms.fuerza.value = pulso;
      return pulso;
    },
  };
}

export const reliquiasImperio = {
  'herejia-de-horus': [espada, '#ff4926'],
  'disformidad-caos': [voragine, '#b470ff'],
  'imperio-hoy': [catedral, '#ffbc56'],
};
