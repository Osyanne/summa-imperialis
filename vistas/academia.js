import { temas, NUMEROS } from '../contenido/temas.js';
import { idEscena, porId, registros, vecinos, tipos, tipoDe } from '../contenido/biblioteca.js';
import { duraciones, guardados, preparaSesion, recomendaciones, minutoDe } from '../contenido/estudio.js';
import { baraja, pendientes } from '../logica.js';
import { $, arteFicha, prosa, abreNotas, botonNotas } from './comun.js';
import { acceso } from './busqueda.js';
import { marcas } from './marcas.js';
import { imagen, lamina } from './arte.js';
import { pistas, fragmentos } from './cronista.js';

const tiempos = `<nav class="duraciones" aria-label="Tiempo disponible">${duraciones.map(m => `<a href="#academia/${m}">${m} <small>min</small></a>`).join('')}</nav>`;
const ficha = id => `<a ${acceso(registros.get(id))}>${registros.get(id).nombre}</a>`;
const nombre = id => registros.get(id)?.nombre;
const secciones = `<nav class="rutas-estudio"><a href="#academia">Lecciones</a><a href="#academia/guardados">Mis marcas</a><a href="#escalas">Escalas de poder</a><a href="#archivo">Archivo</a></nav>`;
const ganchos = {
  trazyn:'¿Por qué guarda ejércitos vivos en su museo?', calth:'¿Por qué abrieron fuego sus propios aliados?',
  monarchia:'¿Qué ciudad encendió el odio de una Legión?', ctan:'¿Qué comía un dios antes de conocer a los mortales?',
  nihilus:'¿Cómo se navega cuando desaparece el faro de Terra?', 'codex-astartes':'¿Quién manda después de la Herejía?',
};
let turno = 0;
export function portadaPersonal(p, retomar) {
  const r = recomendaciones(p,turno++);
  const f = porId.get(r.principal);
  const guardadas = guardados(p).length;
  const hoy = pendientes(p).length;
  return `<section class="para-ti">
    <a class="destacada" ${acceso(f)}>
      ${imagen(arteFicha(f.id),'')}
      <small>${r.origen ? 'Por tu lectura de ' + nombre(r.origen) : 'Historia recomendada'}</small>
      <strong>${f.nombre}</strong><span>${ganchos[f.id] ?? f.resumen} <b>→</b></span>
    </a>
    <div class="academia-inicio">
      <a class="rotulo" href="#academia">Academia imperial <span>Ver lecciones →</span></a>
      ${tiempos}
      ${retomar}
      <nav class="rutas-estudio"><a href="#academia/guardados" data-guardados>${guardadas ? 'Quiero repasar · ' + guardadas : 'Mis marcas'}</a><a href="#escalas">Escalas de poder</a>
        ${hoy ? `<a href="#repaso">Hoy · ${hoy} tarjetas</a>` : ''}</nav>
      <div class="sugerencias">${r.relacionadas.length ? '<small>Para entender la historia</small>' : ''}${r.relacionadas.map(ficha).join('')}
        <small>Descubre otro tema</small>${ficha(r.descubrir)}
      </div>
    </div>
  </section>`;
}

