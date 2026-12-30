import { legiones } from '../contenido/legiones.js';
import { doctrinas } from '../contenido/doctrinas.js';
import { porId } from '../contenido/biblioteca.js';
import { recorridoDe } from '../contenido/campana.js';
import { fases } from '../contenido/isstvan.js';
import { $, arteFicha, prosa, botonNotas, abreNotas } from './comun.js';
import { imagen } from './arte.js';
import { marcas } from './marcas.js';

const escalasDeReferencia = [
  [
    ['astra-militarum','Humano','Un soldado depende del entrenamiento y su equipo. Una dotación de armas pesadas bien situada puede abatir a un adversario físicamente muy superior.'],
    ['marines-espaciales','Marine espacial','Órganos implantados, armadura motorizada y reflejos sobrehumanos permiten operar bajo fuego letal para la infantería corriente.'],
    ['custodes','Custodio','Cada guardián del Emperador recibe una preparación individual. Su ventaja personal no sustituye a una compañía entera cuando hay que cubrir varios accesos.'],
    ['primarcas','Primarca','Un primarca puede romper una línea de marines y dirigir una guerra planetaria. Sus dones, desde la previsión hasta el vuelo, varían mucho entre hermanos.'],
    ['ctan','Fragmentos y dioses estelares','Incluso un fragmento puede alterar la materia. El resultado depende de cuánto poder se conserve y de las barreras que lo mantienen cautivo. Un C’tan íntegro operaba a escala estelar.'],
    ['caos','Entidades de la disformidad','Un dios del Caos actúa a través de emociones, cultos y demonios. Su influencia puede alcanzar mundos enteros, pero manifestarse en la realidad exige condiciones concretas.'],
  ],
  [
    ['legiones-astartes','Escuadra','Capturar una sala, cubrir una retirada o destruir un generador. Su especialización importa más que su tamaño.'],
    ['codex-astartes','Compañía','Puede combinar escuadras, transporte y apoyo pesado para controlar una posición o un distrito.'],
    ['segunda-fundacion','Capítulo independiente','Su propia flota y reservas permiten emprender campañas. Desplegar tantas tropas en un solo frente puede exigir abandonar otros.'],
    ['legiones-astartes','Legión de la Gran Cruzada','Desplegaba múltiples expediciones al mismo tiempo y podía absorber pérdidas devastadoras. La emboscada de Isstvan V muestra el límite de esa ventaja.'],
    ['indomitus','Flotas de cruzada','Coordinan ejércitos, naves y recursos de muchos mundos. La logística y los pasos entre sistemas condicionan su alcance.'],
  ],
  [
    ['tau','Expansión regional','El Imperio T’au combina diplomacia y potencia de fuego en regiones conectadas. Las distancias frenan la llegada de refuerzos.'],
    ['aeldari','Red dispersa','La Telaraña permite a los mundos astronave intervenir muy lejos de sus bases. Perder una pequeña fuerza veterana puede tener un coste irreparable.'],
    ['necrones','Potencial latente','Una dinastía despierta puede desplegar tecnología que deshace la materia. Numerosas tumbas permanecen inactivas y sus gobernantes rivalizan.'],
    ['imperium','Presencia galáctica','La humanidad dispone de enormes reservas industriales. Los tiempos de viaje y la Gran Fisura pueden volver inútiles esas reservas para un planeta aislado.'],
    ['tiranidos','Amenaza extragaláctica','Una flota enjambre convierte la biomasa capturada en nuevos combatientes. La parte de la especie que aún queda fuera de la galaxia es incierta.'],
  ],
];
const epocas = ['Gran Cruzada','Herejía de Horus','Después de la Herejía'];
const destinos = {
  ferrus:'Muerto en Isstvan V. Para una hipótesis se conserva su última forma mortal.',
  fulgrim:'Príncipe demonio de Slaanesh. Su cuerpo transformado puede manifestarse y ser desterrado.',
  sanguinius:'Muerto en la nave de Horus. Se toma su última forma mortal.',
  horus:'Muerto al final del asedio. Solo cabe compararlo como hipótesis.',
  curze:'Asesinado por M’Shen. Se toma su última forma mortal.',
  angron:'Príncipe demonio de Khorne, capaz de volver tras un destierro.',
  mortarion:'Príncipe demonio de Nurgle, rodeado de pestilencia.',
  guilliman:'Regresa con la Armadura del Destino y la espada del Emperador.',
  magnus:'Primarca demonio de Tzeentch, ligado a la disformidad.',
  perturabo:'Príncipe demonio y maestro de la guerra de asedio.',
  lorgar:'Príncipe demonio que sostiene su influencia a través de su culto.',
  lion:'Tras el largo sueño de Caliban vuelve a combatir y porta el escudo del Emperador.',
};
const terrenos = [
  ['Duelo cercano','La distancia corta premia los reflejos y el arma disponible. Un fallo deja poco tiempo para reaccionar.'],
  ['Campo abierto','Importan la movilidad y la capacidad de cerrar distancias bajo fuego. Una fuerza aislada pierde la cobertura de sus aliados.'],
  ['Fortaleza defendida','El primer mando defiende. Puede canalizar al rival por pasos estrechos. El segundo necesita reconocer los accesos y mantener suministros.'],
];
const seleccion = (etiqueta,opciones,valor) => `<label>${etiqueta}<select>${opciones.map(([id,t]) => `<option value="${id}" ${id === valor ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
function perfil(l,era) {
  const [ ,habilidad,equipo,limite] = doctrinas[l.id];
  const ruta = recorridoDe(l.id);
  const duelo = fases.find(f => f.id === 'duelos').partes[l.id];
  const armas = era === 1 && l.id === 'fulgrim' ? 'Martillo Rompeforjas y espada de Laer en Isstvan V' :
    era === 1 && l.id === 'ferrus' ? 'Brazos de metal y la espada que forjó para Fulgrim en Isstvan V' :
    era === 2 && destinos[l.id] ? destinos[l.id] : equipo;
  const hazana = era === 0 ? l.historia : era === 1 && duelo ? duelo[2] : l.mas[era][1];
  return `<article>
    <a data-ficha="${l.id}" href="#archivo/${l.id}">${imagen(arteFicha(l.id))}<h3>${l.nombre}</h3></a>
    <small>${epocas[era]}</small>
    <h4>Capacidad</h4><p>${habilidad}</p>
    <h4>Equipo y condición</h4><p>${armas}</p>
    <h4>${era === 0 ? 'Orígenes' : era === 1 && duelo ? 'Isstvan V' : 'Trayectoria'}</h4>
    <p>${prosa(hazana)}</p>
    <h4>Límite posible</h4><p>${limite}</p>
    <details><summary>Batallas · ${ruta.length}</summary>${ruta.map(b => `<a href="#campana/${l.id}/${b.id}">${b.nombre} →</a>`).join('')}</details>
    ${botonNotas(l)}${marcas(l.id,true)}</article>`;
}

function compara(panel) {
  const pares = legiones.map(l => [l.id,l.nombre]);
  const ep = epocas.map((e,i) => [i,e]);
  $('.comparador',panel).innerHTML = `<div class="seleccion-duelo">
    ${['ferrus','fulgrim'].map((id,i) => `<div>${seleccion('Primarca '+(i+1),pares,id)}${seleccion('Época '+(i+1),ep,1)}</div>`).join('')}
    </div>${seleccion('Condiciones',terrenos.map(([t],i) => [i,t]),0)}
    <div class="lectura-duelo" aria-live="polite"></div>`;
  function actualiza() {
    const [a,ia,b,ib,t] = [...panel.querySelectorAll('.comparador select')].map(s => s.value);
    const par = [a,b].map(id => legiones.find(l => l.id === id));
    const hermanos = a !== b && [a,b].every(id => ['ferrus','fulgrim'].includes(id));
    const real = hermanos && ia === '1' && ib === '1' && t === '0';
    const comun = recorridoDe(a).filter(x => recorridoDe(b).includes(x));
    const ventaja = (l,epoca) => {
      const [tactica,don,,limite] = doctrinas[l.id];
      if (l.id === 'fulgrim' && epoca === '2') return 'Su forma demoníaca cambia el alcance del ataque. La estabilidad de su manifestación importa tanto como su esgrima.';
      if (l.id === 'ferrus' && epoca !== '0') return 'Si mantiene el apoyo de la X puede cubrir los flancos. Aislado queda expuesto a la velocidad de su rival.';
      return t === '0' ? don+' '+limite : tactica+' '+limite;
    };
    $('.lectura-duelo',panel).innerHTML = `<section class="dictamen"><small>${real ? 'Encuentro histórico · Isstvan V' : 'Hipótesis · Interpretación de la app'}</small>
      ${real ? `<p>Ferrus avanza con sus veteranos antes de reunir a la X y queda aislado. Fulgrim empuña la espada de Laer y lo decapita. El demonio de la espada toma el control. Su ascenso a príncipe demonio ocurre más tarde.</p>
        <a href="#tactica/isstvan-v/duelos/ferrus">Ver el duelo y los dos partes →</a>` :
        `<p>${terrenos[t][1]}</p>${par.map((l,i) => `<p><b>${l.nombre}</b> · ${ventaja(l,[ia,ib][i])}</p>`).join('')}
        ${hermanos ? '<p>La muerte de Ferrus precede al ascenso de Fulgrim. El duelo documentado permite comparar otras condiciones.</p><a href="#tactica/isstvan-v/duelos/ferrus">Consultar el duelo histórico →</a>' : ''}
        ${a !== b && comun.length ? `<p>Ambos figuran en <a href="#campana/todas/${comun[0].id}">${comun[0].nombre}</a>. Compartir un frente no demuestra un duelo.</p>` : ''}`}
    </section><div class="perfiles">${perfil(par[0],+ia)}${perfil(par[1],+ib)}</div>`;
    panel.querySelectorAll('[data-notas]').forEach((btn,i) => {
      btn.onclick = () => abreNotas(porId.get(par[i].id),par[i].nombre);
    });
  }
  $('.comparador',panel).onchange = actualiza;
  actualiza();
}

export function escalas({panel},{id}) {
  const apartado = ['0','1','2','3'].includes(id) ? +id : 0;
  panel.classList.add('estudio');
  panel.innerHTML = `<p class="orden"><a href="#archivo">Archivo imperial</a></p><h2 tabindex="-1">Escalas de poder</h2>
    <nav class="colecciones">${['Seres','Ejércitos','Facciones','Comparador'].map((t,i) => `<a href="#escalas/${i}" ${apartado === i ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
    <p class="sumario">Interpretación de la app · ${['Del individuo a las fuerzas cósmicas. El contexto puede invertir una ventaja.','Capacidad de despliegue y mando de las fuerzas imperiales.','Alcance estratégico. Una red de rutas y un territorio continuo ofrecen ventajas distintas.','Compara etapas de un mismo primarca o elige dos rivales. Cada ficha recoge una etapa amplia y ejemplos de su equipo.'][apartado]} Las fuentes están en cada expediente.</p>
    ${marcas('escala-'+apartado)}
    ${apartado === 3 ? '<section class="comparador"></section>' : `<div class="niveles">${escalasDeReferencia[apartado].map(([id,t,descripcion]) =>
      `<a data-ficha="${id}" href="#archivo/${id}">${imagen(arteFicha(id))}<div><h3>${t}</h3><p>${descripcion}</p><small>${porId.get(id).nombre} ↗</small></div></a>`).join('')}</div>`}`;
  if (apartado === 3) compara(panel);
}
