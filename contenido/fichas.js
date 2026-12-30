import { ramas } from './pueblos.js';
import { fichasImperio } from './imperio.js';
import { fichasEjercitos } from './ejercitos.js';
import { fichasFronteras } from './fronteras.js';
import { conLegiones } from './legiones.js';
import { fichasHistoria } from './historia.js';

// Fichas del archivo. `resumen` es una frase para la lista y el buscador; `ver` enlaza fichas vecinas.
// `tipo`: 'faccion', 'personaje', 'lugar' o 'concepto'. Los sucesos viven en sucesos.js.
import { amplia, guias } from './guias.js';
export const fichas = conLegiones([
  // ── Facciones y razas ──
  {
    id: 'imperium', nombre: 'Imperium de la Humanidad', en: 'Imperium of Man', tipo: 'faccion',
    resumen: 'El dominio humano: cerca de un millón de mundos gobernados desde Terra.',
    texto: 'Lo fundó el [[emperador|Emperador]] durante la [[gran-cruzada|Gran Cruzada]], hace diez mil años, para reunir a toda la humanidad. Hoy es una dictadura inmensa y estancada, donde la tecnología apenas avanza y la fe lo decide casi todo. Persigue a los herejes y aborrece a los alienígenas. Gobierna en nombre del Emperador, al que venera como a un dios.',
    canon: 'Una fuente habla de «millones de mundos» en tiempos de la Cruzada. Para el presente, casi todas dicen un millón.',
    ver: ['emperador', 'terra', 'marines-espaciales', 'mechanicum', 'gran-fisura'], fuentes: ['wc-que', 'wk-en', 'wk-hh'],
  },
  {
    id: 'caos', nombre: 'El Caos', en: 'Chaos', tipo: 'faccion',
    resumen: 'El poder corruptor de la disformidad: sus dioses, sus demonios y los mortales que los siguen.',
    texto: 'Las emociones de los vivos dan forma a la [[disformidad|disformidad]], y las más intensas han creado allí a los Dioses del Caos. Ofrecen poder a quien les sirve, y a cambio lo deforman en cuerpo y mente. Entre sus siervos están los Marines Espaciales que traicionaron al Emperador en la [[herejia|Herejía de Horus]], hace diez mil años, y que todavía luchan.',
    canon: 'Los textos oficiales en español llaman «daemons» a los demonios del Caos.',
    ver: ['disformidad', 'khorne', 'tzeentch', 'nurgle', 'slaanesh', 'horus', 'ojo-del-terror'], fuentes: ['wk-en', 'es-caos', 'wc-que'],
  },
  {
    id: 'aeldari', nombre: 'Aeldari', en: 'Aeldari (Eldar)', tipo: 'faccion',
    resumen: 'Raza antigua, longeva y psíquica que dominó la galaxia y provocó su propia ruina.',
    texto: 'Gobernaron un imperio enorme hasta que sus excesos dieron vida a [[slaanesh|Slaanesh]]. Buena parte de los supervivientes viaja en mundos astronave, unas naves gigantescas, y sigue una disciplina férrea para no repetir el error. Otros, los Drukhari, se esconden en la [[telarana|Telaraña]] y prolongan su vida haciendo sufrir a los demás.',
    ver: ['caida-aeldari', 'mundos-astronave', 'drukhari', 'slaanesh', 'telarana', 'ancestrales'], fuentes: ['es-ael', 'gh-fall', 'wk-en'],
  },
  {
    id: 'necrones', nombre: 'Necrones', en: 'Necrons', tipo: 'faccion',
    resumen: 'Una raza mortal que cambió su carne y su alma por cuerpos de metal viviente.',
    texto: 'Fueron los necrontyr, hasta que un pacto con los [[ctan|C’tan]] los convirtió en máquinas sin alma. Tras ganar la [[guerra-en-el-cielo|Guerra en el Cielo]] durmieron millones de años bajo la superficie de sus mundos necrópolis. Ahora despiertan, dinastía a dinastía, y tratan como intrusos a todos los que viven en su antigua galaxia.',
    ver: ['rey-silente', 'mundos-necropolis', 'imotekh', 'ctan', 'gran-sueno', 'ancestrales'], fuentes: ['es-nec', 'wc-bio', 'gh-nec'],
  },
  {
    id: 'orkos', nombre: 'Orkos', en: 'Orks', tipo: 'faccion',
    resumen: 'Guerreros de piel verde que viven para pelear; son la especie más numerosa.',
    texto: 'No tienen sexos ni crías: son en parte hongos y se reproducen por esporas. Por eso, un planeta donde ha habido orkos casi nunca queda limpio del todo. Cuando un jefe lo bastante bruto reúne a suficientes clanes, estalla un [[waaagh|¡Waaagh!]], una marea de miles de millones que arrasa mundos enteros.',
    ver: ['waaagh', 'ghazghkull', 'ullanor', 'tiranidos', 'ancestrales'], fuentes: ['wk-en', 'es-ork'],
  },
  {
    id: 'tiranidos', nombre: 'Tiránidos', en: 'Tyranids', tipo: 'faccion',
    resumen: 'Enjambres llegados de fuera de la galaxia que devoran toda la vida a su paso.',
    texto: 'No son un ejército, sino un solo organismo repartido en incontables criaturas, dirigidas por la [[mente-colmena|Mente Colmena]]. Sus flotas entran desde el vacío que hay entre las galaxias, y no dejan más que roca allí por donde pasan. Se cree que los atrae la luz del [[astronomicon|Astronomicón]].',
    ver: ['mente-colmena', 'octarius', 'astronomicon', 'orkos'], fuentes: ['es-tir', 'wk-en', 'wg-emp', 'bl-astro'],
  },
  {
    id: 'tau', nombre: 'Imperio T’au', en: 'T’au Empire', tipo: 'faccion',
    resumen: 'Imperio joven y muy avanzado que quiere unir a todos bajo el Bien Supremo.',
    texto: 'Estuvieron a punto de destruirse entre ellos hasta que aparecieron los Etéreos, que impusieron la paz y se convirtieron en sus guías. Desde entonces se dividen en castas y avanzan muy rápido. Ofrecen a otras razas un sitio en su imperio, en el borde oriental de la galaxia. A quien dice que no, lo obligan.',
    ver: ['bien-supremo', 'kroot', 'imperium', 'votann'], fuentes: ['es-tau', 'wk-en'],
  },
  {
    id: 'votann', nombre: 'Ligas de los Votann', en: 'Leagues of Votann', tipo: 'faccion',
    resumen: 'Parientes lejanos de los humanos, clonados y tenaces, que viven cerca del centro galáctico.',
    texto: 'Se llaman a sí mismos la Familia. Descienden de humanos que partieron hacia el núcleo de la galaxia hace muchísimo, y todos nacen por clonación. Los guían los Votann, unos [[nucleos-ancestrales|superordenadores ancestrales]] que guardan su memoria. Usan máquinas que piensan y las tratan como a uno más, algo que el [[imperium|Imperium]] castiga con la muerte.',
    ver: ['nucleos-ancestrales', 'hombres-de-hierro', 'imperium', 'tau'], fuentes: ['es-votann', 'wc-kin', 'fr-familia'],
  },
  {
    id: 'ancestrales', nombre: 'Ancestrales', en: 'Old Ones', tipo: 'faccion',
    resumen: 'La raza casi inmortal que dominaba la galaxia antes que nadie.',
    texto: 'Conocían la [[telarana|Telaraña]] mejor que ninguna otra raza y crearon especies enteras para luchar por ellos, entre ellas los [[aeldari|Aeldari]]. Perdieron la [[guerra-en-el-cielo|Guerra en el Cielo]] contra los necrones y los C’tan, y desaparecieron de la historia.',
    canon: 'Qué razas crearon exactamente cambia según la fuente. Lo de los Aeldari es bastante firme; lo de los orkos se cuenta en menos sitios.',
    ver: ['guerra-en-el-cielo', 'necrones', 'aeldari', 'telarana'], fuentes: ['wc-bio', 'bl-nec', 'wk-es'],
  },
  {
    id: 'ctan', nombre: 'C’tan', en: 'C’tan', tipo: 'faccion',
    resumen: 'Dioses estelares que se alimentaban de estrellas y engañaron a los necrontyr.',
    texto: 'Ofrecieron la inmortalidad a los necrontyr y se comieron sus almas en el proceso. Cuando la guerra terminó, sus esclavos de metal se rebelaron y los rompieron en fragmentos. Los [[necrones|necrones]] tienen algunos encadenados y los usan como armas. Se cree que otro, el Dragón del Vacío, yace en Marte.',
    canon: 'En las primeras ediciones estaban enteros y mandaban sobre los necrones. Los fragmentos llegaron después.',
    ver: ['necrones', 'rey-silente', 'guerra-en-el-cielo'], fuentes: ['es-nec', 'wc-bio', 'gh-nec', 'bl-rey'],
  },
  {
    id: 'marines-espaciales', nombre: 'Marines Espaciales', en: 'Space Marines (Adeptus Astartes)', tipo: 'faccion',
    resumen: 'Soldados sobrehumanos creados con los genes de los primarcas.',
    texto: 'Se crean implantando órganos y semilla genética a un recluta humano. En la [[gran-cruzada|Gran Cruzada]] formaban veinte Legiones enormes. Dos desaparecieron de los registros. De las dieciocho restantes, nueve traicionaron al Emperador. De las leales salieron los capítulos de hoy, hermandades de unos mil guerreros, cada una con su cultura y sus colores. Son muy pocos para una galaxia tan grande.',
    ver: ['primarcas', 'horus', 'guerreros-del-trueno', 'herejia'], fuentes: ['es-mar', 'wk-sm', 'wc-hh'],
  },
  {
    id: 'mechanicum', nombre: 'Mechanicum y Adeptus Mechanicus', en: 'Mechanicum, Adeptus Mechanicus', tipo: 'faccion',
    resumen: 'El culto a la máquina, con sede en Marte, que arma al Imperium.',
    texto: 'Sus tecnosacerdotes adoran al Dios Máquina y creen que todo saber ya existió: solo hay que recuperarlo. Por eso buscan [[plantillas|plantillas de construcción estándar]] por toda la galaxia y casi nunca inventan. Se aliaron con el [[emperador|Emperador]] al empezar la Gran Cruzada, porque muchos vieron en él al Omnissiah.',
    canon: 'El Imperium llama al pacto Tratado de Marte y el Mechanicum, Tratado de Olympus. La fecha cambia según la fuente.',
    ver: ['plantillas', 'emperador', 'hombres-de-hierro', 'ctan'], fuentes: ['es-mec', 'sp-marte', 'gu-unif', 'pcg', 'wc-marte'],
  },
  {
    id: 'guerreros-del-trueno', nombre: 'Guerreros del Trueno', en: 'Thunder Warriors', tipo: 'faccion',
    resumen: 'Los soldados alterados con los que el Emperador conquistó Terra.',
    texto: 'Fueron su primer ejército genéticamente modificado: más fuertes que un Marine Espacial, pero inestables. Ganaron las [[unificacion|Guerras de Unificación]] y, cuando ya no hicieron falta, las Legiones ocuparon su sitio. Los textos oficiales hablan de su «desaparición repentina» sin dar detalles.',
    canon: 'El nombre en español no es oficial. Y alguna fuente los confunde con los primeros Marines Espaciales: son dos cosas distintas.',
    ver: ['unificacion', 'marines-espaciales', 'emperador'], fuentes: ['wc-ao', 'wc-hh', 'wg-emp'],
  },
  // ── Personajes ──
  {
    id: 'emperador', nombre: 'El Emperador', en: 'The Emperor of Mankind', tipo: 'personaje',
    resumen: 'Fundador del Imperium; lleva diez mil años entre la vida y la muerte en el Trono Dorado.',
    texto: 'Es el [[psiquicos|psíquico]] humano más poderoso que ha existido. Vivió oculto durante milenios, unificó [[terra|Terra]], creó a los [[primarcas|primarcas]] y lanzó la [[gran-cruzada|Gran Cruzada]]. Quería una humanidad guiada por la razón, sin dioses. Su hijo [[horus|Horus]] lo hirió de muerte, y desde entonces el Imperium lo adora justo como lo que él negaba ser.',
    canon: 'Su origen es un misterio. En los años 80 se publicó uno, con chamanes de la prehistoria, que hoy se considera desfasado.',
    ver: ['trono-dorado', 'primarcas', 'horus', 'verdad-imperial'], fuentes: ['wc-hh', 'wg-emp', 'wk-hh', 'pcg'],
  },
  {
    id: 'horus', nombre: 'Horus', en: 'Horus', tipo: 'personaje',
    resumen: 'El hijo predilecto del Emperador, que acabó levantando media galaxia contra él.',
    texto: 'Fue el primer [[primarcas|primarca]] encontrado, en el mundo minero de Cthonia. Mandaba la Legión de los Lobos Lunares, que luego llevó su nombre: Hijos de Horus. Tras [[ullanor|Ullanor]], su padre lo hizo Señor de la Guerra. Corrompido por el [[caos|Caos]], encabezó la rebelión de nueve Legiones y murió a manos del Emperador en el asedio de Terra.',
    ver: ['herejia', 'ullanor', 'primarcas', 'emperador', 'abaddon'], fuentes: ['wc-hh', 'wc-hijos', 'wg-emp', 'wk-hh'],
  },
  {
    id: 'guilliman', nombre: 'Roboute Guilliman', en: 'Roboute Guilliman', tipo: 'personaje',
    resumen: 'Primarca de los Ultramarines; volvió tras diez mil años para dirigir el Imperium.',
    texto: 'Pasó diez milenios en estasis y despertó cuando el [[imperium|Imperium]] se partía en dos. Ahora es Lord Comandante y dirige la Cruzada Indomitus para recuperar los mundos perdidos. Se ha encontrado con un Imperium que convirtió en dios a su padre, que enseñaba que no hay dioses.',
    ver: ['primarcas', 'gran-fisura', 'verdad-imperial', 'marines-espaciales'], fuentes: ['pcg', 'wk-en', 'wk-es'],
  },
  {
    id: 'rey-silente', nombre: 'Szarekh, el Rey Silente', en: 'Szarekh, the Silent King', tipo: 'personaje',
    resumen: 'El último soberano de todos los necrontyr, que aceptó el pacto con los C’tan.',
    texto: 'Condenó a su pueblo al aceptar los cuerpos de metal y, al darse cuenta del engaño, encabezó la rebelión que rompió a los [[ctan|C’tan]]. Mandó dormir a los suyos y se marchó solo, fuera de la galaxia. Allí vio venir a los [[tiranidos|tiránidos]]. Ha regresado para reunir a los [[necrones|necrones]] antes de que lleguen.',
    ver: ['necrones', 'ctan', 'gran-sueno', 'tiranidos'], fuentes: ['bl-rey', 'gh-nec', 'es-nec'],
  },
  {
    id: 'primarcas', nombre: 'Primarcas', en: 'Primarchs', tipo: 'personaje',
    resumen: 'Los padres genéticos de los Marines Espaciales y el enigma de las Legiones II y XI.',
    texto: 'El [[emperador|Emperador]] creó a los primarcas en Terra. Cada uno aportó el material genético para fundar un linaje de [[marines-espaciales|Marines Espaciales]]. Los primarcas se dispersaron por la galaxia cuando todavía estaban en sus cápsulas. Sus Legiones ya luchaban en la [[gran-cruzada|Gran Cruzada]] cuando las flotas empezaron a encontrarlos.',
    mas: [
      ['¿Qué cambiaba al encontrar a un primarca?',
        'Los guerreros de Terra recibían a un padre que había crecido entre extraños. Con él llegaban nuevos reclutas, costumbres y a veces otro nombre. Los Perros de Guerra aprendieron de [[angron|Angron]] a llamarse Devoradores de Mundos. [[sanguinius|Sanguinius]] enseñó a sus hijos a cultivar el arte para dominar la violencia que llevaban en la sangre.',
      ],
      ['La II y la XI, dos puertas selladas',
        'Mientras fortificaba el Palacio Imperial, [[dorn|Rogal Dorn]] encontró dos puertas que llevaban los números de las Legiones perdidas. Sabía que había conocido a sus hermanos. Al intentar recordar sus nombres, descubrió que le faltaba una parte de su propia memoria.',
        'En el relato de James Swallow, Malcador le revela que Dorn y [[guilliman|Guilliman]] habían defendido a los legionarios de aquellos dos primarcas. A los supervivientes les alteraron los recuerdos para darles otro destino. Malcador permite a Dorn recordar por un instante. Cuando ese recuerdo se desvanece, Dorn ordena sepultar la torre.',
      ],
      ['Dieciocho estandartes en la Herejía',
        'Nueve Legiones siguieron a [[horus|Horus]] y nueve defendieron al Emperador. Hubo excepciones en ambos bandos. En [[isstvan|Isstvan III]], los rebeldes tuvieron que purgar a miles de leales de sus propias filas. Y bajo el estandarte de la Vigésima se escondía otra singularidad. Dos gemelos, [[alpharius|Alpharius y Omegon]], compartían un solo nombre público.',
        'Tras la guerra, la [[segunda-fundacion|Segunda Fundación]] repartió a la mayoría de los leales entre Capítulos independientes. Por eso dos Marines que llevan armaduras de colores distintos pueden llamar padre al mismo primarca. Los Puños Carmesíes y los Templarios Negros descienden de Dorn.',
      ],
    ],
    canon: 'Siguen sin conocerse los nombres de los dos primarcas perdidos y los motivos exactos de su condena. La incorporación de sus guerreros a los Ultramarines es un rumor que circula entre personajes de las novelas.',
    ver: ['horus', 'guilliman', 'marines-espaciales', 'emperador'], fuentes: ['wc-prim', 'bl-scions', 'lex-perdidas', 'leg-angron', 'leg-alpharius', 'hist-crimson', 'wg-emp', 'wk-sm', 'wg-lost', 'sp-lost'],
  },
  {
    id: 'slaanesh', nombre: 'Slaanesh', en: 'Slaanesh', tipo: 'personaje',
    resumen: 'Dios del Caos del exceso, nacido de la decadencia de los Aeldari.',
    texto: 'Es el más joven de los Dioses del Caos. Fue creciendo en la [[disformidad|disformidad]] con cada exceso de los [[aeldari|Aeldari]] y, al despertar, devoró miles de millones de sus almas de golpe. Todavía tiene hambre de las que quedan, y los Aeldari lo llaman «La Sedienta».',
    ver: ['caida-aeldari', 'aeldari', 'caos', 'ojo-del-terror'], fuentes: ['es-ael', 'gh-fall', 'wg-slaanesh', 'wk-es'],
  },
  // ── Lugares ──
  {
    id: 'terra', nombre: 'Terra', en: 'Terra, Holy Terra', tipo: 'lugar',
    resumen: 'La Tierra: capital del Imperium y hogar del Trono Dorado.',
    texto: 'Es nuestro planeta, irreconocible. Quedó aislado y arrasado en la [[era-conflictos|Era de los Conflictos]], hasta que el [[emperador|Emperador]] lo unificó por la fuerza. Aquí terminó la [[herejia|Herejía de Horus]], con un asedio gigantesco. Hoy es un lugar sagrado: bajo su palacio está el [[trono-dorado|Trono Dorado]].',
    ver: ['trono-dorado', 'unificacion', 'emperador', 'astronomicon'], fuentes: ['wk-hh', 'wc-hh', 'bl-trono'],
  },
  {
    id: 'trono-dorado', nombre: 'Trono Dorado', en: 'Golden Throne', tipo: 'lugar',
    resumen: 'La máquina bajo Terra que mantiene al Emperador entre la vida y la muerte.',
    texto: 'No se construyó para eso: iba a ser una puerta a la [[telarana|Telaraña]] para toda la humanidad. Tras la [[herejia|Herejía de Horus]] se convirtió en el soporte vital del [[emperador|Emperador]], y consume cada día a los [[psiquicos|psíquicos]] que le llevan. Empieza a fallar, y nadie sabe repararlo.',
    canon: 'La cifra diaria cambia: los textos oficiales dicen «miles»; otros, mil; y hay quien cuenta que cada vez hacen falta más.',
    ver: ['emperador', 'psiquicos', 'telarana', 'astronomicon'], fuentes: ['wc-hh', 'bl-trono', 'wg-emp', 'vidaextra'],
  },
  {
    id: 'ojo-del-terror', nombre: 'Ojo del Terror', en: 'Eye of Terror', tipo: 'lugar',
    resumen: 'La herida entre la realidad y la disformidad que abrió el nacimiento de Slaanesh.',
    texto: 'Se tragó los mundos del antiguo imperio [[aeldari|Aeldari]]. Allí dentro, el espacio real y la [[disformidad|disformidad]] se mezclan, y las leyes físicas dejan de valer. Es el refugio de los traidores del [[caos|Caos]], que durante milenios lanzaron desde allí sus ataques contra la Puerta de Cadia.',
    ver: ['slaanesh', 'gran-fisura', 'caos', 'caida-aeldari'], fuentes: ['gh-fall', 'es-ael', 'bl-tormentas'],
  },
  {
    id: 'telarana', nombre: 'Telaraña', en: 'Webway', tipo: 'lugar',
    resumen: 'Red de pasajes para cruzar la galaxia sin entrar directamente en la disformidad.',
    texto: 'La dominaban los [[ancestrales|Ancestrales]], y después la usaron los [[aeldari|Aeldari]], que aún viajan por lo que queda de ella. El [[emperador|Emperador]] trabajó en secreto para abrir una entrada desde [[terra|Terra]] y librar a la humanidad de la [[disformidad|disformidad]]. Su hijo [[magnus|Magnus]] rompió la barrera al intentar avisarle de la traición de Horus, y el plan se hundió.',
    ver: ['trono-dorado', 'aeldari', 'ancestrales', 'emperador'], fuentes: ['wg-emp', 'bl-trono', 'gh-fall', 'wc-ull'],
  },
  // ── Conceptos ──
  {
    id: 'disformidad', nombre: 'Disformidad', en: 'The Warp, Immaterium', tipo: 'concepto',
    resumen: 'Dimensión paralela de energía psíquica que refleja las emociones de los vivos.',
    texto: 'Las naves la cruzan para viajar más rápido que la luz. El problema es quién vive en ella: demonios y dioses nacidos de lo que sienten los mortales. También es la fuente del poder de los [[psiquicos|psíquicos]]. A veces se desborda en tormentas que aíslan mundos enteros.',
    ver: ['caos', 'psiquicos', 'astronomicon', 'gran-fisura'], fuentes: ['wk-en', 'wk-hh', 'bl-astro'],
  },
  {
    id: 'astronomicon', nombre: 'Astronomicón', en: 'Astronomican', tipo: 'concepto',
    resumen: 'El faro psíquico de Terra que orienta a las naves en la disformidad.',
    texto: 'Un coro de [[psiquicos|psíquicos]] alimenta el faro y el [[emperador|Emperador]] dirige su luz. Los navegantes lo ven brillar desde dentro de la [[disformidad|disformidad]] y calculan el rumbo con él. Desde que se abrió la [[gran-fisura|Gran Fisura]], media galaxia ya no lo ve. Se cree que su luz atrae a los [[tiranidos|tiránidos]].',
    canon: 'Suele decirse que alcanza 50.000 años luz, pero esa cifra solo la he visto en un sitio.',
    ver: ['trono-dorado', 'disformidad', 'psiquicos', 'tiranidos'], fuentes: ['bl-astro', 'wk-en', 'wg-emp', 'wk-es'],
  },
  {
    id: 'psiquicos', nombre: 'Psíquicos', en: 'Psykers', tipo: 'concepto',
    resumen: 'Personas capaces de usar la energía de la disformidad, y de abrirle la puerta.',
    texto: 'El [[imperium|Imperium]] los teme y los necesita. Los teme porque las criaturas de la [[disformidad|disformidad]] pueden usarlos como puerta de entrada. Los necesita porque hablan mente a mente de un mundo a otro y frenan mejor que nadie a los demonios. Las Naves Negras los recogen por toda la galaxia: a los fuertes los entrenan y el resto acaba en el [[trono-dorado|Trono Dorado]].',
    ver: ['disformidad', 'trono-dorado', 'era-conflictos', 'astronomicon'], fuentes: ['wk-en', 'vidaextra', 'wc-hh'],
  },
  {
    id: 'plantillas', nombre: 'Plantillas de construcción estándar', en: 'Standard Template Constructs (STC)', tipo: 'concepto',
    resumen: 'Máquinas antiguas con los planos de casi todo lo que una colonia pudiera necesitar.',
    texto: 'Viajaban con los colonos en la [[era-oscura|Era Oscura de la Tecnología]] y guardaban todo el saber técnico humano. Para el [[mechanicum|Mechanicus]] son reliquias de una edad de oro: cree que el único progreso válido es recuperar lo que aquellas máquinas ya sabían.',
    ver: ['era-oscura', 'mechanicum', 'hombres-de-hierro'], fuentes: ['bl-dark', 'es-mec'],
  },
  {
    id: 'hombres-de-hierro', nombre: 'Hombres de Hierro', en: 'Men of Iron', tipo: 'concepto',
    resumen: 'Máquinas inteligentes que sirvieron a la humanidad hasta que se rebelaron.',
    texto: 'Hacían el trabajo y la guerra por sus creadores en la [[era-oscura|Era Oscura de la Tecnología]]. Su rebelión fue tan devastadora que, más de diez mil años después, crear una inteligencia artificial sigue castigándose con la muerte en el [[imperium|Imperium]].',
    canon: 'El nombre en español no es oficial, y tampoco hay acuerdo en la fecha: algunas versiones la sitúan en el milenio 23.',
    ver: ['era-oscura', 'era-conflictos', 'votann', 'plantillas'], fuentes: ['bl-hierro', 'bl-dark', 'wc-hh', 'wk-en'],
  },
  {
    id: 'verdad-imperial', nombre: 'Verdad Imperial', en: 'Imperial Truth', tipo: 'concepto',
    resumen: 'La doctrina de la Gran Cruzada: no hay dioses, solo razón y ciencia.',
    texto: 'Para el [[emperador|Emperador]] era un escudo: una humanidad unida por la razón le daría menos poder al [[caos|Caos]]. Pero ocultó el peligro que conocía. Ya entonces una secta prohibida empezó a rezarle a él. Diez mil años después, esa secta ha ganado: el Imperium lo adora como a un dios.',
    ver: ['emperador', 'gran-cruzada', 'caos', 'guilliman'], fuentes: ['wk-hh', 'pcg', 'wg-emp', 'wc-hh'],
  },
  ...fichasImperio,
  ...fichasEjercitos,
  ...fichasFronteras,
  ...fichasHistoria,
  ...ramas,
  ...guias,
]).map(amplia);