function lista(ctx) {
  const p = ctx.progreso;
  const r = recomendaciones(p);
  ctx.panel.innerHTML = `<p class="orden">Escuela del historitor</p><h2 tabindex="-1">Academia imperial</h2>${secciones}
    <section class="prepara"><h3>¿Cuánto tiempo tienes?</h3>
    <p>Elige una sesión de lectura. El tiempo es aproximado y puedes terminar cada idea a tu ritmo. Las preguntas son opcionales.</p>${tiempos}
    <p>${guardados(p).length ? 'Para repasar · '+ficha(guardados(p)[0]) : 'Te recomendamos · '+ficha(r.principal)}</p>
    ${p.sesion?.pasos?.length && p.sesion.i < p.sesion.pasos.length ? `<a class="boton" href="#academia/seguir">Retomar · ${nombre(p.sesion.pasos[p.sesion.i].id)}</a>` : ''}
    ${pendientes(p).length ? `<a class="enlace" href="#repaso/breve">Tarjetas de hoy · ${pendientes(p).length}</a>` : ''}</section>
    <h3>Elige cualquier lección</h3>
    <p>Tu marcador de los volúmenes se conserva. Si un nombre te resulta nuevo, tócalo para consultar su ficha.</p>
    <div class="temario">${temas.map((t,i) => `<details><summary>${NUMEROS[i]} · ${t.titulo}</summary>
      ${t.escenas.map((e,n) => `<a href="#academia/leccion/${idEscena(i,n+1)}">${e.titulo} <span>→</span></a>`).join('')}
      <a href="#${t.id}">Abrir volumen completo →</a></details>`).join('')}</div>`;
}
function misMarcas({panel,progreso}) {
  panel.innerHTML = `<p class="orden">Registro personal</p><h2 tabindex="-1">Mis marcas</h2>${secciones}
    <p>Solo tú cambias estas marcas. Toca de nuevo una opción para quitarla. Las <a href="#repaso">tarjetas de hoy</a> conservan su propio calendario.</p>
    <div class="guardados"></div>`;
  function pinta() {
    $('.guardados',panel).innerHTML = [['repasar','Quiero repasar'],['conozco','Lo conozco']].map(([valor,t]) => {
      const ids = guardados(progreso,valor);
      return `<section><h3>${t} · ${ids.length}</h3>${ids.length ? ids.map(id =>
        `<article><small>${tipos[tipoDe(registros.get(id))]}</small>${ficha(id)}${marcas(id,true)}</article>`).join('') : '<p>Aquí aparecerán tus próximas marcas.</p>'}</section>`;
    }).join('');
  }
  pinta();
  document.addEventListener('marcamanual',pinta);
  return {salir:() => document.removeEventListener('marcamanual',pinta)};
}

