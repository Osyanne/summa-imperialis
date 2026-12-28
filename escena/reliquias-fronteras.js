import * as THREE from 'three';
import { azar, bloque, hierro, laton, matriz, piedra, torno } from './materiales.js';
import { TAU, aro, ascua, grupo, halo, malla } from './taller.js';

const enCirculo = (a, r, y) => matriz(0, y, 0, 0, a).multiply(matriz(r));
const horizontal = Math.PI / 2;

// X. Una trampa de chatarra. Los colmillos se cierran sobre la presa por pares opuestos.
function fauces() {
  const presa = ascua(0.43, { apagado: '#172305', vivo: '#adff42', vetas: 1.65 });
  const luz = halo(1.85, '#abff4b', 0.62);
  const casco = [[torno([[0, -1.12], [0.32, -1.08], [0.7, -0.85], [0.89, -0.64], [0.9, -0.49], [0.76, -0.49], [0.48, -0.66], [0, -0.66]], 18), matriz()]];
  const rebordes = [[aro(0.88, 0.09, 0.07, 28), matriz(0, -0.66, 0, horizontal)], [aro(0.51, 0.08, 0.09, 22), matriz(0, -0.97, 0, horizontal)]];
  for (let i = 0; i < 18; i++) {
    const sitio = enCirculo(i * TAU / 18, 0.72, -0.82);
    casco.push([bloque(0.085, 0.32, 0.2), sitio.clone().multiply(matriz(0, 0, 0, 0, 0, -0.78)), i % 3 ? 1.1 : 0.76]);
    rebordes.push([new THREE.SphereGeometry(0.04, 8, 6), sitio.multiply(matriz(0.055, -0.03))]);
  }

  // El origen de cada pieza coincide con su pasador. La hoja larga se curva hacia el eje.
  const hoja = new THREE.Shape();
  hoja.moveTo(-0.12, 0.44);
  hoja.bezierCurveTo(0.07, 0.99, -0.14, 1.29, -0.57, 1.54);
  hoja.bezierCurveTo(-0.05, 1.48, 0.22, 1.1, 0.18, 0.5);
  hoja.closePath();
  const filo = new THREE.ExtrudeGeometry(hoja, { depth: 0.075, bevelSize: 0.027, bevelThickness: 0.037, bevelSegments: 2 });
  const brazo = malla([
    [bloque(0.3, 0.69, 0.26, 0.045), matriz(0.03, 0.26, 0, 0, 0, -0.13)],
    [bloque(0.32, 0.21, 0.3, 0.022), matriz(0.05, 0.54, 0, 0, 0, 0.11)],
    [new THREE.ConeGeometry(0.11, 0.23, 5), matriz(0.25, 0.48, 0, 0, 0, -1.24)],
  ], hierro, { desgaste: 0.014 });
  const diente = malla([
    [filo, matriz(0, 0, -0.0375), 1.45],
    [new THREE.CylinderGeometry(0.125, 0.125, 0.4, 10), matriz(0, 0, 0, horizontal)],
    [bloque(0.35, 0.05, 0.32), matriz(0.05, 0.6, 0, 0, 0, 0.11)],
    [new THREE.CylinderGeometry(0.075, 0.075, 0.34, 6), matriz(0.05, 0.32, 0, horizontal)],
  ], laton);
  const brazos = Array.from({ length: 6 }, (_, i) => {
    const bisagra = grupo(brazo.clone(), diente.clone());
    bisagra.position.set(0.8, -0.48, 0);
    bisagra.scale.y = i % 3 === 0 ? 1.07 : 0.91;
    const soporte = grupo(bisagra);
    soporte.rotation.y = i * TAU / 6;
    return soporte;
  });
  return {
    grupo: grupo(malla(casco, hierro), malla(rebordes, laton), ...brazos, presa.malla, luz), sube: 0.07,
    anima(t) {
      const cierra = (0.5 + 0.5 * Math.cos(t * 1.65)) ** 5;
      brazos.forEach((b, i) => { b.children[0].rotation.z = -0.22 + 0.27 * cierra + 0.036 * Math.sin(t * 2 + i % 3); });
      luz.position.y = presa.malla.position.y = 0.15 + 0.085 * Math.sin(t * 1.65);
      return (presa.pulso.value = 0.72 + 0.66 * cierra);
    },
  };
}

