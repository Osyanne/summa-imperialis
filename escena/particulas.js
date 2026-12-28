import * as THREE from 'three';
import { azar, texturaHumo } from './materiales.js';

// Reloj común de todas las partículas. `alto` es la altura de la pantalla en píxeles, para dar tamaño a los puntos.
export const comun = { t: { value: 0 }, alto: { value: 800 } };

const atributo = (lista, n) => new THREE.BufferAttribute(new Float32Array(lista), n);
const instancia = (lista, n) => new THREE.InstancedBufferAttribute(new Float32Array(lista), n);

/**
 * Volutas de humo que nacen, derivan y se deshacen. `sitio(rn, i)` da el centro de cada una.
 * Con `suma` brillan (nebulosa); sin ella tapan lo que hay detrás (polvo, niebla).
 */
export function humo({ n, tam, sitio, luz = '#8a7a68', sombra = '#1a1512', opacidad = 0.3, deriva = [0, 0.4, 0], vida = 14, suma = false, cerca = 1.2, semilla = 5 }) {
  const rn = azar(semilla), centros = [], semillas = [];
  for (let i = 0; i < n; i++) {
    centros.push(...sitio(rn, i));
    semillas.push(tam * (0.6 + rn() * 0.8), rn(), rn(), Math.floor(rn() * 4));
  }
  const g = new THREE.InstancedBufferGeometry();
  g.index = new THREE.PlaneGeometry(1, 1).index;
  for (const k of ['position', 'uv']) g.setAttribute(k, new THREE.PlaneGeometry(1, 1).attributes[k]);
  g.setAttribute('centro', instancia(centros, 3));
  g.setAttribute('semilla', instancia(semillas, 4));
  g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: suma ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: {
      t: comun.t, mapa: { value: texturaHumo }, luz: { value: new THREE.Color(luz) }, sombra: { value: new THREE.Color(sombra) },
      opacidad: { value: opacidad }, deriva: { value: new THREE.Vector3(...deriva) }, vida: { value: vida }, cerca: { value: cerca },
    },
    vertexShader: /* glsl */`
      attribute vec3 centro; attribute vec4 semilla;
      uniform float t, vida, cerca; uniform vec3 deriva;
      varying vec2 vUv; varying float vA;
      void main() {
        float f = fract(semilla.z + t / vida * (.7 + .6 * semilla.y));
        vec4 mv = modelViewMatrix * vec4(centro + deriva * (f - .5) + .12 * semilla.x * vec3(sin(t * .13 + semilla.y * 9.), 0., cos(t * .11 + semilla.z * 9.)), 1.);
        float a = semilla.y * 6.283 + t * .12 * (semilla.y - .5);
        mv.xy += mat2(cos(a), sin(a), -sin(a), cos(a)) * position.xy * semilla.x * (.75 + .5 * f) * length(modelMatrix[0].xyz);
        vA = smoothstep(0., .3, f) * smoothstep(1., .6, f) * smoothstep(cerca * .4, cerca * 1.6, -mv.z);
        vUv = (uv + vec2(mod(semilla.w, 2.), floor(semilla.w / 2.))) * .5;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D mapa; uniform vec3 luz, sombra; uniform float opacidad;
      varying vec2 vUv; varying float vA;
      void main() {
        float d = texture2D(mapa, vUv).r;
        gl_FragColor = vec4(mix(sombra, luz, d), d * vA * opacidad);
      }`,
  }));
  m.frustumCulled = false;
  return m;
}

/** Brasas que suben girando y se apagan. */
export function brasas({ n, sitio, tam = 0.035, sube = 2.2, vida = 6, semilla = 9 }) {
  const rn = azar(semilla), pos = [], sem = [];
  for (let i = 0; i < n; i++) { pos.push(...sitio(rn, i)); sem.push(rn(), rn(), rn()); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', atributo(pos, 3));
  g.setAttribute('semilla', atributo(sem, 3));
  const p = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...comun, tam: { value: tam }, sube: { value: sube }, vida: { value: vida }, fuerza: { value: 1 } },
    vertexShader: /* glsl */`
      attribute vec3 semilla; uniform float t, alto, tam, sube, vida; varying float vF; varying float vB;
      void main() {
        float f = fract(semilla.x + t / vida * (.6 + .8 * semilla.y)), g = semilla.z * 6.283 + t * (.4 + semilla.y);
        vec3 p = position + vec3(cos(g) * .16 * (1. + f), f * sube * (.5 + semilla.y), sin(g) * .16 * (1. + f));
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        vF = f; vB = .55 + .45 * sin(t * (6. + 9. * semilla.y) + semilla.z * 40.);
        gl_PointSize = max(1.5, tam * (.5 + semilla.z) * alto * projectionMatrix[1][1] * .5 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float fuerza; varying float vF, vB;
      void main() {
        float r = length(gl_PointCoord - .5) * 2.;
        float a = pow(max(0., 1. - r), 2.2) * smoothstep(0., .08, vF) * smoothstep(1., .45, vF) * vB;
        gl_FragColor = vec4(mix(vec3(3.2, 1.5, .45), vec3(1.6, .28, .05), vF) * a * fuerza, a);
      }`,
  }));
  p.frustumCulled = false;
  return p;
}

/** Llamas de vela, todas en una sola llamada de dibujo. `sitios` = [[x, y, z, tamaño], …] */
export function llamas(sitios) {
  const rn = azar(4), g = new THREE.BufferGeometry();
  g.setAttribute('position', atributo(sitios.flatMap(s => s.slice(0, 3)), 3));
  g.setAttribute('semilla', atributo(sitios.flatMap(s => [s[3], rn()]), 2));
  const p = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...comun, fuerza: { value: 1 } },
    vertexShader: /* glsl */`
      attribute vec2 semilla; uniform float t, alto; varying float vS;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        vS = semilla.y * 40.;
        gl_PointSize = semilla.x * alto * projectionMatrix[1][1] * .5 / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float t, fuerza; varying float vS;
      void main() {
        vec2 p = vec2(gl_PointCoord.x - .5, 1. - gl_PointCoord.y) * vec2(2., 1.);
        float vivo = .82 + .18 * sin(t * 11. + vS) * sin(t * 7.3 + vS * 2.);
        p.x += sin(t * 5. + vS + p.y * 4.) * .09 * p.y * p.y * 2.;
        float y = (p.y - .3) / (.42 * vivo);                       // 0 en la mecha, 1 en la punta
        float ancho = .15 * sqrt(max(0., y + .12)) * (1. - y) * 1.7;
        float cuerpo = smoothstep(ancho, ancho * .25, abs(p.x)) * step(-.12, y) * step(y, 1.);
        float halo = exp(-dot(p - vec2(0., .46), p - vec2(0., .46)) * 9.) * .2;
        vec3 c = mix(vec3(2.6, 1.7, .75), vec3(2.2, .62, .1), clamp(y * .8 + abs(p.x) * 3., 0., 1.));
        gl_FragColor = vec4((c * cuerpo + vec3(1., .38, .09) * halo * vivo) * fuerza, 1.);
      }`,
  }));
  p.frustumCulled = false;
  return p;
}
