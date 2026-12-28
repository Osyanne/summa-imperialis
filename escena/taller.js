import * as THREE from 'three';
import { fundir, texturaRuido } from './materiales.js';
import { comun } from './particulas.js';

export const TAU = Math.PI * 2;
export const malla = (piezas, material, opciones) => {
  const m = new THREE.Mesh(fundir(piezas, { escala: 0.9, variacion: 0.1, ...opciones }), material);
  m.castShadow = m.receiveShadow = true;
  return m;
};
export const grupo = (...hijos) => new THREE.Group().add(...hijos);

/** Aro de sección rectangular con eje en Z. `ancho` es radial y `grueso`, a lo largo del eje. */
export function aro(r, ancho, grueso, seg = 72) {
  const f = new THREE.Shape().absarc(0, 0, r + ancho / 2, 0, TAU);
  f.holes.push(new THREE.Path().absarc(0, 0, r - ancho / 2, 0, TAU, true));
  const b = Math.min(ancho, grueso) * 0.18;
  return new THREE.ExtrudeGeometry(f, { depth: grueso - 2 * b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1, curveSegments: seg })
    .translate(0, 0, b - grueso / 2);
}

/** Rueda dentada. `rotos` son los dientes que faltan; `radios`, los brazos entre los huecos. */
export function engranaje(dientes, modulo, grueso, { radios = 5, buje = 0.24, rotos = [] } = {}) {
  const r = (dientes * modulo) / 2, alto = modulo * 0.95, pts = [];
  for (let i = 0; i < dientes; i++) {
    const g = (i / dientes) * TAU, p = TAU / dientes, sale = rotos.includes(i) ? -alto * (0.3 + 0.5 * Math.abs(Math.sin(i * 9))) : alto;
    for (const [k, d] of [[0, -alto * 0.55], [0.22, -alto * 0.55], [0.34, sale], [0.62, sale], [0.76, -alto * 0.55]]) pts.push(new THREE.Vector2(Math.cos(g + k * p) * (r + d), Math.sin(g + k * p) * (r + d)));
  }
  const f = new THREE.Shape(pts), r0 = r * buje + modulo * 0.9, r1 = r - alto * 2.1;
  for (let i = 0; i < radios; i++) { // huecos lanceolados entre radios
    const a = (i / radios) * TAU, m = TAU / radios / 2, h = new THREE.Path(), en = (rr, g) => [Math.cos(a + g) * rr, Math.sin(a + g) * rr];
    h.moveTo(...en(r0, -m * 0.42)); h.lineTo(...en(r1 * 0.86, -m * 0.7));
    h.quadraticCurveTo(...en(r1 * 1.02, -m * 0.5), ...en(r1, 0)); h.quadraticCurveTo(...en(r1 * 1.02, m * 0.5), ...en(r1 * 0.86, m * 0.7));
    h.lineTo(...en(r0, m * 0.42)); h.closePath();
    if (r1 - r0 > modulo) f.holes.push(h);
  }
  const eje = new THREE.Path().absarc(0, 0, r * buje * 0.42, 0, TAU, true);
  f.holes.push(eje);
  const b = grueso * 0.14;
  return new THREE.ExtrudeGeometry(f, { depth: grueso - 2 * b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1, curveSegments: 5 }).translate(0, 0, b - grueso / 2);
}

/** Esfera de roca que se abre por vetas incandescentes. */
export function ascua(r, { apagado = '#120604', vivo = '#ff6a1c', vetas = 2.2 } = {}) {
  const uniforms = { ...comun, ruido: { value: texturaRuido }, apagado: { value: new THREE.Color(apagado) }, vivo: { value: new THREE.Color(vivo) }, pulso: { value: 1 }, vetas: { value: vetas } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), new THREE.ShaderMaterial({
    uniforms,
    vertexShader: 'varying vec3 vP, vN; void main() { vP = normalize(position); vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: /* glsl */`
      uniform sampler2D ruido; uniform float t, pulso, vetas; uniform vec3 apagado, vivo; varying vec3 vP, vN;
      vec3 trio(vec3 p, vec3 w) { return texture2D(ruido, p.yz).rgb * w.x + texture2D(ruido, p.xz).rgb * w.y + texture2D(ruido, p.xy).rgb * w.z; }
      void main() {
        vec3 w = pow(abs(vP), vec3(4.)); w /= w.x + w.y + w.z;
        vec3 n = trio(vP * .32 + t * .006, w), q = trio(vP * .5 + (n - .5) * .35 - t * .004, w);
        float calor = pow(q.b, vetas) * smoothstep(.36, .62, n.r) + smoothstep(.6, .82, q.g) * .5;
        vec3 c = apagado * (.6 + n.g) + vivo * calor * 3.4 * pulso + vec3(1., .7, .35) * pow(calor, 3.) * 2.2 * pulso;
        c += vivo * pow(1. - abs(vN.z), 2.5) * .9 * pulso;
        gl_FragColor = vec4(c, 1.);
      }`,
  }));
  return { malla: m, pulso: uniforms.pulso };
}

/** Halo suave alrededor de algo que arde. */
export function halo(tam, color, fuerza) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { color: { value: new THREE.Color(color) }, fuerza: { value: fuerza } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; vec4 mv = modelViewMatrix * vec4(0., 0., 0., 1.); mv.xy += position.xy * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 color; uniform float fuerza; varying vec2 vUv; void main() { float r = max(0., 1. - length(vUv - .5) * 2.); gl_FragColor = vec4(color * fuerza * r * r * r, 1.); }',
  }));
  return m;
}
