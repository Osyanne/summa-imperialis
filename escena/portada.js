import * as THREE from 'three';
import { CLAVE, formaVano } from './arco.js';
import { imagen, texturaRuido } from './materiales.js';
import { brasas, comun } from './particulas.js';

const LEJOS = 4.6; // el cuadro queda detrás del arco, como un paisaje tras una ventana

// Todos los arcos comparten una carta local. Las ilustraciones editoriales se
// leen en HTML, sin subir imágenes de otra procedencia como texturas WebGL.
let carta;
export function portada(orden, movil = false) {
  carta ??= imagen('arte/galaxia.jpg', { color: true, repite: false, limite: movil ? 640 : 0 });
  const grupo = new THREE.Group();
  const uniforms = {
    ...comun, ruido: { value: texturaRuido },
    cuadro: { value: carta }, giro: { value: orden * Math.PI / 6 },
    tam: { value: new THREE.Vector2() }, mira: { value: new THREE.Vector2() },
    luz: { value: 0 }, humoCambio: { value: 0 },
  };
  const lienzo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms, stencilWrite: true, stencilRef: orden + 1, stencilFunc: THREE.EqualStencilFunc,
    vertexShader: /* glsl */`
      uniform vec2 tam, mira; uniform float giro; varying vec2 vUv, vP;
      void main() {
        vP = uv;
        float c = cos(giro), s = sin(giro);
        vUv = .5 + mat2(c, s, -s, c) * ((uv - .5) * .68 + mira * .01);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy * tam, 0., 1.);
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D cuadro, ruido; uniform float t, luz, alto, humoCambio; varying vec2 vUv, vP;
      void main() {
        vec3 c = texture2D(cuadro, vUv).rgb;
        float bruma = texture2D(ruido, vUv * 2.6 + vec2(0., -t * .018)).g;
        c = c * (1.15 + bruma * .28) + vec3(.08, .036, .02) * smoothstep(.4, .86, bruma);
        if (humoCambio > 0.) { // la humareda que tapa el cambio de escena: va pegada a la pantalla, no al cuadro
          vec2 s = gl_FragCoord.xy / alto;
          float h = texture2D(ruido, s * .7 + vec2(t * .03, -t * .07)).r * .62 + texture2D(ruido, s * 1.7 - vec2(t * .05, t * .09)).g * .38;
          c = mix(c, mix(vec3(.018, .011, .008), vec3(.16, .092, .055), h * h * 1.5), smoothstep(1. - humoCambio * 1.1, 1.3 - humoCambio * 1.1, h + .1));
        }
        vec2 e = min(vP, 1. - vP);
        c *= smoothstep(0., .05, min(e.x, e.y)) * (.94 + .06 * sin(t * 5.3) * sin(t * 3.1)) * luz;
        gl_FragColor = vec4(c, 1.);
      }`,
  }));
  lienzo.renderOrder = 2; lienzo.frustumCulled = false;
  const hueco = new THREE.Mesh(new THREE.ShapeGeometry(formaVano(0.03)), new THREE.MeshBasicMaterial({
    colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: orden + 1, stencilZPass: THREE.ReplaceStencilOp,
  }));
  hueco.renderOrder = 1; hueco.position.z = -0.1;
  const chispas = brasas({ n: 46, sitio: rn => [(rn() - 0.5) * 3.6, -0.4 + rn() * 1.4, -1.2 - rn() * 2.4], tam: 0.03, sube: 2.6, vida: 8, semilla: 40 + orden });
  chispas.visible = false;
  grupo.add(hueco, lienzo, chispas);

  const prop = 1, fx = .5, fy = .5, fa = .9;
  return {
    grupo, uniforms, chispas: chispas.material.uniforms.fuerza,
    /**
     * `abre` va de 0 (visto por el arco, a `lejos` de la cámara) a 1 (dentro del cuadro, llenando la pantalla).
     * Dentro, `plano` = [x, y, aumento, izquierda, abajo, derecha, arriba]: qué punto del cuadro se mira y en qué
     * parte de la pantalla (de -1 a 1) cae, para no quedar debajo del texto.
     * `mueve` desplaza el cuadro de lado a lado cuando no cabe entero; `mira` inclina la perspectiva.
     */
    encuadra(abre, { lejos, vista, mueve, mira, plano = [fx, fy, 1, -1, -1, 1, 1] }) {
      const dist = vista.position.z - grupo.getWorldPosition(new THREE.Vector3()).z + LEJOS;
      const veo = 2 * LEJOS * 0.9 * Math.tan(THREE.MathUtils.degToRad(vista.fov / 2));
      const [px, py, aumento, x0, y0, xd, yd] = plano, ancho = ((xd - x0) / 2) * veo * vista.aspect, altura = ((yd - y0) / 2) * veo;
      const cx = ((x0 + xd) / 4) * veo * vista.aspect, cy = ((y0 + yd) / 4) * veo; // centro de la zona libre
      const h0 = ((CLAVE + 0.15) * (lejos + LEJOS)) / lejos / fa, h1 = Math.max(altura, ancho / prop) * 1.13 * aumento;
      const h = THREE.MathUtils.lerp(h0, h1, abre), w = h * prop;
      const sobraX = Math.max(0, h1 * prop - ancho * 1.08) / 2, sobraY = Math.max(0, h1 - altura * 1.08) / 2;
      const x1 = cx + THREE.MathUtils.clamp((0.5 - px) * h1 * prop + mueve.x, -sobraX, sobraX), y1 = cy + THREE.MathUtils.clamp((py - 0.5) * h1 + mueve.y, -sobraY, sobraY);
      lienzo.position.set(THREE.MathUtils.lerp((0.5 - fx) * h0 * prop, x1, abre), THREE.MathUtils.lerp(1.02 + (fy - 0.5) * h0, 1.5 + y1, abre), -LEJOS);
      uniforms.tam.value.set(w, h); uniforms.mira.value.copy(mira);
      // Al entrar en el cuadro ya no hace falta recortar por el hueco.
      lienzo.material.stencilFunc = abre > 0.3 && dist < LEJOS + 1.4 ? THREE.AlwaysStencilFunc : THREE.EqualStencilFunc;
      chispas.visible = abre > 0.3;
    },
  };
}

