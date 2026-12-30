import { NUMEROS, temas } from '../contenido/temas.js';
import { reliquias as piezas } from '../contenido/reliquias.js';
import { marcas as aprendizaje } from './marcas.js';
import { $, prosa } from './comun.js';
import { imagen } from './arte.js';
import { temaInicial } from '../logica.js';

export function reliquias({ panel, progreso }, { id }) {
  let i = temas.findIndex(t => t.id === id);
  if (i < 0) i = temaInicial(progreso, temas);
  let motor, cerrado = false, plano = false;
  panel.innerHTML = `<div class="expositor">
    <div class="rueda" role="group" aria-label="Reliquias de los doce volúmenes">
      <div class="objeto"><canvas tabindex="0" aria-label="Girar la pieza arrastrando o con las flechas"></canvas></div>
      ${NUMEROS.map((n,j) => {
        const a = 2*Math.PI*j/NUMEROS.length;
        return `<button aria-label="${n} · ${piezas[j].nombre}" style="left:${50+43*Math.sin(a)}%;top:${50-43*Math.cos(a)}%">${n}</button>`;
      }).join('')}
    </div>
    <p class="pista-giro" role="status">Preparando la pieza…</p>
    </div><section class="cartela">
    <div class="avance-pieza"><button aria-label="Reliquia anterior">‹</button><p>Vitrina de reliquias</p><button aria-label="Reliquia siguiente">›</button></div>
    <article aria-live="polite"></article></section>`;
  const parte = $('.objeto', panel), lienzo = $('canvas', parte), aviso = $('.pista-giro', panel);
  const marcas = [...panel.querySelectorAll('.rueda button')];
  function alternativa() {
    plano = true;
    motor?.salir(); motor = null;
    parte.innerHTML = imagen(temas[i].portada, 'sustituto');
    aviso.textContent = 'Vista ilustrada · 3D no disponible';
  }
  function muestra() {
    const obra = piezas[i], t = temas[i];
    marcas.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    $('article', panel).innerHTML = `<p class="orden">Volumen ${NUMEROS[i]} · ${t.titulo}</p>
      <h2 tabindex="-1">${obra.nombre}</h2>
      <p>${prosa(obra.dato)}</p>${aprendizaje('reliquia-'+t.id)}
      <div class="acciones"><a class="boton" href="#${t.id}">Abrir volumen</a>
      <a class="enlace" href="${obra.referencia}" target="_blank" rel="noopener noreferrer">Fuente ↗</a></div>
      <small>Pieza simbólica de Summa Imperialis</small>`;
    history.replaceState(null, '', '#reliquias/' + t.id);
    if (plano) alternativa();
    else motor?.elige(t.id);
  }
  const mueve = paso => { i = (i + paso + temas.length) % temas.length; muestra(); };
  marcas.forEach((b,k) => { b.onclick = () => { i = k; muestra(); }; });
  panel.querySelectorAll('.avance-pieza button').forEach((b,j) => { b.onclick = () => mueve(j ? 1 : -1); });
  muestra();
  lienzo.addEventListener('webglcontextlost', () => { if (!cerrado && !plano) alternativa(); });
  if (!window.WebGL2RenderingContext) alternativa();
  else import('../escena/vitrina.js').then(({ vitrina }) => {
    if (cerrado || plano) return;
    motor = vitrina(lienzo);
    motor.elige(temas[i].id);
    aviso.textContent = 'Arrastra para girar · Elige un número para cambiar';
  }).catch(() => { if (!cerrado) alternativa(); });
  return { tecla: mueve, salir() { cerrado = true; motor?.salir(); } };
}
