import { busca, tipos, tipoDe, normaliza } from '../contenido/biblioteca.js';
import { $ } from './comun.js';

const seguro = t => String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
export const filtros = `<label class="filtra">Filtrar
  <select aria-label="Tipo de resultado"><option value="">Todo</option>${Object.entries(tipos).map(([id,t]) => `<option value="${id}">${t}</option>`).join('')}</select></label>`;

function resalta(texto, claves) {
  const tokens = texto.split(/([\p{L}0-9’']+)/u);
  const coincide = t => claves.some(k => k.length < 4 ? normaliza(t) === k : normaliza(t).includes(k));
  const i = Math.max(0,tokens.findIndex(coincide) - 16), fin = i+72;
  return (i ? '… ' : '') + tokens.slice(i,fin).map(t => coincide(t) ? `<mark>${seguro(t)}</mark>` : seguro(t)).join('') + (fin < tokens.length ? '…' : '');
}

export const acceso = f => f.ruta ? `href="${f.ruta}"` : `href="#archivo/${f.id}" data-ficha="${f.id}"`;
function fila({f,extracto,claves}) {
  return `<li><a ${acceso(f)} data-pasaje="${seguro(extracto)}">
    <small>${tipos[tipoDe(f)]}${f.cuerpo ? ' · Legión' : f.legion ? ' · Primarca' : ''}</small>
    <b>${seguro(f.nombre)}</b><span>${resalta(extracto,claves)}</span></a></li>`;
}

export function resultados(panel, q) {
  const tipo = $('.filtra select',panel).value;
  const lista = busca(q,tipo);
  const destino = $('.fichas', panel);
  const completas = lista.filter(r => r.completa);
  const respuesta = completas[0];
  const titulo = !lista.length ? 'Sin coincidencias. Prueba otro nombre o cambia el filtro.' :
    completas.length ? `${completas.length} coincidencias · ${lista.length-completas.length} relacionadas` :
    'Solo encontramos coincidencias parciales.';
  $('.cuantas',panel).textContent = titulo;
  const breve = respuesta?.juntos && respuesta.claves.length > 1 && /[?¿]|\b(qu[eé]|qui[eé]n|c[oó]mo)\b/i.test(q);
  let limite = 24;
  function dibuja() {
    destino.innerHTML = `${breve ? '<h3>Extracto del archivo</h3>' : ''}
      <ul class="hallazgos">${lista.slice(0,limite).map(fila).join('')}</ul>
      ${lista.length > limite ? '<button class="boton discreto" type="button" data-mas>Más resultados</button>' : ''}`;
    const mas = $('[data-mas]',destino);
    if (mas) mas.onclick = () => { limite += 24; dibuja(); };
  }
  dibuja();
}

let volver;
export function recuerdaBusqueda(panel) {
  const campo = $('.busca input',panel);
  if (!campo?.value) return;
  const modal = panel.matches('dialog');
  const contenedor = modal ? panel : $('main');
  volver = {
    hash:location.hash, q:campo.value, filtro:$('.filtra select',panel).value, modal,
    scroll:contenedor.scrollTop, cuerpo:document.body.scrollTop, main:$('main').scrollTop,
    lectura:$('.panel .cuerpo')?.scrollTop, glosario:!!$('.panel [data-glosario][open]'),
  };
}
export function iniciaBusqueda() {
  const dlg = $('.buscador');
  function abrir() {
    if (!dlg.children.length) {
      dlg.innerHTML = `<div class="tope-busqueda"><label class="busca"><span class="oculto">Buscar</span>
        <input type="search" placeholder="Nombre o pregunta…" enterkeyhint="search" autocomplete="off"></label>
        <button class="enlace" type="button" data-cerrar>Cerrar</button></div>
        ${filtros}<p class="cuantas" role="status"></p><div class="fichas"></div>`;
      const muestra = () => {
        const q = $('input',dlg).value.trim();
        if (q) resultados(dlg,q);
        else {
          $('.cuantas',dlg).textContent = 'Consulta el archivo sin conexión';
          $('.fichas',dlg).innerHTML = `<div class="sugeridas">${['¿Qué hizo Erebus en Calth?', 'C’tan','Codex Astartes','Ultramarines','Isstvan V'].map(t => `<button class="enlace" type="button">${t}</button>`).join('')}</div>`;
        }
      };
      dlg.addEventListener('input',muestra);
      dlg.addEventListener('click',e => {
        if (e.target === dlg || e.target.closest('[data-cerrar]')) dlg.close();
        if (e.target.closest('.sugeridas button')) { $('input',dlg).value = e.target.textContent; muestra(); }
      });
      muestra();
    }
    dlg.showModal();
    $('input',dlg).focus(); $('input',dlg).select();
  }
  document.addEventListener('click',e => {
    if (e.target.closest('[data-buscar]')) abrir();
    if (e.target.closest('a[href^="#"]:not([data-ficha])')) {
      recuerdaBusqueda(dlg.open ? dlg : $('.panel'));
      if (dlg.open) dlg.close();
    }
  },true);
  document.addEventListener('keydown',e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !$('dialog[open]')) {
      e.preventDefault(); abrir();
    }
  });
  window.addEventListener('hashchange', () => {
    if (!volver || location.hash !== volver.hash) return;
    const memoria = volver; volver = null;
    requestAnimationFrame(() => {
      const raiz = memoria.modal ? dlg : $('.panel');
      if (memoria.modal) abrir();
      const campo = $('.busca input',raiz);
      if (!campo) return;
      campo.value = memoria.q; $('.filtra select',raiz).value = memoria.filtro;
      campo.dispatchEvent(new Event('input',{bubbles:true}));
      const glosario = $('.panel [data-glosario]');
      if (memoria.glosario && glosario) glosario.open = true;
      requestAnimationFrame(() => {
        if (memoria.modal) dlg.scrollTop = memoria.scroll;
        $('main').scrollTop = memoria.main;
        document.body.scrollTop = memoria.cuerpo;
        const lectura = $('.panel .cuerpo');
        if (lectura && memoria.lectura) lectura.scrollTop = memoria.lectura;
      });
    });
  });
}
