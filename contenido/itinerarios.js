// Orden pedagógico, sin requisitos para consultar una lectura.
const rutas = [
  ['necrones necrontyr ctan ancestrales biotransferencia trazyn rey-silente gran-sueno guerra-en-el-cielo mundos-necropolis', 'necrontyr ctan', 'trazyn necrontyr ctan escena-antes-del-imperio-2 biotransferencia ancestrales guerra-en-el-cielo gran-sueno rey-silente cadia'],
  ['calth monarchia erebus lorgar legion-lorgar', 'monarchia erebus', 'monarchia erebus calth legion-guilliman lorgar herejia guilliman'],
  ['primarcas emperador legiones-astartes codex-astartes guilliman legion-guilliman marines-espaciales segunda-fundacion', 'primarcas', 'legiones-astartes codex-astartes guilliman segunda-fundacion calth legion-guilliman'],
  ['cadia nihilus gran-fisura indomitus astronomicon', 'astronomicon cadia', 'nihilus astronomicon cadia gran-fisura trazyn indomitus'],
  ['ferrus fulgrim isstvan herejia horus', 'horus', 'isstvan ferrus fulgrim horus erebus legiones-quebradas asedio-terra'],
];
export function archivosDeLectura(id) {
  const ruta = rutas.find(([origen]) => origen.split(' ').includes(id));
  if (!ruta) return;
  const ids = ruta[2].split(' ');
  if (id === 'trazyn') ids.unshift('cadia');
  if (['ctan','necrontyr','biotransferencia'].includes(id)) ids.unshift('escena-antes-del-imperio-2','biotransferencia');
  return { inicio:ruta[1].split(' '), ids };
}
