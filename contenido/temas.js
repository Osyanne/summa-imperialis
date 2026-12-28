import { ampliaciones } from './ampliaciones.js';
import { temasImperio } from './imperio.js';
import { temasEjercitos } from './ejercitos.js';
import { temasFronteras } from './fronteras.js';
import { portadas } from './portadas.js';

export const NUMEROS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

// `plano` controla la cámara del cielo 3D. La lámina de lectura se asigna al final.
// En `opciones`, la primera es siempre la correcta: se barajan al enseñarlas.
// Los enlaces van como [[ficha|lo que se lee]] y `canon` avisa de lo que no es firme.
const recorrido = [
  {
    id: 'galaxia-en-guerra', titulo: 'Una galaxia en guerra',
    escenas: [
      {
        titulo: 'Asómate al año 40.000', plano: [0.2, 0.74, 1.6],
        texto: 'Estás a punto de entrar en un futuro muy lejano: el final del milenio 41. La humanidad llegó a las estrellas hace mucho, pero no encontró la paz. Vive rodeada de alienígenas hostiles, de traidores y de criaturas que no deberían existir. En este universo casi nadie es del todo bueno. Lo que hay es guerra, en todas partes y sin final a la vista.',
        canon: 'Los textos oficiales siguen situando la acción al final del milenio 41. Parte de la prensa ya habla del 42, porque desde la Gran Fisura las fechas no son fiables.',
        fuentes: ['wk-en', 'wk-es', 'wc-hh', 'pcg'],
      },
      {
        titulo: 'Un millón de mundos', plano: [0.82, 0.76, 1.8],
        texto: 'Los humanos forman el [[imperium|Imperium de la Humanidad]]: alrededor de un millón de mundos gobernados desde [[terra|Terra]], nuestra Tierra. Es enorme, viejo y está en decadencia. Ya casi no inventa nada: conserva máquinas que apenas entiende y las trata como reliquias. Teme a los alienígenas, a los herejes y a los mutantes. Y venera como a un dios al hombre que lo fundó: el [[emperador|Emperador]].',
        fuentes: ['wc-que', 'wk-en', 'es-mec', 'wc-hh'],
      },
      {
        titulo: 'El hombre del Trono', plano: [0.91, 0.5, 1.9],
        texto: 'Hace unos diez mil años, su hijo predilecto, [[horus|Horus]], se rebeló contra él. El Emperador lo mató, pero quedó destrozado. Desde entonces no se ha vuelto a levantar del [[trono-dorado|Trono Dorado]], una máquina que falla y que ya nadie sabe reparar.',
        adivina: {
          pregunta: '¿Qué crees que lo mantiene con vida?',
          opciones: ['El sacrificio diario de personas', 'La sangre de sus otros hijos', 'Un pacto con los Dioses del Caos'],
          cuenta: 'Cada día, el Trono consume la vida de [[psiquicos|psíquicos]], personas con poderes mentales que el Imperium recoge por toda la galaxia. Eso mantiene con vida al Emperador. Su mente dirige la luz del faro que guía a las naves humanas. Sin él, los viajes entre estrellas serían casi imposibles.',
        },
        canon: 'Cuántos mueren al día depende de la fuente: los textos oficiales hablan de «miles» y otros dicen mil.',
        fuentes: ['wc-hh', 'wg-emp', 'bl-trono', 'vidaextra', 'bl-astro'],
      },
      {
        titulo: 'La disformidad', plano: [0.15, 0.2, 1.7],
        texto: 'Para ir de una estrella a otra, las naves humanas cruzan la [[disformidad|disformidad]]: otra dimensión, hecha de energía psíquica, donde las emociones de los vivos toman forma. El odio, el miedo y el deseo de incontables seres han creado allí demonios y dioses: el [[caos|Caos]]. Para orientarse usan el [[astronomicon|Astronomicón]], un faro que alimenta un coro de psíquicos. El Emperador dirige su luz.',
        fuentes: ['wk-en', 'wk-hh', 'bl-astro', 'wg-emp'],
      },
      {
        titulo: 'La galaxia, partida en dos', plano: [0.31, 0.38, 1.9],
        texto: 'Durante milenios, el mundo fortaleza de Cadia contuvo a los ejércitos del Caos. Cuando cayó, se abrió la [[gran-fisura|Gran Fisura]], una tormenta de disformidad que partió la galaxia en dos. Al otro lado queda el Imperium Nihilus, sin la luz del Emperador. En medio del desastre despertó [[guilliman|Roboute Guilliman]], uno de sus hijos, tras diez mil años en estasis. Hoy dirige el contraataque: la Cruzada Indomitus.',
        canon: 'La destrucción de los pilones de [[cadia|Cadia]] contribuyó a abrir la Fisura. Sigue en discusión qué otros factores intervinieron.',
        fuentes: ['hist-cadia', 'pcg', 'es-caos', 'bl-tormentas', 'wk-es'],
      },
      {
        titulo: 'Todos contra todos', plano: [0.56, 0.27, 1.5],
        texto: 'El [[caos|Caos]] quiere derribar el Imperium. Los [[aeldari|Aeldari]], una raza antigua y en declive, luchan por no extinguirse. Los [[necrones|necrones]] despiertan para recuperar una galaxia que fue suya. Los [[orkos|orkos]] pelean por gusto. Los [[tiranidos|tiránidos]] devoran todo lo que vive. El joven Imperio [[tau|T’au]] invita a unirse a su Bien Supremo, o lo impone. Y las [[votann|Ligas de los Votann]], parientes de los humanos, van por libre.',
        fuentes: ['wk-en', 'es-nec', 'es-ork', 'es-tir', 'es-tau', 'es-ael', 'wc-kin'],
      },
    ],
    preguntas: [
      { id: 'galaxia-1', escena: 2, pregunta: '¿Qué es el Imperium de la Humanidad?', opciones: ['El dominio humano: cerca de un millón de mundos regidos desde Terra', 'Una alianza entre humanos y alienígenas', 'La flota que protege la Tierra', 'Una religión prohibida'], porque: 'Reúne alrededor de un millón de mundos y venera al Emperador como a un dios.' },
      { id: 'galaxia-2', escena: 3, pregunta: '¿Qué consume el Trono Dorado para mantener con vida al Emperador?', opciones: ['Psíquicos, sacrificados cada día', 'La energía de una estrella', 'Reliquias de Marte', 'Almas de Aeldari'], porque: 'El Imperium recoge psíquicos por toda la galaxia. Los más débiles acaban en el [[trono-dorado|Trono Dorado]].' },
      { id: 'galaxia-3', escena: 4, pregunta: '¿Para qué sirve el Astronomicón?', opciones: ['Para guiar a las naves por la disformidad', 'Para avisar de los ataques del Caos', 'Para hablar entre planetas', 'Para contar los mundos del Imperium'], porque: 'Es un faro psíquico que nace en Terra. Sin su luz, orientarse en la disformidad es casi imposible.' },
      { id: 'galaxia-4', escena: 5, pregunta: '¿Qué le hizo la Gran Fisura a la galaxia?', opciones: ['La partió en dos', 'Apagó todas sus estrellas', 'Destruyó Terra', 'Cerró la disformidad'], porque: 'Se abrió tras la caída de Cadia. La mitad que quedó a oscuras se llama Imperium Nihilus.' },
      { id: 'galaxia-5', escena: 6, pregunta: '¿Qué buscan los tiránidos?', opciones: ['Devorar todo lo que vive', 'Recuperar un imperio perdido', 'Convertir a las demás razas', 'Vengarse del Emperador'], porque: 'Llegan de fuera de la galaxia en flotas colmena y dejan los planetas sin vida. No negocian: comen.' },
    ],
  },
  {
    id: 'antes-del-imperio', titulo: 'Antes del Imperio',
    escenas: [
      {
        titulo: 'La Guerra en el Cielo', plano: [0.53, 0.17, 1.8],
        texto: 'Millones de años antes de que existiera el ser humano, los necrontyr vivían poco y enfermos. Miraban con rencor a los [[ancestrales|Ancestrales]], casi inmortales, que cruzaban la galaxia por la [[telarana|Telaraña]], una red de pasajes fuera del espacio normal. Los necrontyr les declararon la guerra y la estaban perdiendo: siempre llegaban tarde, porque nadie se movía como los Ancestrales.',
        canon: '¿Hace cuánto? Los textos oficiales recientes dicen solo «millones de años». Otras fuentes hablan de 60 o de 65 millones.',
        fuentes: ['wc-bio', 'bl-nec', 'gh-nec', 'es-nec'],
      },
      {
        titulo: 'El pacto', plano: [0.19, 0.83, 2.1],
        texto: 'Su soberano, [[rey-silente|Szarekh, el Rey Silente]], encontró aliados: los [[ctan|C’tan]], seres que se alimentaban de estrellas. Los C’tan le ofrecieron lo que su pueblo más deseaba, no morir. Pasarían sus mentes a cuerpos de metal viviente y nadie volvería a enfermar. Szarekh aceptó por todos.',
        adivina: {
          pregunta: '¿Qué crees que perdieron?',
          opciones: ['El alma', 'Sus planetas', 'La voz'],
          cuenta: 'Los C’tan devoraron sus almas. Los necrontyr despertaron convertidos en [[necrones|necrones]]: máquinas obedientes, sin voluntad. Solo los de mayor rango conservaron su mente, y hasta ellos quedaron atados a las órdenes del Rey Silente. Iban a ganar la guerra, pero ya no eran nadie.',
        },
        fuentes: ['wc-bio', 'es-nec', 'gh-nec', 'bl-rey'],
      },
      {
        titulo: 'El Gran Sueño', plano: [0.56, 0.47, 2.2],
        texto: 'Con cuerpos de metal y dioses de su lado, los necrones vencieron a los Ancestrales. Después se volvieron contra los C’tan que los habían engañado y los rompieron en fragmentos. Pero quedaron agotados, y razas jóvenes como los Aeldari ya eran demasiado fuertes. Así que se encerraron en sus mundos necrópolis para dormir millones de años y despertar cuando la galaxia volviera a estar a su alcance.',
        canon: 'En ediciones antiguas, los C’tan seguían siendo los amos de los necrones. La rebelión es la versión actual.',
        fuentes: ['gh-nec', 'bl-rey', 'wc-bio', 'es-nec'],
      },
      {
        titulo: 'La edad de oro humana', plano: [0.5, 0.42, 1.15],
        texto: 'Salta hasta el milenio 18, más o menos. La humanidad ya viaja por la disformidad y coloniza la galaxia. Sus colonias llevan [[plantillas|plantillas de construcción estándar]], máquinas que guardan los planos de casi todo lo que puedan necesitar. Otras máquinas incluso piensan. Hoy el Imperium llama a esa época [[era-oscura|Era Oscura de la Tecnología]], y busca sus restos como si fueran tesoros sagrados.',
        canon: 'Las fechas son aproximadas. Suele situarse entre los milenios 15 y 25, pero cada fuente mueve un poco los límites.',
        fuentes: ['pcg', 'bl-dark', 'es-mec'],
      },
      {
        titulo: 'Las máquinas se rebelan', plano: [0.75, 0.66, 2.3],
        texto: 'Aquellas máquinas que pensaban, los [[hombres-de-hierro|Hombres de Hierro]], se alzaron contra sus creadores. La humanidad ganó, muy debilitada. A la vez empezaron a nacer psíquicos por todas partes, y a través de ellos entraron demonios. Luego, enormes tormentas de disformidad dejaron aislado cada mundo. Así fueron los cinco mil años de la [[era-conflictos|Era de los Conflictos]]. Por eso el Imperium prohíbe las máquinas que piensan.',
        fuentes: ['wc-hh', 'bl-strife', 'bl-dark', 'bl-hierro', 'pcg'],
      },
      {
        titulo: 'El grito de Slaanesh', plano: [0.7, 0.3, 2],
        texto: 'Mientras tanto, los [[aeldari|Aeldari]] dominaban la galaxia. Sin nada por lo que luchar, se entregaron a todos los excesos, y esos excesos fueron tomando forma en la disformidad. Al nacer, un nuevo dios del Caos, [[slaanesh|Slaanesh]], devoró miles de millones de sus almas y abrió el [[ojo-del-terror|Ojo del Terror]]. Fue el fin de su imperio. Pero las tormentas se calmaron, y en Terra alguien llevaba tiempo esperándolo.',
        canon: 'Suele fecharse a principios del milenio 30, pero algunas novelas lo sitúan miles de años antes.',
        fuentes: ['es-ael', 'gh-fall', 'bl-strife'],
      },
    ],
    preguntas: [
      { id: 'antes-1', escena: 1, pregunta: '¿Por qué odiaban los necrontyr a los Ancestrales?', opciones: ['Porque vivían poco y enfermos, y los Ancestrales eran casi inmortales', 'Porque les habían robado su planeta', 'Porque adoraban a otros dioses', 'Porque habían creado a los humanos'], porque: 'Ese rencor los llevó a la Guerra en el Cielo y, después, al pacto con los C’tan.' },
      { id: 'antes-2', escena: 2, pregunta: '¿Qué perdieron los necrontyr al pasar a cuerpos de metal viviente?', opciones: ['El alma', 'Su planeta de origen', 'La inmortalidad', 'Sus armas'], porque: 'Los C’tan devoraron sus almas durante la biotransferencia. Así nacieron los [[necrones|necrones]].' },
      { id: 'antes-3', escena: 3, pregunta: '¿Por qué se echaron a dormir los necrones?', opciones: ['Porque estaban agotados y las razas jóvenes eran más fuertes', 'Porque se lo ordenaron los C’tan', 'Porque se quedaron sin metal', 'Porque los encerraron los Aeldari'], porque: 'Ganaron a los Ancestrales y rompieron a los C’tan, pero ya no podían con los Aeldari. Dormir era esperar un momento mejor.' },
      { id: 'antes-4', escena: 5, pregunta: '¿Por qué prohíbe el Imperium las máquinas que piensan?', opciones: ['Porque los Hombres de Hierro se rebelaron contra la humanidad', 'Porque las inventaron los Aeldari', 'Porque atraen a los tiránidos', 'Porque nadie sabe fabricarlas en Marte'], porque: 'Aquella guerra fue una de las causas del derrumbe de la edad de oro humana.' },
      { id: 'antes-5', escena: 6, pregunta: '¿Qué nació de los excesos de los Aeldari?', opciones: ['Slaanesh, un dios del Caos', 'El Emperador', 'Los Hombres de Hierro', 'La Gran Fisura'], porque: 'Su nacimiento destruyó el imperio Aeldari y abrió el [[ojo-del-terror|Ojo del Terror]].' },
    ],
  },
  {
    id: 'emperador-gran-cruzada', titulo: 'El Emperador y la Gran Cruzada',
    escenas: [
      {
        titulo: 'Terra en ruinas', plano: [0.33, 0.55, 2.2],
        texto: 'Al final de la Era de los Conflictos, Terra era un mundo arrasado que se repartían los señores de la guerra. De entre ellos surgió un hombre que llevaba milenios viviendo oculto: el [[emperador|Emperador]]. Creó soldados alterados genéticamente, los [[guerreros-del-trueno|Guerreros del Trueno]], y con ellos sometió el planeta entero. Tardó siglos. Todavía hoy nadie sabe con certeza de dónde venía.',
        canon: 'En los años 80 se publicó un origen concreto, con chamanes de la prehistoria. Hoy se considera desfasado.',
        fuentes: ['wc-hh', 'wg-emp', 'bl-strife'],
      },
      {
        titulo: 'Veinte hijos robados', plano: [0.72, 0.17, 1.7],
        texto: 'Para conquistar la galaxia necesitaba algo mejor. A partir de sus propios genes creó veinte [[primarcas|primarcas]], generales sobrehumanos. No llegó a criarlos: siendo aún bebés, alguien se los llevó del laboratorio y los dispersó por la galaxia. El Emperador conservó su material genético y con él fabricó las veinte Legiones de [[marines-espaciales|Marines Espaciales]], una por cada hijo perdido.',
        canon: 'Casi todas las fuentes culpan a los Dioses del Caos. En novelas recientes, una mujer llamada Erda dice que fue ella.',
        fuentes: ['wg-emp', 'bl-strife', 'bl-dispersos', 'wk-sm'],
      },
      {
        titulo: 'La alianza con Marte', plano: [0.9, 0.33, 2.2],
        texto: 'Un ejército así necesitaba naves y armas, y eso lo hacía Marte. Allí mandaba el [[mechanicum|Mechanicum]], un culto que adora a las máquinas. El Emperador reparó una con solo tocarla, y muchos creyeron ver al Omnissiah, la encarnación de su dios. Firmaron una alianza: Marte armaría la conquista y conservaría sus creencias y su gobierno. No todos en el planeta quedaron contentos.',
        canon: 'El Imperium lo llama Tratado de Marte y el Mechanicum, Tratado de Olympus. La fecha cambia según la fuente.',
        fuentes: ['sp-marte', 'gu-unif', 'pcg', 'wc-marte'],
      },
      {
        titulo: 'La Gran Cruzada', plano: [0.63, 0.43, 1.9],
        texto: 'Con las tormentas en calma empezó la [[gran-cruzada|Gran Cruzada]]: unos dos siglos para reunir los mundos humanos, por las buenas o a la fuerza. Llevaba un mensaje, la [[verdad-imperial|Verdad Imperial]]: no hay dioses, solo razón y ciencia. El Emperador ocultó lo que sabía: que en la disformidad acechaban seres muy parecidos a dioses. Aquel secreto le saldría caro.',
        fuentes: ['wk-hh', 'wc-hh', 'pcg', 'wg-emp'],
      },
      {
        titulo: 'Los hijos encontrados', plano: [0.1, 0.73, 2.3],
        texto: 'Mundo a mundo, el Emperador fue encontrando a sus hijos y dio a cada uno el mando de su Legión. El primero fue [[horus|Horus]], criado entre las bandas de Cthonia. Durante décadas fue el único, y se hizo inseparable de su padre. De otros dos no queda ni el nombre: el Imperium borró todo lo que había sobre el segundo y el undécimo, y nadie ha explicado nunca por qué.',
        canon: 'Es un misterio a propósito. Rick Priestley, uno de los creadores del juego, contó que así se ve cómo el Imperium borra lo que le avergüenza.',
        fuentes: ['wc-hijos', 'wg-emp', 'wk-sm', 'wg-lost'],
      },
      {
        titulo: 'El triunfo de Ullanor', plano: [0.56, 0.8, 1.6],
        texto: 'En [[ullanor|Ullanor]], Horus aplastó un enorme imperio orko. Fue la mayor victoria de la Cruzada. El Emperador mandó allanar miles de kilómetros para el desfile: catorce Legiones y millones de soldados pasaron ante él y ante nueve de sus hijos. Al final, todos callaron para escucharlo.',
        adivina: {
          pregunta: '¿Qué crees que hizo entonces?',
          opciones: ['Dejar el mando a Horus y marcharse', 'Proclamarse dios', 'Dar por terminada la Cruzada'],
          cuenta: 'Nombró a Horus Señor de la Guerra, jefe de todos los ejércitos, y anunció que volvía a Terra. Apenas unos pocos supieron para qué: construía una puerta a la [[telarana|Telaraña]], para que la humanidad no dependiera de la disformidad. Muchos se sintieron abandonados. Ahí se encendió la mecha de la [[herejia|Herejía de Horus]].',
        },
        fuentes: ['wc-ull', 'wg-emp', 'wc-hh'],
      },
    ],
    preguntas: [
      { id: 'cruzada-1', escena: 1, pregunta: '¿Con qué soldados conquistó Terra el Emperador?', opciones: ['Con los Guerreros del Trueno', 'Con los Hombres de Hierro', 'Con los necrones', 'Con los primarcas'], porque: 'Eran humanos alterados genéticamente. Más tarde los sustituyeron los Marines Espaciales.' },
      { id: 'cruzada-2', escena: 2, pregunta: '¿De dónde salieron los primarcas?', opciones: ['Los creó el Emperador a partir de sus propios genes', 'Eran señores de la guerra de Terra', 'Los fabricó Marte', 'Eran los mejores soldados de cada Legión'], porque: 'Creó veinte, pero los perdió siendo bebés. Pasó buena parte de la Cruzada recuperándolos.' },
      { id: 'cruzada-3', escena: 3, pregunta: '¿Qué conservó Marte al aliarse con el Emperador?', opciones: ['Sus creencias y su gobierno', 'El mando de las Legiones', 'El Trono Dorado', 'La capital del Imperium'], porque: 'A cambio, el [[mechanicum|Mechanicum]] puso las naves y las armas de la Gran Cruzada.' },
      { id: 'cruzada-4', escena: 4, pregunta: '¿Qué decía la Verdad Imperial?', opciones: ['Que no hay dioses, solo razón y ciencia', 'Que el Emperador es un dios', 'Que las máquinas tienen alma', 'Que los alienígenas son aliados'], porque: 'La ironía es enorme: diez mil años después, el Imperium adora al Emperador como a un dios.' },
      { id: 'cruzada-5', escena: 6, pregunta: '¿Qué cargo recibió Horus en Ullanor?', opciones: ['Señor de la Guerra, al mando de todos los ejércitos', 'Gobernador de Marte', 'Sumo sacerdote de la Verdad Imperial', 'Guardián del Trono Dorado'], porque: 'El Emperador volvió a Terra y lo dejó al frente de la Cruzada. Horus acabaría usando ese poder contra él.' },
    ],
  },
  ...temasImperio,
  ...temasEjercitos,
  ...temasFronteras,
];

export const temas = recorrido.map(t => {
  const arte = portadas[t.id];
  return {
    ...t, portada: arte.portada,
    escenas: t.escenas.map((e, i) => {
      const { titulo, parrafos, fuentes } = ampliaciones[t.id][i];
      return { ...e, ilustracion: arte.escenas[i], mas: [[titulo, ...parrafos]], fuentes: [...new Set([...e.fuentes, ...fuentes])] };
    }),
  };
});
