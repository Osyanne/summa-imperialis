import * as THREE from 'three';
import { objeto } from './objetos.js';
import { entorno, listo, laton, hierro, piedra } from './materiales.js';

// Una sola pieza, sin sombras dinámicas, postprocesado ni bucle en reposo.
export function vitrina(canvas) {
  const gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.34;
  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(36, 1, .05, 20);
  camara.position.set(0, .12, 3.6);
  camara.lookAt(0, 0, 0);
  escena.environment = entorno(gl);
  escena.environmentIntensity = 1.35;
  const foco = (tono, intensidad, x, y, z) => {
    const luz = new THREE.DirectionalLight(tono, intensidad);
    luz.position.set(x, y, z);
    escena.add(luz);
  };
  escena.add(new THREE.HemisphereLight(0xffefcf, 0xb57053, 1.6));
  foco(0xffdeaa, 3.4, 3, 4, 4);
  foco(0xbacfff, 2.5, -4, 2, -1);
  const giro = new THREE.Group();
  escena.add(giro);
  let pieza, cuadro = 0, cerrado = false, dedo, lado = 0, densidad = 0;
  function dibuja() {
    cuadro = 0;
    if (cerrado || !pieza || document.hidden) return;
    const ancho = canvas.clientWidth;
    if (!ancho) return;
    const d = Math.min(devicePixelRatio, dedo ? 1.5 : 2.75, 1024 / ancho);
    if (d !== densidad || ancho !== lado) {
      lado = ancho;
      densidad = d;
      gl.setSize(Math.round(lado * d), Math.round(lado * d), false);
    }
    gl.render(escena, camara);
  }
  function solicita() {
    if (!cuadro && !cerrado) cuadro = requestAnimationFrame(dibuja);
  }
  function retira() {
    if (!pieza) return;
    giro.remove(pieza);
    const materiales = new Set();
    pieza.traverse(n => {
      n.geometry?.dispose();
      if (n.material) for (const mat of [n.material].flat()) materiales.add(mat);
    });
    for (const mat of materiales) if (![hierro, laton, piedra].includes(mat)) mat.dispose();
    pieza = null;
  }
  function elige(id) {
    retira();
    const modelo = objeto(id);
    modelo.anima(1.9);
    pieza = modelo.cuerpo;
    pieza.position.set(0, 0, 0);
    giro.add(pieza);
    giro.rotation.set(0, 0, 0);
    giro.scale.setScalar(1);
    giro.updateMatrixWorld(true);
    const caja = new THREE.Box3();
    pieza.traverse(n => {
      if (n.isMesh && !n.material.transparent) caja.expandByObject(n);
      // El brillo suma luz, pero su plano no debe tapar el fondo del anillo.
      if (n.material?.blending === THREE.AdditiveBlending) {
        Object.assign(n.material, {
          blending: THREE.CustomBlending,
          blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor,
          blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
        });
      }
    });
    if (caja.isEmpty()) caja.setFromObject(pieza);
    pieza.position.copy(caja.getCenter(new THREE.Vector3())).negate();
    const tam = caja.getSize(new THREE.Vector3());
    giro.scale.setScalar(1.8 / Math.max(tam.x, tam.y, tam.z, .01));
    giro.rotation.set(.20, -.28, 0);
    solicita();
  }
  canvas.onpointerdown = e => {
    if (dedo || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    dedo = e;
  };
  canvas.onpointermove = e => {
    if (e.pointerId !== dedo?.pointerId) return;
    giro.rotation.y += (e.clientX - dedo.clientX) * .018;
    giro.rotation.x = THREE.MathUtils.clamp(giro.rotation.x + (e.clientY - dedo.clientY) * .013, -1.2, 1.2);
    dedo = e;
    solicita();
  };
  canvas.onlostpointercapture = () => { dedo = null; solicita(); };
  canvas.onkeydown = e => {
    if (!e.key.startsWith('Arrow')) return;
    e.stopPropagation(); e.preventDefault();
    giro.rotation.y += ({ ArrowRight: .35, ArrowLeft: -.35 })[e.key] || 0;
    giro.rotation.x = THREE.MathUtils.clamp(giro.rotation.x + (({ ArrowUp: -.25, ArrowDown: .25 })[e.key] || 0), -1.2, 1.2);
    solicita();
  };
  const ajuste = new ResizeObserver(solicita);
  ajuste.observe(canvas);
  document.addEventListener('visibilitychange', solicita);
  listo.then(solicita);
  return { elige, salir() {
    cerrado = true;
    cancelAnimationFrame(cuadro);
    ajuste.disconnect();
    document.removeEventListener('visibilitychange', solicita);
    retira();
    escena.environment.dispose();
    gl.dispose();
    gl.forceContextLoss();
  } };
}
