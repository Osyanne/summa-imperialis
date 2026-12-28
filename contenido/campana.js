import { legiones } from './legiones.js';
import { TERRA, destinos } from './atlas.js';

// El orden guía la lectura entre frentes que a menudo se solapan. Una escala
// representa una intervención documentada, no una posición simultánea de toda
// la Legión. Los puntos repiten las convenciones ilustrativas del atlas.
const isstvan = destinos.find(d => d.id === 'isstvan').punto;
const macragge = [5, 5.3], davin = [1.7, 3.9], ullanor = [-.8,-4.6];
const porId = new Map(legiones.map(l => [l.id, l]));
export const fuentesCampana = {};
function frente(id, nombre, lugar, punto, fuente, contexto, partes) {
  const fuentes = Array.isArray(fuente) ? fuente : ['hh-' + id];
  if (!Array.isArray(fuente)) {
    fuentesCampana[fuentes[0]] = { tipo: 'enciclopedia', nombre: 'Lexicanum · ' + nombre,
      url: 'https://wh40k.lexicanum.com/wiki/' + fuente };
  }
  const fuerzas = Object.entries(partes).map(([clave, [accion, mando, estado]]) => ({
    legion: porId.get(clave), accion, mando, estado,
  }));
  return { id, nombre, lugar, punto, contexto, fuerzas,
    fuentes: [...new Set([...fuentes, ...fuerzas.map(f => 'lex-' + f.legion.id)])] };
}