// XI. Dos bancos de memoria enfrentados y una órbita de pequeños lectores.
function memoria() {
  const azul = '#60e6ff';
  const cristal = ascua(0.39, { apagado: '#08314b', vivo: azul, vetas: 1.45 });
  cristal.malla.scale.y = 1.47;
  const lentes = new THREE.MeshStandardMaterial({ color: '#163347', emissive: azul, emissiveIntensity: 1.45, roughness: 0.21 });
  const tapas = [[torno([[0, 0.44], [0.48, 0.44], [0.52, 0.54], [0.39, 0.65], [0.38, 0.9], [0.16, 1.01], [0, 1.01]], 12), matriz()]];
  const costillas = [[aro(0.48, 0.09, 0.05, 24), matriz(0, 0.46, 0, horizontal)], [aro(0.37, 0.08, 0.075, 24), matriz(0, 0.89, 0, horizontal)]];
  const marcas = [[new THREE.OctahedronGeometry(0.115), matriz(0, 1.05, 0)]];
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12, h = i % 2 ? 0.4 : 0.58;
    tapas.push([bloque(0.16, h, 0.18), enCirculo(a, 0.45, 0.59)]);
    costillas.push([bloque(0.18, 0.045, 0.19), enCirculo(a, 0.45, 0.64 - h / 2)]);
    marcas.push([bloque(0.024, h - 0.24, 0.046, 0.005), enCirculo(a, 0.535, 0.61)]);
  }
  const norte = grupo(malla(tapas, hierro), malla(costillas, laton), malla(marcas, lentes));
  const sur = norte.clone();
  sur.rotation.x = Math.PI;

  const anillos = [[aro(1.08, 0.028, 0.034, 48), matriz(0, 0, 0, horizontal)], [aro(0.96, 0.018, 0.018, 48), matriz(0, 0, 0, horizontal)]];
  const lunas = [];
  for (let i = 0; i < 3; i++) {
    const sitio = enCirculo(i * TAU / 3, 1.08, 0);
    anillos.push([aro(0.155, 0.042, 0.15, 18), sitio], [aro(0.19, 0.016, 0.018, 18), sitio.clone().multiply(matriz(0, 0, 0, 0, horizontal))]);
    lunas.push([new THREE.IcosahedronGeometry(0.106), sitio]);
  }
  const satelites = grupo(malla(anillos, laton), malla(lunas, lentes));
  const orbita = grupo(satelites);
  orbita.rotation.z = 0.51;
  return {
    grupo: grupo(norte, sur, cristal.malla, halo(2, azul, 0.66), orbita), sube: 0.06,
    anima(t) {
      const pulso = 0.5 + 0.5 * Math.sin(t * 1.9);
      norte.position.y = 0.1 * pulso; sur.position.y = -norte.position.y;
      norte.rotation.y = sur.rotation.y = t * 0.24;
      satelites.rotation.y = -t * 0.64; orbita.rotation.y = t * 0.14;
      return (cristal.pulso.value = 0.73 + pulso * 0.34);
    },
  };
}

// XII. Las dos orillas de la grieta tienen el mismo perfil, incluso detrás del planeta.
function corteza(lado, basalto) {
  const corte = new THREE.SphereGeometry(1, 96, 18, 0, TAU, lado > 0 ? 0 : horizontal, horizontal);
  const p = corte.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const a = Math.atan2(v.z, v.x);
    const falla = 0.13 * Math.sin(a * 4) + 0.085 * Math.sin(a * 9 + 1) + 0.058 * Math.sin(a * 27);
    v.y += falla * (1 - Math.abs(v.y)) ** 3;
    const roca = Math.sin(v.x * 17 + v.z * 6) * Math.sin(v.z * 13 - v.y * 9) + 0.45 * Math.sin(v.y * 37 + v.x * 28);
    v.setLength(0.89 + 0.033 * roca);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  corte.computeVertexNormals();
  return malla([[corte, matriz()]], basalto, { escala: 1.7, tinte: v => 0.65 + 0.45 * Math.cos(v.x * 7 + v.y * 4) * Math.sin(v.z * 9) });
}

function fisura() {
  const rn = azar(127);
  const basalto = piedra.clone();
  basalto.color.set('#98aaba');
  const arriba = corteza(1, basalto), abajo = corteza(-1, basalto);
  const nucleo = ascua(0.83, { apagado: '#bd2609', vivo: '#ff6312', vetas: 1.15 });
  const restos = [], rescoldos = [], piedraRota = new THREE.DodecahedronGeometry(1);
  for (let i = 0; i < 62; i++) {
    const r = 0.98 + 0.22 * rn(), a = rn() * TAU;
    const tam = 0.014 + (i % 5 ? 0.066 : 0.022) * rn() ** 3;
    const m = enCirculo(a, r, (rn() - 0.5) * 0.43).multiply(matriz(0, 0, 0, a, r, i, tam, tam * 0.7, tam * 1.25));
    (i % 5 ? restos : rescoldos).push([piedraRota, m]);
  }
  const fuego = new THREE.MeshStandardMaterial({ color: '#762303', emissive: '#ff4710', emissiveIntensity: 1.3 });
  const trozos = grupo(malla(restos, basalto, { desgaste: 0.4 }), malla(rescoldos, fuego));
  const mundo = grupo(arriba, abajo, nucleo.malla, trozos, halo(1.85, '#ff591d', 0.65));
  mundo.rotation.z = -0.55;
  return {
    grupo: mundo, sube: 0.05,
    anima(t) {
      const pulso = 0.5 + 0.5 * Math.sin(t * 1.45);
      arriba.position.y = 0.075 + 0.085 * pulso; abajo.position.y = -arriba.position.y;
      arriba.rotation.y = abajo.rotation.y = t * 0.14;
      trozos.rotation.y = -t * 0.27;
      trozos.scale.y = 0.78 + 0.44 * pulso;
      return (nucleo.pulso.value = 0.83 + pulso * 0.55);
    },
  };
}

export const reliquiasFronteras = {
  'orkos-tiranidos': [fauces, '#bafd55'],
  'tau-votann': [memoria, '#66caff'],
  'gran-fisura-armageddon': [fisura, '#ff5e1b'],
};
