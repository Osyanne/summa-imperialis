import * as THREE from 'three';

const vertexShader = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const paso = (uniforms, fragmentShader, extra) => new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthTest: false, depthWrite: false, ...extra });

/** Último paso de la imagen: resplandor alrededor de lo muy brillante, viñeta y grano. */
export function revelado(renderer) {
  const lienzo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), escena = new THREE.Scene().add(lienzo), camara = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  lienzo.frustumCulled = false;
  const destino = (extra) => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false, ...extra });
  // Nadie lee después la profundidad ni la plantilla: copiarlas costaba casi todo el fotograma.
  const foto = destino({ depthBuffer: true, stencilBuffer: true, samples: 4, resolveDepthBuffer: false, resolveStencilBuffer: false });
  const halos = [0, 1, 2].map(() => [destino(), destino()]);
  const luces = paso({ foto: { value: null }, px: { value: new THREE.Vector2() }, corte: { value: 0.9 } }, /* glsl */`
    uniform sampler2D foto; uniform vec2 px; uniform float corte; varying vec2 vUv;
    void main() {
      vec3 c = vec3(0.);
      for (int i = 0; i < 4; i++) {
        vec3 s = min(texture2D(foto, vUv + px * (vec2(i % 2, i / 2) * 2. - 1.)).rgb, vec3(12.));
        float l = max(s.r, max(s.g, s.b));
        c += s * smoothstep(corte * .5, corte * 1.6, l) / (1. + l * .25);
      }
      gl_FragColor = vec4(c * .25, 1.);
    }`);
  const desenfoque = paso({ foto: { value: null }, px: { value: new THREE.Vector2() } }, /* glsl */`
    uniform sampler2D foto; uniform vec2 px; varying vec2 vUv;
    void main() {
      vec3 c = texture2D(foto, vUv).rgb * .227027;
      c += (texture2D(foto, vUv + px * 1.384615).rgb + texture2D(foto, vUv - px * 1.384615).rgb) * .316216;
      c += (texture2D(foto, vUv + px * 3.230769).rgb + texture2D(foto, vUv - px * 3.230769).rgb) * .070270;
      gl_FragColor = vec4(c, 1.);
    }`);
  const final = paso({
    foto: { value: foto.texture }, a: { value: halos[0][0].texture }, b: { value: halos[1][0].texture }, c: { value: halos[2][0].texture },
    t: { value: 0 }, velo: { value: 0 }, tinte: { value: new THREE.Color('#0b0706') },
  }, /* glsl */`
    uniform sampler2D foto, a, b, c; uniform float t, velo; uniform vec3 tinte; varying vec2 vUv;
    float azar(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + t) * 43758.5453); }
    void main() {
      vec3 k = texture2D(foto, vUv).rgb + texture2D(a, vUv).rgb * .42 + texture2D(b, vUv).rgb * .4 + texture2D(c, vUv).rgb * .42;
      vec2 q = vUv - .5;
      k *= mix(1., .3, smoothstep(.32, .86, length(q * vec2(1., .92))));
      k = mix(k, tinte, velo);
      gl_FragColor = vec4(k, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb += (azar(gl_FragCoord.xy) - .5) * .034;
    }`, { toneMapped: true });

  const pinta = (material, hacia) => { lienzo.material = material; renderer.setRenderTarget(hacia); renderer.render(escena, camara); };
  let halo = true;
  return {
    final: final.uniforms,
    ajusta(w, h, { muestras, conHalo }) {
      halo = conHalo;
      for (const [i, nombre] of ['a', 'b', 'c'].entries()) final.uniforms[nombre].value = halo ? halos[i][0].texture : null;
      if (foto.samples !== muestras) foto.dispose();
      foto.samples = muestras; foto.setSize(w, h);
      halos.forEach((par, i) => par.forEach(d => d.setSize(Math.ceil(w / (4 << i)), Math.ceil(h / (4 << i)))));
    },
    pinta(mundo, vista, t) {
      renderer.setRenderTarget(foto); renderer.render(mundo, vista);
      if (halo) halos.forEach(([ida, vuelta], i) => {
        luces.uniforms.foto.value = i ? halos[i - 1][0].texture : foto.texture;
        luces.uniforms.corte.value = i ? 0.001 : 0.95;
        luces.uniforms.px.value.set(0.5 / ida.width, 0.5 / ida.height);
        pinta(luces, ida);
        desenfoque.uniforms.foto.value = ida.texture; desenfoque.uniforms.px.value.set(1 / ida.width, 0); pinta(desenfoque, vuelta);
        desenfoque.uniforms.foto.value = vuelta.texture; desenfoque.uniforms.px.value.set(0, 1 / ida.height); pinta(desenfoque, ida);
      });
      final.uniforms.t.value = t % 10;
      pinta(final, null);
    },
  };
}