export const batallas = [
  frente('davin', 'La herida de Horus', 'Luna de Davin', davin, ['imp-davin', 'wc-hh'],
    'Eugen Temba, antiguo gobernador al servicio de Horus, se ha rebelado. El Señor de la Guerra se toma la traición como un asunto personal. Esa reacción le da a Erebus la oportunidad que buscaba.', {
      horus: ['Los Hijos de Horus combaten entre las ruinas y consiguen evacuar a su comandante. Cuando los apotecarios se declaran incapaces de curarlo, los oficiales aceptan una solución que vulnera las enseñanzas del Imperium.',
        'Horus se enfrenta a Temba y recibe una herida de la hoja llamada anathame. Durante su agonía en la Logia de la Serpiente ve un futuro que interpreta como la prueba de que su padre piensa abandonarlo.'],
      lorgar: ['Erebus dirige a los compañeros de Horus hacia los sacerdotes de Davin. Durante el ritual se presenta ante el herido con el rostro de un viejo amigo para ganarse su confianza.',
        'Lorgar ya ha abrazado a los dioses de la disformidad. El artífice de la trampa en Davin es su primer capellán, Erebus.', 'Por medio de Erebus'],
      magnus: ['La XV no despliega una fuerza contra Temba. Su intervención en este episodio transcurre en la disformidad, mientras el Señor de la Guerra yace herido.',
        'Magnus penetra en la visión y desenmascara a Erebus. Horus reconoce el engaño, pero rechaza la advertencia de su hermano. Magnus buscará entonces la manera de llegar al Emperador.', 'Intervención psíquica'],
    }),
  frente('prospero', 'La quema de Prospero', 'Tizca · Prospero', [-.65,2.9], 'Battle_of_Prospero',
    'Al intentar advertir a Terra, Magnus rompe las defensas del proyecto imperial de la Telaraña. Una flota parte a buscarlo. Horus interviene en las comunicaciones con Russ y convierte una misión de arresto en una oportunidad para eliminar a dos rivales.', {
      russ: ['Los Lobos Espaciales desembarcan en Tizca. Los Custodes y las Hermanas del Silencio se suman a la lucha cuando los poderes de los Mil Hijos amenazan con sobrepasar a los atacantes.',
        'Russ intenta obtener una respuesta de Magnus y acaba ordenando el asalto. En el duelo final rompe la espalda de su hermano. La victoria deja a la VI exhausta justo cuando Horus necesita mantenerla lejos de Terra.'],
      magnus: ['Sin aviso suficiente, Ahriman y los defensores de Tizca improvisan la resistencia. La mutación vuelve a aflorar entre guerreros que desatan sus poderes para defender su hogar.',
        'Magnus oculta la llegada de la expedición, dispuesto al principio a aceptar el castigo. Sale a combatir cuando ve la destrucción de su pueblo. Derrotado, acepta el poder que permite trasladar a los supervivientes al Planeta de los Hechiceros.'],
    }),
  frente('isstvan-iii', 'La purga de Isstvan III', 'Ciudad Coral · Isstvan III', isstvan, 'Battle_of_Isstvan_III',
    'Horus reúne a los guerreros de cuatro Legiones cuya lealtad al Emperador considera peligrosa. Los envía a sofocar una rebelión y ordena bombardearlos desde la órbita. El aviso de Saul Tarvitz deja con vida a suficientes defensores para prolongar la batalla.', {
      horus: ['El ataque divide a los Hijos de Horus. Garviel Loken y Tarik Torgaddon resisten en la superficie mientras antiguos compañeros bajan a acabar con ellos.',
        'Horus ordena lanzar las bombas víricas. Al descubrir que parte de los leales ha sobrevivido y que Angron ya está en tierra, compromete más fuerzas en una lucha que esperaba resolver desde el puente de su nave.'],
      fulgrim: ['Saul Tarvitz consigue avisar a los condenados. Lucius acaba entregando posiciones a Eidolon para volver con los vencedores. En una misma ciudad, la III combate a ambos lados de las barricadas.',
        'Fulgrim se ocupa de convencer a Ferrus Manus para que se una a Horus. El mando rebelde de la III en Isstvan III recae en Eidolon.', 'En otro frente'],
      angron: ['Los Devoradores de Mundos leales sobreviven en los refugios. Cuando ven aterrizar a su primarca salen de las posiciones defensivas para hacerle frente en campo abierto.',
        'Angron baja con sus guerreros sin esperar a que Horus termine la purga desde la órbita. Con sus propios hombres mezclados con los defensores, el Señor de la Guerra pierde la opción de destruirlos a todos de inmediato.'],
      mortarion: ['La Guardia de la Muerte despliega a sus leales en la primera oleada. En órbita, Nathaniel Garro consigue sacar a la Eisenstein del sistema con testigos de la traición.',
        'Mortarion coopera en la selección y el exterminio de los leales de su Legión. La fuga de Garro lleva hasta Rogal Dorn una advertencia que la purga buscaba impedir.'],
    }),
  frente('signus', 'La trampa de Signus', 'Signus Prime', [7.15,1.22], 'Battle_of_Signus_Prime',
    'Horus ha enviado a los Ángeles Sangrientos a un cúmulo incomunicado. Los enemigos que allí esperan conocen la sed que los hijos de Sanguinius se esfuerzan por ocultar.', {
      sanguinius: ['Al caer su padre, los Ángeles Sangrientos se entregan a una furia que pone en peligro incluso a sus aliados. La intervención de Meros, uno de sus apotecarios, impide que el sacrificio exigido recaiga sobre el primarca.',
        'Ka’Bandha hiere a Sanguinius y lo obliga a sentir la muerte de sus hijos. El Ángel llega a ofrecerse a cambio de librarlos de su maldición. Tras el sacrificio de Meros vuelve al combate y derrota al demonio.'],
      horus: ['La orden de campaña desvía a la IX lejos de las concentraciones de tropas que podrían descubrir la rebelión. Los enviados del Caos se encargan de preparar la emboscada.',
        'Horus conoce el peligro que supone la popularidad de Sanguinius. Organiza su aislamiento a distancia. Los intentos de convertir al Ángel en servidor de los dioses complican el plan de eliminarlo.', 'Orden a distancia'],
    }),
  frente('isstvan-v', 'La masacre del desembarco', 'Depresión de Urgall · Isstvan V', isstvan, 'Drop_Site_Massacre',
    'Siete Legiones reciben la misión de castigar a cuatro rebeldes. Las tres primeras desembarcan y avanzan. Cuando retroceden para rearmarse, las cuatro de la segunda oleada abren fuego contra ellas. En cuestión de horas cambia el equilibrio de fuerzas de toda la guerra.', {
      ferrus: ['Las unidades más rápidas de los Manos de Hierro llegan con su primarca. Los veteranos de la Guardia Morlock avanzan hacia el centro de la posición traidora y quedan aislados de las fuerzas que se retiran.',
        'Ferrus Manus persigue a Fulgrim y se niega a interrumpir el duelo para reagruparse. Muere decapitado por su hermano. A partir de aquí, los distintos clanes de la X tomarán decisiones por separado.', 'Muere en combate'],
      corax: ['La Guardia del Cuervo pierde a buena parte de sus efectivos entre dos líneas de fuego. Los supervivientes se dispersan y aprovechan el terreno para evitar que los traidores completen el exterminio.',
        'Corax hiere a Lorgar y está a punto de matarlo cuando interviene Curze. Consigue escapar y organiza una resistencia móvil hasta que pueden evacuarlo junto a los restos de su Legión.'],
      vulkan: ['Los Salamandras tratan de sostener la línea mientras la segunda oleada ataca su retaguardia. Las armas de los Guerreros de Hierro devastan sus posiciones y separan a los supervivientes de su comandante.',
        'Vulkan desaparece entre las explosiones. Sus hijos lo creen muerto, pero Curze se ha apoderado de él. Su cautiverio explica por qué los destacamentos de la XVIII siguen luchando sin recibir órdenes suyas.', 'Capturado'],
      fulgrim: ['Los Hijos del Emperador ocupan las defensas y traban a los Manos de Hierro en combate a corta distancia. Los dos primarcas acaban frente a frente entre sus respectivas guardias.',
        'Fulgrim mata a Ferrus con la espada de Laer. La desesperación que sigue a su victoria permite al demonio del arma hacerse con el control de su cuerpo.'],
      horus: ['La XVI ocupa el frente visible de la rebelión junto con la III, la XII y la XIV. Su resistencia mantiene al enemigo en el terreno elegido hasta la llegada de la segunda oleada.',
        'Horus oculta la adhesión de otras cuatro Legiones y permite que el mando imperial las envíe como refuerzos. Convierte así una expedición de castigo en una emboscada a sus perseguidores.'],
      angron: ['Los Devoradores de Mundos arremeten contra los atacantes. Sus asaltos frontales mantienen a los leales bajo presión mientras comienzan a cerrarse las rutas de retirada.',
        'Angron se lanza al combate en primera línea. La proximidad de su avance es una de las razones por las que Corax debe abandonar su enfrentamiento con Curze.'],
      mortarion: ['Los batallones de la Guardia de la Muerte absorben parte del asalto inicial. La capacidad de la XIV para resistir bajo fuego ayuda a fijar a las tres Legiones leales.',
        'Mortarion se presenta abiertamente como aliado de Horus. Su cometido en la primera línea exige que las fuerzas de castigo sigan mirando al frente cuando lleguen los falsos refuerzos.'],
      perturabo: ['La IV ocupa las posiciones desde las que debía cubrir el relevo de la primera oleada. Su artillería encuentra delante concentraciones de tropas que aún creen estar entre aliados.',
        'Perturabo dirige el fuego de sus baterías contra los leales. El bombardeo que golpea a los Salamandras contribuye a la desaparición de Vulkan.'],
      curze: ['Los Amos de la Noche se vuelven contra los supervivientes del primer desembarco y convierten la retirada por terreno abierto en una cacería.',
        'Curze impide que Corax mate a Lorgar. Después captura a Vulkan y se lo lleva. Los encuentros con ambos hermanos tendrán consecuencias mucho después de que termine la masacre.'],
      lorgar: ['Los Portadores de la Palabra están entre los falsos refuerzos. Una vez revelada la traición, sus filas reciben la acometida de un Corax dispuesto a abrirse paso hasta los responsables.',
        'Lorgar abandona la seguridad de su posición para enfrentarse a Corax. Resulta gravemente herido y solo la llegada de Curze le permite sobrevivir.'],
      alpharius: ['La Legión Alfa cierra la trampa desde la segunda oleada. Entre los supervivientes de la Guardia del Cuervo se ocultarán agentes de la XX que llevarán la guerra hasta el hogar de Corax.',
        'Los mandos de la XX participan en el engaño de la segunda oleada. Las identidades intercambiables de sus oficiales impiden atribuir con seguridad cada orden a uno de los gemelos.', 'Identidad incierta'],
    }),
  frente('phall', 'La batalla de Phall', 'Sistema Phall', [-4.9,-1.95], 'Battle_of_Phall',
    'Las tormentas han dejado aislada a la flota de castigo de los Puños Imperiales. Perturabo espera que los supervivientes respondan como lo haría Sigismund, el oficial al que cree al mando.', {
      dorn: ['Alexis Polux reorganiza la flota y prepara una defensa en profundidad. Cuando se abre una oportunidad de contraataque llega la orden de regresar a Terra. Polux obedece a costa de abandonar la iniciativa.',
        'Dorn permanece en el sistema Solar. La llamada que envía a su flota tarda en atravesar las tormentas y llega en el peor momento posible para Polux.', 'Desde Terra'],
      perturabo: ['Los Guerreros de Hierro irrumpen en el sistema esperando sorprender a una flota inmovilizada. Los abordajes imperiales alcanzan incluso la nave insignia de la IV.',
        'Perturabo descubre que ha calculado mal la respuesta de Polux. La retirada de los Puños le deja el campo de batalla, pero también la certeza de que estuvo a punto de perder su flota.'],
    }),
  frente('chondax', 'El cerco de Chondax', 'Chondax', [2.7,-3.8], 'Chondax_Campaign',
    'Tras una larga campaña contra los orkos, las Cicatrices Blancas reciben relatos incompatibles sobre Prospero y la rebelión. Entre ellas y los acontecimientos del resto de la galaxia se interpone una flota de la Legión Alfa.', {
      khan: ['Las hermandades de la V actúan como si sus naves estuvieran dispersas. Una maniobra coordinada reúne la velocidad y la potencia de fuego suficientes para romper el bloqueo.',
        'El Khan se niega a escoger bando basándose en mensajes contradictorios. Pone rumbo a las ruinas de Prospero para averiguar qué les ha sucedido a sus hermanos.'],
      alpharius: ['Los elementos de la XX interfieren las comunicaciones y despliegan sus naves para encerrar a la V. Su formación pierde la iniciativa cuando las Cicatrices concentran sus fuerzas.',
        'Distintos agentes de la Legión Alfa parecen trabajar con fines incompatibles. El bloqueo y el sabotaje que permite recuperar las comunicaciones hacen difícil reconstruir una única intención de los gemelos.', 'Órdenes contradictorias'],
    }),
  frente('alaxxes', 'La nebulosa de Alaxxes', 'Alaxxes', [-4.1,-5.25], 'Battle_of_the_Alaxxes_Nebula',
    'Los Lobos regresan de Prospero con una flota castigada. La Legión Alfa aprovecha su debilidad para encerrarlos en una nebulosa. La ayuda que Russ esperaba de otros hermanos tarda en materializarse.', {
      russ: ['La VI se ve obligada a sostener una batalla naval en inferioridad. La entrada en combate de una fortaleza estelar de los Ángeles Oscuros altera el equilibrio y permite salir a los supervivientes.',
        'Russ lucha para evitar que sus naves sean destruidas por separado. El rescate le permite regresar hacia Terra y cuestionar el papel que Horus le hizo desempeñar en Prospero.'],
      alpharius: ['La XX combina el hostigamiento con un bloqueo de las vías de salida. Su ventaja se reduce al intervenir una fuerza que no había previsto en el campo de batalla.',
        'Las crónicas atribuyen el mando atacante a Alpharius. La práctica de asumir el nombre del primarca impide dar por segura la identidad de cada interlocutor de Russ.', 'Identidad incierta'],
      lion: ['Una fuerza de los Ángeles Oscuros interviene desde la fortaleza estelar Chimaera y ayuda a romper el cerco que amenazaba con aniquilar a la VI.',
        'El León se encuentra en otra campaña. Son los mandos locales de la Primera quienes intervienen al lado de Russ.', 'Destacamento'],
    }),
  frente('calth', 'La traición de Calth', 'Calth · Ultramar', [6.72,4.8], 'Battle_of_Calth',
    'Dos Legiones se concentran para una supuesta expedición conjunta. La disposición de las naves y depósitos de la XIII ofrece blancos perfectos a quienes todavía tienen autorización para acercarse.', {
      guilliman: ['La XIII pierde transportes y tropas antes de recibir una orden de combate. Remus Ventanus reúne a los supervivientes en la superficie y lucha por recuperar la red de defensa orbital.',
        'Guilliman sobrevive a la destrucción del puente de su nave y combate en el vacío. Al recuperar el mando contraataca, se enfrenta a Kor Phaeron y evita la destrucción de su Legión. La población de Calth deberá vivir bajo tierra.'],
      lorgar: ['Kor Phaeron y Erebus coordinan el ataque a las naves, los sistemas de defensa y la estrella de Calth. Los guerreros que quedan atrapados en el planeta continúan una guerra subterránea durante años.',
        'Lorgar entrega esta misión a sus subordinados y conduce otra fuerza junto a Angron. Calth es una parte de su plan para aislar a los leales de Ultramar.', 'Mando delegado'],
    }),
  frente('armatura', 'La caída de Armatura', 'Armatura · Ultramar', [3.34,5.6], 'Battle_of_Armatura',
    'La Cruzada de la Sombra alcanza uno de los centros de instrucción militar de Ultramar. Cada escuela y plaza fortificada prolonga la resistencia y aumenta el número de muertos que necesita el ritual de Lorgar.', {
      angron: ['Los Devoradores de Mundos llevan la lucha a las calles. El capitán Khârn se enfrenta a Orfeo, uno de los defensores de la XIII, en medio de la batalla por la ciudad.',
        'Angron queda sepultado bajo los escombros. Al salir encuentra a Lorgar indefenso ante un titán de clase Warhound y detiene el descenso de su pie el tiempo suficiente para salvarlo.'],
      lorgar: ['La XVII sostiene la ofensiva y convierte las matanzas de la campaña en parte de un ritual mucho mayor. La destrucción de Armatura contribuye a levantar la Tormenta de la Ruina.',
        'Lorgar se expone al fuego de un titán mientras intenta rescatar a Angron. Sus defensas psíquicas casi se agotan. El hermano al que ha ido a buscar termina salvándole la vida.'],
      guilliman: ['Los Ultramarines de la guarnición y las fuerzas de instrucción defienden su mundo hasta que la ofensiva combinada desborda sus posiciones.',
        'Guilliman aún se enfrenta a las consecuencias del ataque a Calth. La defensa inmediata de Armatura depende de los oficiales que ya estaban en el planeta.', 'En otro frente'],
    }),
  frente('nuceria', 'La ascensión de Angron', 'Nuceria', [2.15,6.84], 'Shadow_Crusade',
    'Angron regresa al mundo donde perdió a sus compañeros de rebelión. Encuentra una historia oficial que lo recuerda como desertor. La llegada de Guilliman convierte su venganza en un choque entre tres primarcas.', {
      guilliman: ['La fuerza de socorro de los Ultramarines alcanza a sus enemigos y disputa el terreno a dos Legiones. Rescatar a su primarca se convierte en una prioridad cuando Angron lo derriba.',
        'Guilliman combate primero contra Lorgar y después contra Angron. Sobrevive por poco a la lucha y presencia la transformación que acaba de dar al Caos una nueva arma.'],
      angron: ['Los Devoradores de Mundos acompañan a su padre en la destrucción de las ciudades de los antiguos amos. Sus enemigos descubren que el combate alimenta el ritual de los Portadores de la Palabra.',
        'Angron se impone a Guilliman en el duelo. Antes de poder rematarlo queda atrapado en el ritual de Lorgar y se transforma en príncipe demonio de Khorne. Su hermano lo ha salvado de morir a manos de los clavos a costa de su libertad.'],
      lorgar: ['La XVII prepara la culminación de la Cruzada de la Sombra. Los sacrificios de numerosos mundos alimentan una barrera de tormentas que aparta a Ultramar de Terra.',
        'Lorgar aprovecha la furia de Angron para ofrecerlo a Khorne. La ascensión detiene la destrucción física que estaban causando los Clavos del Carnicero y ata a Angron a su nuevo amo.'],
    }),
  frente('thramas', 'La persecución de Thramas', 'Sector Thramas', [6.7,-3.28], 'Thramas_Crusade',
    'Una amenaza contra sistemas dispersos obliga a la Primera a elegir continuamente a quién socorrer. La lucha se prolonga durante años, en paralelo con otras campañas de la Herejía.', {
      lion: ['Los Ángeles Oscuros persiguen las incursiones de la VIII hasta que una nueva forma de desplazamiento les permite sorprender y desorganizar a la flota enemiga.',
        'Lion El’Jonson emplea el Tuchulcha para quitar a Curze la iniciativa. Deshace su flota y hiere a su hermano. La victoria tiene una complicación inesperada cuando Curze se oculta a bordo de la nave insignia del León.'],
      curze: ['Los Amos de la Noche atacan objetivos vulnerables y se retiran antes de que la Primera pueda presentar batalla. Tras la derrota de su flota, los mandos supervivientes se dispersan.',
        'Curze mantiene ocupado al León lejos de Terra. Cuando pierde el control de la campaña consigue entrar en la Invencible Razón. La guerra entre los dos hermanos continúa en los corredores del buque.'],
    }),
  frente('ravendelve', 'El sabotaje de Ravendelve', 'Kiavahr · Sistema de Liberación', [-7.35,3.4], 'Battle_of_Ravendelve',
    'La Guardia del Cuervo intenta rehacerse después de Isstvan V. Su esperanza de volver a combatir con rapidez atrae a un enemigo que ya lleva las insignias de la XIX.', {
      corax: ['La XIX protege el proyecto de los Raptores e intenta contener el levantamiento de los gremios de Kiavahr. Los infiltrados aprovechan la confusión para atacar desde dentro.',
        'Corax emplea el legado que el Emperador le confió para reconstruir su Legión. Tras descubrir las consecuencias del sabotaje renuncia a la recuperación rápida de sus efectivos y vuelve a la guerra de incursiones.'],
      alpharius: ['Los impostores que escaparon de Isstvan entre los supervivientes de la XIX entregan a sus mandos los secretos de Ravendelve y vuelven las armas contra quienes confiaban en ellos.',
        'Omegon dirige la operación en Kiavahr. La XX se lleva información del proyecto y deja al enemigo sin una vía fiable para recuperar su fuerza anterior.', 'Omegon'],
    }),
  frente('iydris', 'El Ángel Exterminatus', 'Iydris · Ojo del Terror', [-6,-3.4], 'Battle_of_Iydris',
    'Fulgrim promete a Perturabo un arma capaz de decidir la guerra. La expedición llega a un mundo aeldari devastado donde cada hermano descubre cuánto está dispuesto a sacrificar el otro.', {
      fulgrim: ['La III atraviesa las defensas del mundo y sigue a su primarca hasta el lugar del ritual. La alianza con la IV se rompe en cuanto Fulgrim consigue lo que ha venido a buscar.',
        'Fulgrim pretende convertirse él mismo en el arma que había prometido. Utiliza la fuerza vital de Perturabo para culminar su ascensión como príncipe demonio de Slaanesh.'],
      perturabo: ['Los Guerreros de Hierro abren camino entre los guardianes del mundo. Cuando la III los abandona deben salir del Ojo del Terror por sus propios medios.',
        'Perturabo comprende que su hermano está consumiendo su vida. Se enfrenta a él y sobrevive. El precio de aquella alianza cambia la confianza que está dispuesto a depositar en los demás primarcas.'],
      ferrus: ['Los supervivientes de la X a bordo de la Sisypheum persiguen a los traidores junto a guerreros de otras Legiones Quebradas. Su incursión alcanza el escenario del ritual.',
        'Ferrus Manus murió en Isstvan V. La venganza de esta tripulación nace de su pérdida. La expedición obedece a los mandos supervivientes.', 'Tras la muerte del primarca'],
      vulkan: ['Guerreros de los Salamandras colaboran con los demás supervivientes en la persecución de la III y la IV.',
        'Vulkan ha desaparecido tras Isstvan. Sus hijos embarcados en la Sisypheum combaten con aliados improvisados y sin instrucciones del primarca.', 'Destacamento'],
      corax: ['El tirador Nykona Sharrowkyn participa en la cacería de Fulgrim. Antes de la llegada a Iydris consigue herirlo de un disparo en la cabeza. Fabius Bilis salva al primarca.',
        'Corax no dirige esta incursión. Sharrowkyn viaja con los supervivientes de otras dos Legiones y su itinerario se separa del grueso de la Guardia del Cuervo.', 'Destacamento'],
    }),
  frente('dwell', 'La emboscada de Dwell', 'Dwell', [.76,-1.7], 'Battle_of_Dwell',
    'Shadrak Meduson ha reunido fuerzas leales para hostigar a los Hijos de Horus. El Señor de la Guerra localiza su base y ordena destruirla. Incluso derrotados, los supervivientes de la X encuentran una última oportunidad.', {
      ferrus: ['Meduson envía cañoneras Fire Raptor contra la reunión de los primarcas traidores. Los aparatos se retiran sin haber matado a Horus, pero demuestran hasta dónde llegan las Legiones Quebradas.',
        'Ferrus ha muerto. El plan nace de Meduson, uno de los oficiales que intentan convertir los clanes dispersos en una fuerza capaz de actuar en común.', 'Mando de Meduson'],
      horus: ['La XVI ocupa la base y obliga a dispersarse a sus defensores. Después de la victoria, la aparición de las cañoneras pone en peligro a los mandos reunidos en tierra.',
        'Horus ordena la ofensiva en cuanto identifica el centro de operaciones de Meduson. Sobrevive al ataque aéreo cuando se reúne con Fulgrim y Mortarion.'],
      fulgrim: ['La intervención que recoge esta escala corresponde al encuentro de los mandos después de la batalla. La ocupación de la base ha corrido a cargo de los Hijos de Horus.',
        'Fulgrim se reúne con Horus y Mortarion en Dwell y queda expuesto al ataque de las cañoneras de los Manos de Hierro.', 'Consejo de guerra'],
      mortarion: ['El séquito de la XIV comparte el riesgo de la conferencia celebrada después de la ofensiva de la XVI. El episodio ilustra lo peligroso que sigue siendo un mundo recién ocupado.',
        'Mortarion está junto a sus hermanos cuando Meduson intenta acabar con los tres. Sobrevive a la emboscada y continúa la campaña de Horus.', 'Consejo de guerra'],
    }),
  frente('fortaleza', 'La Fortaleza Perfecta', 'Fuerte de la III Legión', [-6.2,5.15], 'Battle_of_the_Perfect_Fortress',
    'El prestigio de la guarnición depende de la fama de una fortaleza inexpugnable. La Guardia del Cuervo busca una forma de convertir esa seguridad en una debilidad.', {
      corax: ['Los infiltrados de la XIX neutralizan las defensas antiaéreas. Una retirada fingida atrae a los Hijos del Emperador fuera de sus posiciones mientras la Guardia del Cuervo ataca desde el interior.',
        'Corax combina la infiltración con la maniobra de los soldados de la cohorte de Therion. Una fuerza reducida puede destruir una guarnición superior si consigue que abandone sus murallas.'],
      fulgrim: ['El capitán Hasten Luthris Armanitan cree que la retirada de los atacantes anuncia su victoria. Sacar a sus hombres de la fortaleza los expone a la verdadera fuerza de asalto.',
        'Fulgrim está ausente. La decisión que condena a la guarnición corresponde al capitán de la III que defiende la plaza.', 'Mando local'],
    }),
  frente('bodt', 'El fin de Bodt', 'Bodt', [.8,6.35], 'Battle_of_Bodt',
    'Los Manos de Hierro eligen un objetivo que los Devoradores de Mundos difícilmente podrán reemplazar. En Bodt se concentran arsenales, depósitos y generaciones de futuros reclutas de la XII.', {
      ferrus: ['Autek Mor dirige el ataque y desvía la luna de Bodt hacia el planeta. Sus guerreros asaltan instalaciones de la XII antes de evacuar la superficie condenada.',
        'Ferrus murió en Urgall. Mor dirige a su clan por una vía distinta de la que sigue Meduson. Ambos intentan privar al enemigo de recursos con los que llegar a Terra.', 'Mando de Autek Mor'],
      angron: ['La guarnición y los aspirantes de los Devoradores de Mundos defienden los depósitos mientras la destrucción se acerca desde el cielo. El impacto elimina uno de los centros de reclutamiento de la Legión.',
        'Angron no está presente para defender Bodt. La guerra que libra con sus veteranos ha dejado a otros mandos la defensa de la siguiente generación de guerreros.', 'En otro frente'],
    }),
  frente('macragge', 'El enemigo en Macragge', 'Macragge · Ultramar', macragge, ['lex-curze', 'lex-vulkan', 'lex-lion', 'lex-guilliman', 'lex-sanguinius'],
    'Las tormentas han dejado a Ultramar sin noticias fiables de Terra. El encuentro de varios primarcas leales podría darles un nuevo centro de mando. Curze llega oculto entre ellos y convierte la capital en un campo de batalla.', {
      guilliman: ['Los Ultramarines protegen la capital y organizan la llegada de fuerzas leales dispersas. La presencia de un asesino capaz de burlar la seguridad de la ciudad amenaza incluso a la familia de su primarca.',
        'Guilliman sobrevive a la trampa explosiva de Curze junto al León gracias a la intervención de Dantioch y el Pharos. Impulsa el Imperium Secundus para conservar una autoridad legítima si Terra ha caído.'],
      lion: ['La Primera llega a Macragge con Curze oculto en su nave insignia. Sus hombres colaboran en la búsqueda del intruso y después asumen parte de la defensa del nuevo dominio.',
        'El León combate a Curze junto a Guilliman y acepta el mando militar del Imperium Secundus. Su disposición a bombardear objetivos en suelo de Ultramar provocará un conflicto entre los aliados.'],
      curze: ['La VIII está dispersa tras Thramas. La amenaza en la capital procede de su primarca, que actúa en solitario y explota el conocimiento que tiene de sus hermanos.',
        'Curze atrae al León y a Guilliman a una trampa. Después amenaza a Tarasha Euten, la madre adoptiva de Guilliman. Se encuentra con un adversario al que ya ha visto morir una y otra vez.'],
      vulkan: ['Los Salamandras supervivientes siguen caminos distintos. La aparición de su padre en Macragge les dará una misión que los llevará de vuelta hasta Nocturne.',
        'Vulkan ha escapado del cautiverio de Curze. Desorientado por las torturas y sus repetidas muertes, vuelve a enfrentarse a su captor en Macragge.', 'Separado de su Legión'],
      sanguinius: ['Los Ángeles Sangrientos llegan a Ultramar después de sobrevivir a Signus. La presencia de la IX permite reunir una tercera fuerza leal alrededor del nuevo gobierno.',
        'Sanguinius acepta el trono del Imperium Secundus. Su autoridad sirve para equilibrar las ambiciones y recelos de sus dos hermanos mientras averiguan si el Emperador vive.', 'Al constituirse el nuevo gobierno'],
    }),

frente('molech', 'El secreto de Molech', 'Molech', [1,.85], 'Battle_of_Molech',
    'El Emperador dejó en Molech una guarnición desproporcionada para el valor aparente del planeta. Horus quiere descubrir qué protegía su padre. La clave se encuentra bajo la superficie.', {
      horus: ['Los Hijos de Horus encabezan los desembarcos y fuerzan el avance hacia Lupercalia. La traición de la Casa Devine priva a los defensores de parte de su fuerza de caballeros.',
        'Horus atraviesa un portal que conduce a los dominios del Caos. Para quienes lo esperan transcurre poco tiempo. Regresa envejecido y con un poder que considera suficiente para desafiar al Emperador.'],
      mortarion: ['La Guardia de la Muerte abre un segundo eje de avance desde Ophir. La reunión con los Hijos de Horus obliga a los defensores a enfrentarse a ambas Legiones.',
        'Mortarion desembarca en persona y dirige la marcha de su fuerza hasta reunirse con Horus. Su ofensiva proporciona a su hermano el acceso que necesita para buscar el portal.'],
    }),
  frente('nocturne', 'El retorno a Nocturne', 'Monte de la Muerte · Nocturne', [-4.6,4.63], 'Battle_of_Nocturne',
    'Artellus Numeon ha traído el cuerpo de Vulkan desde Macragge. Cree que el fuego de su mundo natal puede devolverle la vida. Los perseguidores quieren que esta muerte sea definitiva.', {
      vulkan: ['Los Salamandras defienden Nocturne mientras Numeon intenta cumplir su promesa. El sacrificio de su capitán hace posible que la Legión vuelva a reunirse con su padre.',
        'Vulkan permanece sin vida durante la lucha por su regreso. Cuando renace en el volcán recupera el juicio y emprende un camino hacia Terra que lo llevará por la Telaraña.', 'Regresa tras el sacrificio'],
      mortarion: ['El Reaper’s Shroud, el crucero de Malig Laestygon, sigue a los Salamandras. Quienes los persiguen ven en el fracaso de Numeon una ocasión para recuperar el favor de su señor.',
        'Mortarion ha apartado a estos guerreros de su lado tras Isstvan. Actúan por iniciativa propia para demostrar que aún pueden servir a la XIV.', 'Fuerza separada'],
      lorgar: ['El apóstol oscuro Quor Gallek ayuda a las fuerzas de Laestygon en la persecución. El regreso de los Salamandras a su mundo se convierte también en una lucha contra la influencia de la disformidad.',
        'En este frente se documenta la intervención de uno de los apóstoles de la XVII. No hay constancia de que Lorgar acompañara a la expedición.', 'Destacamento'],
    }),
  frente('tallarn', 'La guerra blindada de Tallarn', 'Tallarn', [-4.93,2.64], 'Battle_of_Tallarn',
    'Un bombardeo vírico destruye la superficie del planeta. Los combatientes que permanecían bajo tierra salen en vehículos sellados. Las ruinas se convierten en el escenario de una guerra de carros de dimensiones extraordinarias.', {
      perturabo: ['Los Guerreros de Hierro controlan el espacio orbital y descubren que los refugios han conservado fuerzas blindadas suficientes para negarles la superficie. Cada refuerzo imperial prolonga la campaña.',
        'Perturabo persigue un objetivo oculto bajo el planeta relacionado con el Lucero Negro. La búsqueda consume tantos recursos que Horus envía a un representante para exigir que abandone el empeño.'],
    }),
  frente('pluton', 'El ataque a Plutón', 'Hidra · Sistema Solar', [-3.85,.38], 'Battle_of_Pluto',
    'La Legión Alfa ha descubierto puntos débiles en las defensas exteriores del sistema Solar. Su ataque obliga a Dorn a decidir si abandona la dirección general de la defensa para combatir en persona.', {
      dorn: ['Los Puños Imperiales y sus aliados combaten a los infiltrados de la XX entre instalaciones y naves comprometidas. Archamus, el veterano jefe de los Huscarles, paga con su vida la persecución.',
        'Dorn anticipa el objetivo de su hermano y lo alcanza en Hidra. Rechaza su propuesta y mata al primarca que se presenta como Alpharius. El resultado queda fuera del conocimiento de casi todo el Imperium.'],
      alpharius: ['La XX introduce agentes en las defensas del sistema y encadena ataques para desorganizar la respuesta. Muchos combatientes usan la misma identidad que su primarca.',
        'El relato de la batalla identifica al gemelo muerto por Dorn como Alpharius. Omegon siente la pérdida de su hermano y asume su nombre. Las apariciones posteriores de «Alpharius» requieren cautela.', 'Un gemelo cae'],
    }),
  frente('catallus', 'La salida de Catallus', 'Catallus · Cristal Oscuro', [-1.56,-.68], 'Battle_of_Catallus',
    'Las Cicatrices Blancas encuentran un dispositivo capaz de abrir una entrada a la Telaraña. Antes de que puedan usarlo, dos Legiones traidoras las alcanzan sobre Catallus. El precio del paso será la vida de un viejo amigo.', {
      khan: ['Los guerreros de Torghun permanecen en la nave insignia y tienden una trampa a los perseguidores. El vidente Yesugei se conecta al Cristal Oscuro y consume su vida para abrir una salida a la flota.',
        'El Khan había decidido embestir la nave de Mortarion. Al comprender lo que ha hecho Yesugei, abandona el duelo que deseaba y lleva a sus hijos a través del portal hacia Terra.'],
      mortarion: ['Los guerreros de la XIV abordan la nave insignia de las Cicatrices. En lugar de capturar al Khan descubren a la retaguardia que ha decidido morir haciendo estallar el buque.',
        'Mortarion entra en la trampa al abordar la nave de su hermano. Sobrevive a la destrucción, pero ha perdido la oportunidad de impedir que la V refuerce las defensas de Terra.'],
      fulgrim: ['Las naves de la III combaten junto a la Guardia de la Muerte. Sus hechicerías y la irrupción de demonios amenazan incluso a los guerreros que preparan la evacuación.',
        'Eidolon conduce el contingente de los Hijos del Emperador en esta persecución. Fulgrim ya ha ascendido y su Legión actúa cada vez más bajo mandos independientes.', 'Mando de Eidolon'],
    }),
  frente('davin-regreso', 'La segunda batalla de Davin', 'Davin', davin, 'Second_Battle_of_Davin',
    'El Imperium Secundus se ha disuelto. Las tres flotas leales buscan una vía a través de la Tormenta de la Ruina. Una visión conduce a Sanguinius hasta el mundo donde su hermano inició el camino hacia la rebelión.', {
      sanguinius: ['Los Ángeles Sangrientos se adentran en la tormenta junto a la Primera y la XIII. El esfuerzo común abre una oportunidad de llevar a la IX hasta la defensa del Palacio Imperial.',
        'Sanguinius insiste en descender antes de destruir el planeta. Se enfrenta a la tentación de cambiar su destino y vuelve dispuesto a seguir hacia Terra aun sabiendo lo que puede costarle.'],
      guilliman: ['Los Ultramarines aportan el peso de su flota para abrir una vía a los Ángeles Sangrientos. Su propio regreso se convierte en una campaña para romper los sucesivos obstáculos del camino.',
        'Guilliman acepta la decisión de Sanguinius de explorar el planeta. Una vez recuperado su hermano, colabora en la destrucción de Davin y asume el esfuerzo de reunir refuerzos para Terra.'],
      lion: ['La Primera combate junto a la IX y la XIII durante la ruptura del cerco. Después se separa para atacar las bases de los traidores y privarlos de suministros y refugios.',
        'El León quería destruir Davin desde el espacio. Acepta esperar a Sanguinius y después toma parte en la maniobra que permite al Ángel adelantarse a sus hermanos.'],
    }),
  frente('trisolian', 'La lanza de Russ', 'Sistema Trisolian', [-1.18,-3.57], 'Battle_of_Trisolian',
    'Russ sale de Terra para intentar terminar la guerra con un solo golpe. Los Lobos deben atravesar la escolta de Horus y abrir un camino hasta el corazón de la nave insignia de los traidores.', {
      russ: ['Los Lobos Espaciales abordan la nave insignia enemiga y mantienen abierta la ruta hasta Horus. Tras el duelo, la prioridad pasa a ser sacar de la nave a su padre gravemente herido.',
        'Russ atraviesa a Horus con la lanza del Emperador. Al vislumbrar por un momento al hermano que conocía, vacila en darle el golpe final. Horus aprovecha la pausa y lo deja al borde de la muerte.'],
      horus: ['La XVI contiene a los grupos de abordaje y recupera el control de su nave. Los leales se retiran convencidos de que han pagado un precio terrible por una victoria incompleta.',
        'Horus rechaza la posibilidad de rendirse. Vence a Russ en el duelo, pero la herida que ha recibido seguirá debilitándolo durante la ofensiva hacia Terra.'],
    }),
  frente('yarant', 'La retirada de Yarant', 'Yarant III', [-3.8,-3.5], 'Battle_of_Yarant',
    'Los restos de la fuerza de Russ se preparan para morir defendiendo a su primarca. La llegada de los supervivientes de otra Legión diezmada les da una opción que no esperaban.', {
      corax: ['La Guardia del Cuervo golpea los mandos enemigos y enlaza con los Lobos. La contraofensiva de los Raptores y los veteranos de la XIX obliga a los atacantes a comprometer sus reservas.',
        'Corax considera quedarse a morir junto a los Lobos. En el último momento elige salvar a los supervivientes de ambas Legiones y organiza la retirada.'],
      russ: ['Bjorn y los oficiales que quedan conservan el mando de la VI. El deseo de caer junto a su padre choca con la necesidad de preservar una Legión capaz de volver a luchar.',
        'Russ permanece inconsciente por las heridas de Trisolian. Esta vez su supervivencia depende de las decisiones de Bjorn y de Corax.', 'Fuera de combate'],
      horus: ['Abaddon dirige la persecución y emplea las reservas de los Hijos de Horus contra el contraataque de Corax. La maniobra de los leales permite que la presa principal escape.',
        'Horus ha delegado la caza de la VI en sus subordinados. El duelo anterior continúa afectando a los dos hermanos aunque ninguno pueda decidir la batalla de Yarant en persona.', 'Mando de Abaddon'],
    }),
  frente('beta-garmon', 'La muerte de los titanes', 'Cúmulo Beta-Garmon', [-1.61,1.1], 'Battle_of_Beta-Garmon',
    'En los accesos al sistema Solar se reúnen flotas y ejércitos de titanes. Dorn quiere detener al enemigo tanto tiempo como sea posible y evitar que semejante cantidad de máquinas de guerra llegue intacta a las cercanías de Terra.', {
      sanguinius: ['La IX aporta refuerzos en la fase final de una campaña que ya lleva años consumiendo tropas. Sus guerreros combaten en un frente dominado por máquinas capaces de derribar ciudades.',
        'Sanguinius dirige la resistencia junto al Khan. Cuando Horus consigue superar sus posiciones, los dos hermanos aceptan que deben retirarse para conservar fuerzas con las que defender Terra.'],
      khan: ['La V explota la velocidad de sus naves y unidades de ataque para hostigar los movimientos enemigos a través del cúmulo. La amplitud del frente favorece esa forma de luchar.',
        'El Khan organiza ataques rápidos y reconoce cuándo ha llegado el límite de la estrategia de desgaste. Regresa a Terra con Sanguinius para afrontar el asedio.'],
      horus: ['La XVI reúne a las demás fuerzas de invasión y rompe las líneas que bloquean el avance. El desgaste de sus aliados mecánicos será visible durante el asedio.',
        'Horus consigue imponerse a sus hermanos, pero la herida de Russ vuelve a abrirse y lo incapacita. La victoria deja al descubierto una crisis de mando entre los traidores.'],
      dorn: ['Los defensores movilizados desde Terra han convertido el cúmulo en un campo de desgaste. El tiempo que ganan se traduce en nuevas líneas defensivas en el sistema Solar.',
        'Dorn concibe la operación desde Terra. El mando directo de la última fase en el frente corresponde sobre todo a Sanguinius y al Khan.', 'Desde Terra'],
    }),
  frente('ullanor', 'El desafío de Lorgar', 'Ullanor', ullanor, ['lex-lorgar', 'lex-horus', 'lex-fulgrim', 'wc-ull'],
    'Los traidores se concentran en el mundo que años antes presenció el triunfo del Señor de la Guerra. La debilidad de Horus ha convencido a Lorgar de que alguien debe sustituirlo antes del asalto a Terra.', {
      lorgar: ['La XVII se divide ante el intento de arrebatarle el mando a Horus. Zardu Layak vuelve sus armas contra los planes de su propio padre y seguirá la marcha hacia Terra con sus guerreros.',
        'Lorgar intenta derrocar al Señor de la Guerra. Horus desbarata el golpe y lo expulsa. La presencia de Portadores de la Palabra durante el asedio no implica que su primarca los acompañara.', 'Expulsado'],
      horus: ['Los Hijos de Horus mantienen la autoridad de su Legión sobre una coalición que amenaza con romperse a las puertas del objetivo. Las fuerzas reunidas se preparan para la invasión del sistema Solar.',
        'Horus recupera el mando y humilla públicamente a Lorgar. Su castigo demuestra a los demás primarcas que la marcha final seguirá bajo su autoridad.'],
      fulgrim: ['La participación de Fulgrim es una pieza decisiva del plan de Lorgar. Los Hijos del Emperador volverán a encontrarse con el grueso de la invasión en la campaña por Terra.',
        'Lorgar pretende servirse del nombre verdadero de Fulgrim para controlar al príncipe demonio. La deserción de Zardu Layak priva al conspirador de esa ventaja.'],
    }),

frente('solar', 'La guerra solar', 'Órbitas de Terra', TERRA, 'Solar_War',
    'El ataque llega por las rutas de entrada al sistema Solar. En sus anillos de defensa los imperiales han preparado minas, fortalezas y flotas. Una segunda vía de invasión amenaza con dejar atrás esas barreras.', {
      dorn: ['Los Puños Imperiales combaten desde los accesos exteriores hasta las inmediaciones de Terra. En la Luna, la pérdida de las instalaciones de las Selenar deja el planeta todavía más expuesto.',
        'Dorn coordina las sucesivas líneas defensivas desde la Falange. La irrupción de los traidores en el interior del sistema lo obliga a ceder el espacio y concentrarse en la defensa del Palacio.'],
      horus: ['Abaddon dirige un asalto sobre la Luna mientras otras fuerzas de la XVI presionan las defensas. La combinación de abordajes, flotas y rituales vuelve vulnerables los bastiones interiores.',
        'Horus deja que sus hermanos y capitanes desgasten las defensas exteriores. Aprovecha la abertura creada en la disformidad para llevar su fuerza de asalto hasta las inmediaciones del mundo trono.'],
      perturabo: ['Las flotas de la IV participan en la ruptura de las defensas navales. Cada batería silenciada abre una vía para los transportes y el material pesado del asedio.',
        'Perturabo prepara el traslado de la guerra desde las órbitas hasta las murallas. Tendrá que coordinar fuerzas cuyos comandantes persiguen objetivos cada vez más incompatibles.'],
      magnus: ['Los hechiceros de los Mil Hijos contribuyen al ataque contra las barreras que mantienen separada la disformidad del espacio real. La lucha se extiende al interior de las propias defensas imperiales.',
        'Magnus emplea su poder en el asalto psíquico. Su objetivo personal en Terra es recuperar el fragmento de sí mismo que cree escondido en el Palacio.'],
    }),
  frente('saturnina', 'La trampa de Saturnina', 'Muralla de Saturnina · Terra', TERRA, ['lex-terra', 'lex-dorn', 'lex-fulgrim', 'lex-perturabo'],
    'Una grieta bajo la muralla ofrece acceso al interior del Palacio. Los dos mejores ingenieros de la guerra reparan en el mismo defecto. En la superficie, el estruendo de un asalto masivo oculta la batalla que se libra en los cimientos.', {
      dorn: ['Los defensores llenan los túneles con un material que atrapa las máquinas perforadoras. Grupos de élite esperan a quienes consiguen salir de ellas. El contraataque destruye buena parte de los veteranos enviados bajo tierra.',
        'Dorn prevé el golpe subterráneo y prepara la emboscada. Arriba se enfrenta a Fulgrim y le revela que la maniobra de distracción ha fracasado.'],
      fulgrim: ['Los Hijos del Emperador asaltan la muralla con una concentración de fuerza que podría haber decidido la batalla. Su retirada libera a los defensores para combatir en otros puntos.',
        'Fulgrim se bate con Dorn, revela su naturaleza demoníaca y acaba perdiendo el interés en la lucha. Se marcha con sus hijos y abandona la ofensiva coordinada.'],
      perturabo: ['La IV sostiene la presión sobre varios sectores del Palacio. Los preparativos del ataque subterráneo aprovechan las capacidades de sus ingenieros de asedio.',
        'Perturabo reconoce la posibilidad de infiltración y deja que Abaddon impulse la operación. El fracaso recae sobre los veteranos de la XVI mientras continúa la ofensiva por otros sectores.'],
      horus: ['Abaddon conduce a los Justaerin y a otros veteranos de los Hijos de Horus por debajo de la muralla. Sobrevive por un margen mínimo a una operación que cuesta a la XVI muchos de sus mejores oficiales.',
        'Horus permanece en órbita. La apuesta por entrar en el Palacio mediante las perforadoras es de Abaddon, que busca una victoria decisiva para su Legión.', 'Mando de Abaddon'],
    }),
  frente('espaciopuerto', 'El último viaje del Khan', 'Espaciopuerto de la Puerta del León · Terra', TERRA, ['lex-terra','lex-khan','lex-mortarion'],
    'La Guardia de la Muerte domina una de las instalaciones que permiten bajar refuerzos pesados a la superficie. El Khan propone salir del perímetro defensivo para conquistarla. El riesgo es perder la fuerza móvil que le queda a Dorn.', {
      khan: ['Las Cicatrices Blancas salen de las defensas imperiales y atraviesan las líneas enemigas. La aparente muerte de su padre desencadena una furia que ayuda a expulsar a la Guardia de la Muerte del espaciopuerto.',
        'El Khan provoca a Mortarion para que acepte el duelo. A pesar de sus heridas consigue decapitarlo y desterrarlo a la disformidad. Sus hijos recuperan el cuerpo del Khan y lo llevan a los sanadores.', 'Herido de gravedad'],
      mortarion: ['La XIV convierte la terminal en un bastión de podredumbre. La pérdida de su primarca rompe el dominio que había establecido sobre los defensores y deja a sus guerreros expuestos al contraataque.',
        'Mortarion espera vencer por su capacidad para resistir cualquier herida. La provocación del Khan lo empuja a combatir en los términos de su adversario y acaba desterrado.', 'Desterrado'],
      dorn: ['Los Puños Imperiales mantienen las posiciones del Palacio mientras la V arriesga sus reservas al otro lado del perímetro. La recuperación del puerto dificulta los desembarcos del enemigo.',
        'Dorn acepta el plan de su hermano. Debe sostener las murallas sin contar con la vuelta inmediata de las fuerzas que ha dejado salir.', 'Mando del Palacio'],
    }),
  frente('astronomican', 'La Montaña Hueca', 'Astronomicón · Terra', TERRA, ['lex-terra','lex-oscuros','lex-muerte','bl-astro'],
    'Mientras las murallas del Palacio se derrumban, otra lucha se libra en la montaña que alberga el faro psíquico de Terra. Para las flotas que tratan de llegar, encontrar una luz en la tormenta puede decidir el destino del asedio.', {
      lion: ['Corswain lleva un contingente de la Primera hasta Terra y combate para recuperar el Astronomicón. Sus guerreros tienen que conservar el recinto el tiempo suficiente para que los psíquicos puedan volver a encender el faro.',
        'El León combate lejos de Terra. Los Ángeles Oscuros que intervienen en la montaña siguen a Corswain. Su presencia resuelve una aparente contradicción entre la ausencia del primarca y la de sus hijos.', 'Mando de Corswain'],
      mortarion: ['Typhus dirige a los guerreros de la XIV que intentan impedir la recuperación del faro. La lucha en la montaña continúa aun cuando el desenlace de la batalla por el Palacio parece inminente.',
        'El esfuerzo contra el Astronomicón corresponde a Typhus. Tras su derrota ante el Khan, Mortarion ya no puede dirigir personalmente la fase final del asedio.', 'Mando de Typhus'],
    }),
  frente('telarana', 'La lucha bajo el Palacio', 'Telaraña imperial · Terra', TERRA, ['lex-terra','lex-magnus','lex-vulkan','lex-tela'],
    'Bajo el Trono persiste la brecha que se abrió cuando Magnus intentó advertir al Emperador. El retroceso de las defensas devuelve a dos hermanos al escenario de aquel desastre.', {
      vulkan: ['Los Salamandras permanecen dispersos. En los accesos a la Telaraña la misión de su primarca se desarrolla lejos de los pocos hijos que han llegado hasta el sistema Solar.',
        'Vulkan atraviesa la brecha para detener a Magnus. Muere y vuelve a levantarse durante el combate. Consigue alcanzar a su hermano y desterrarlo, aunque él mismo regresa destrozado.', 'Misión personal'],
      magnus: ['Los hechiceros de la XV han abierto caminos hacia el interior del Palacio. Su padre continúa la lucha en la Telaraña, desde donde amenaza las últimas protecciones del Trono.',
        'Magnus destroza a Vulkan una y otra vez. Cada regreso de su hermano prolonga la lucha hasta que el martillo del Salamandra lo expulsa de la batalla. Los relatos de ambos discrepan sobre lo sucedido antes ante el Emperador.', 'Desterrado'],
    }),
  frente('eternidad', 'La Puerta de la Eternidad', 'Palacio Interior · Terra', TERRA, ['lex-terra','lex-sanguinius','lex-angron','imp-angel'],
    'Detrás de los defensores de la última puerta aún se retiran soldados y civiles. Si las hojas se cierran demasiado pronto quedarán atrapados. Si tardan demasiado, los perseguidores podrán entrar con ellos.', {
      sanguinius: ['Los Ángeles Sangrientos y los demás defensores protegen el repliegue al Palacio Interior. Las bajas se acumulan mientras el enemigo trata de alcanzar la puerta antes de que se cierre.',
        'Sanguinius derrota a Ka’Bandha y después se enfrenta a Angron. Herido y exhausto, consigue arrancar los Clavos del Carnicero de su cráneo y desterrarlo. Aún lo espera Horus.'],
      angron: ['Los Devoradores de Mundos avanzan hacia la última defensa. La caída de su primarca desata una oleada de furia que impide mantener la cohesión del ataque.',
        'Angron ataca a Sanguinius como príncipe demonio. La pérdida de los clavos lo devuelve al dominio de Khorne y elimina del asedio a otra de las grandes armas de Horus.', 'Desterrado'],
    }),
  frente('espiritu', 'El final del Señor de la Guerra', 'Espíritu Vengativo · Órbita de Terra', TERRA, ['lex-terra','lex-horus','lex-sanguinius','lex-dorn','wc-hh'],
    'Los escudos de la nave insignia de Horus se apagan. Malcador ocupa el Trono para que el Emperador pueda partir. Los grupos que se teletransportan a la nave quedan separados en un espacio donde la distancia y el tiempo ya no obedecen a las reglas normales.', {
      sanguinius: ['La IX continúa luchando cuando una conmoción psíquica alcanza a sus guerreros. El recuerdo de los instantes finales de su padre sobrevivirá en sus descendientes como la Rabia Negra.',
        'Sanguinius encuentra a Horus antes que el Emperador. Se niega a unirse a su hermano y muere en el duelo que lleva tanto tiempo temiendo.', 'Muere en combate'],
      horus: ['Al morir su señor, los Hijos de Horus pierden el centro de su identidad y abandonan la batalla. Abaddon se lleva el cuerpo de su padre. Otros veteranos tardarán siglos en aceptar un nuevo juramento.',
        'Horus mata a Sanguinius y se enfrenta al Emperador. En los últimos instantes renuncia al poder que lo sostenía y su padre logra matarlo. La victoria de los leales deja al fundador del Imperium mortalmente herido.', 'Muere en combate'],
      dorn: ['Parte de la VII se embarca en la operación final. En la superficie los defensores siguen combatiendo sin saber si el Emperador o el Señor de la Guerra regresarán.',
        'Dorn queda aislado en una interminable extensión de desierto donde resiste la tentación de Khorne. Cuando logra volver a reunirse con los suyos, el duelo decisivo ya ha terminado.'],
      guilliman: ['La flota de socorro de la XIII trata de alcanzar un sistema sumergido en la disformidad. Su proximidad añade urgencia a las últimas decisiones de ambos bandos.',
        'Guilliman intenta comunicar que los refuerzos están en camino. No llega a tiempo para intervenir en la nave de Horus. Sobre él recaerá buena parte de la reorganización del Imperium.', 'Flota de socorro'],
      vulkan: ['Los restos de la XVIII siguen repartidos por diferentes teatros de la guerra. En Terra, la responsabilidad de su primarca se concentra en la cámara que el Emperador acaba de abandonar.',
        'Vulkan permanece junto al Trono y a Malcador. Custodia el mecanismo de último recurso que destruiría Terra si el enemigo se hiciera con el Trono.', 'En la sala del Trono'],
    }),
];

export function recorridoDe(id) {
  return id ? batallas.filter(b => b.fuerzas.some(f => f.legion.id === id)) : batallas;
}

export function etapa(batalla) {
  const i = batallas.indexOf(batalla);
  if (i < 2) return 'Preludio';
  if (i < 5) return 'La traición';
  if (i < 18) return 'Guerra en varios frentes';
  if (i < 28) return 'El camino a Terra';
  return 'El asedio de Terra';
}