const preguntas = new Map(temas.flatMap(t => t.preguntas.map(q => ['pregunta-'+q.id,q])));
function sesion(ctx, plan) {
  const {panel,progreso,sonido} = ctx;
  let audio;
  const sube = () => { $('main').scrollTop = document.body.scrollTop = 0; $('h2',panel).focus({preventScroll:true}); };
  const para = () => { audio?.pause(); audio = null; };
  function pinta() {
    para();
    const { pasos, i, tiempo } = plan;
    progreso.sesion = plan;
    ctx.guarda();
    if (i >= pasos.length) {
      panel.innerHTML = `<p class="orden">Academia imperial · ${pasos.length} lecturas</p>
        <h2 tabindex="-1">Sesión terminada</h2><p>Tu siguiente lectura puede empezar aquí.</p>
        ${tiempos}<div class="acciones"><a class="boton" href="#academia">Elegir lección</a><a class="boton discreto" href="#">Volver al inicio</a></div>`;
      sube(); return;
    }
    const id = pasos[i].id, f = registros.get(id), m = minutoDe(id), pregunta = m ?? preguntas.get(id);
    const contexto = vecinos(f).slice(0,4);
    const obra = arteFicha(id) ?? (contexto.length && arteFicha(contexto[0]));
    const clave = m && (m.i+1)+'-'+m.n;
    const pista = clave && pistas(clave,false)[0];
    const extra = clave && m.escena.adivina && pistas(clave,true,true)[0];
    const nombre = f.tipo === 'pregunta' ? 'Pregunta de repaso' : f.nombre;
    const aclaracion = f.origen ? f.entrada : f.resumen;
    panel.innerHTML = `<div class="leccion">
      <p class="orden"><a href="#academia">Academia imperial</a> · ${tiempo} min · ${i+1} de ${pasos.length}</p>
      <progress max="${pasos.length}" value="${i+1}" aria-label="Progreso de sesión"></progress>
      ${obra ? lamina(obra,'arte-estudio') : ''}
      <h2 tabindex="-1">${nombre}</h2>
      ${aclaracion ? `<p class="sumario">${prosa(aclaracion)}</p>` : ''}
      ${contexto.length ? `<div class="sugerencias"><small>Para situarte</small>${contexto.map(ficha).join('')}</div>` : ''}
      ${pista ? `<label class="audio-estudio">Cronista imperial${fragmentos.has(clave) ? ' · Fragmento' : ''}<audio src="${pista}" preload="none" controls></audio></label>` : ''}
      ${f.tipo === 'pregunta' ? '' : `<p>${prosa(f.texto)}</p>`}
      ${marcas(id)}
      ${pregunta ? `<details class="pregunta-libre" ${!m ? 'open' : ''}><summary>Pregunta opcional</summary>
        <p>${pregunta.pregunta}</p>${baraja(pregunta.opciones).map(o => `<button class="opcion" type="button">${o}</button>`).join('')}
        <div role="status"></div>${m ? marcas('pregunta-'+m.id,true) : ''}</details>` : ''}
      <div class="rutas-estudio">${f.tipo === 'pregunta' ? ficha(f.ver[0]) : `<a ${acceso(f)}>Ampliar lectura</a>`}${f.fuentes ? botonNotas(f) : ''}</div>
      <div class="acciones">${i ? '<button class="boton discreto" data-previa>Anterior</button>' : ''}
        <button class="boton" data-siguiente>${i === pasos.length-1 ? 'Terminar sesión' : 'Siguiente lectura'}</button></div>
      <a class="enlace" href="#academia">Guardar y salir</a>
    </div>`;
    audio = $('audio',panel);
    if (audio) sonido.mensaje(audio);
    $('.pregunta-libre',panel)?.addEventListener('click',e => {
      const b = e.target.closest('.opcion');
      if (!b) return;
      const bien = b.textContent === pregunta.opciones[0];
      for (const opcion of panel.querySelectorAll('.opcion')) opcion.disabled = true;
      $('.pregunta-libre [role=status]',panel).innerHTML = `<p><b>${bien ? 'Correcto' : pregunta.opciones[0]}</b> · ${prosa(pregunta.porque)}</p>
        ${extra ? `<label class="audio-estudio">Explicación${fragmentos.has(clave+'-r') ? ' · Fragmento' : ''}<audio src="${extra}" controls preload="none"></audio></label>` : ''}`;
      const segunda = $('.pregunta-libre audio',panel);
      if (segunda) {
        para(); sonido.mensaje(segunda);
        segunda.addEventListener('play',() => { $('audio',panel)?.pause(); audio = segunda; });
        if (pista) $('audio',panel).addEventListener('play',() => { segunda.pause(); audio = $('audio',panel); });
      }
    });
    $('[data-notas]',panel)?.addEventListener('click',() => abreNotas(f,f.nombre));
    $('[data-previa]',panel)?.addEventListener('click',() => { plan.i--; pinta(); });
    $('[data-siguiente]',panel).onclick = () => { plan.i++; pinta(); };
    sube();
  }
  pinta();
  return { salir:para };
}

export function academia(ctx,{id,detalle}) {
  ctx.panel.classList.add('estudio');
  if (id === 'guardados') return misMarcas(ctx);
  const actual = ctx.progreso.sesion;
  if (id === 'seguir' && actual?.pasos?.every(s => registros.has(s.id))) return sesion(ctx,actual);
  const elegido = id === 'pregunta' ? 'pregunta-'+detalle : id === 'leccion' ? detalle : null;
  if (duraciones.includes(+id) || registros.has(elegido)) {
    const plan = preparaSesion(ctx.progreso,elegido ? 1 : +id,elegido,ctx.sonido.ritmo);
    if (elegido) plan.pasos = plan.pasos.slice(0,1);
    history.replaceState(null,'','#academia/seguir');
    return sesion(ctx,{...plan,i:0});
  }
  lista(ctx);
}