/** Cortina de humo para los arcos que todavía no tienen cuadro. */
export function velos(matrices) {
  const m = new THREE.InstancedMesh(new THREE.ShapeGeometry(formaVano(0.04)), new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { ...comun, ruido: { value: texturaRuido } },
    vertexShader: /* glsl */`
      varying vec2 vP; varying float vS;
      void main() { vP = position.xy; vS = float(gl_InstanceID) * .37; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }`,
    fragmentShader: /* glsl */`
      uniform sampler2D ruido; uniform float t; varying vec2 vP; varying float vS;
      void main() {
        vec2 p = vP * .3 + vS;
        // El tercer valor desenfoca el ruido: sin él parece encaje y no humo.
        float a = texture2D(ruido, p * .8 + vec2(t * .007, -t * .02), 3.2).r, b = texture2D(ruido, p * 1.5 + vec2(-t * .012, -t * .034) + a * .22, 2.6).g;
        float v = texture2D(ruido, p * 1.1 + vec2(a, b) * .3 - vec2(0., t * .012), 1.).b, bajo = smoothstep(2.4, 0., vP.y);
        vec3 c = vec3(.006, .004, .004) + vec3(.13, .058, .028) * smoothstep(.36, .72, a * .6 + b * .42) * (.35 + bajo) + vec3(1.5, .42, .08) * pow(v, 10.) * smoothstep(.46, .66, a) * (.25 + bajo);
        gl_FragColor = vec4(c, 1.);
      }`,
  }), matrices.length);
  matrices.forEach((x, i) => m.setMatrixAt(i, x));
  m.frustumCulled = false;
  return m;
}
