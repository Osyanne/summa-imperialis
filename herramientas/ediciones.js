// El APK solo admite contenido web firmado con la clave local del proyecto.
import { createHash, createPublicKey, generateKeyPairSync, sign, verify } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { existsSync } from 'node:fs';

export const privadas = join(homedir(), '.android', 'umbral');
const privada = join(privadas, 'ediciones.pem');
const archivo = new URL('../sites/umbral/dist/edicion.json', import.meta.url);

export async function preparaClave() {
  await mkdir(privadas, { recursive: true, mode: 0o700 });
  if (!existsSync(privada)) {
    if (existsSync(archivo)) throw Error('Recupera la clave de ediciones antes de reconstruir el APK.');
    const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
    await writeFile(privada, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600, flag: 'wx' });
  }
  return createPublicKey(await readFile(privada)).export({ type: 'spki', format: 'der' });
}

export async function inventario(raiz, rutas) {
  const archivos = {};
  for (const ruta of rutas) {
    const datos = await readFile(new URL(ruta, raiz));
    archivos[ruta] = createHash('sha256').update(datos).digest('hex');
  }
  return archivos;
}

export function firmaEdicion(archivos, edicion, clave, portada) {
  // Sites añade su interfaz al servir HTML. Firmamos aquí la portada original.
  const contenido = JSON.stringify({ formato: 1, edicion, archivos, portada });
  return { contenido, firma: sign('sha256', Buffer.from(contenido), clave).toString('base64') };
}

export async function ultimaEdicion() {
  if (!existsSync(archivo)) return { edicion: 0 };
  const { contenido, firma } = JSON.parse(await readFile(archivo, 'utf8'));
  const publica = createPublicKey(await readFile(privada));
  if (!verify('sha256', Buffer.from(contenido), publica, Buffer.from(firma, 'base64'))) {
    throw Error('La edición publicada no corresponde a la clave de este equipo.');
  }
  return JSON.parse(contenido);
}

export async function publicaEdicion(carpeta, rutas) {
  if (!existsSync(privada)) throw Error('Falta la clave de ediciones de Summa Imperialis en ~/.android/umbral.');
  const previa = await ultimaEdicion();
  const archivos = await inventario(carpeta, rutas);
  const cambio = JSON.stringify(previa.archivos) !== JSON.stringify(archivos);
  if (cambio) {
    const portada = await readFile(new URL('index.html', carpeta), 'utf8');
    const edicion = firmaEdicion(archivos, previa.edicion + 1, await readFile(privada), portada);
    await writeFile(new URL('edicion.json', carpeta), JSON.stringify(edicion));
  }
  console.log('Edición de Android', previa.edicion + Number(cambio), cambio ? 'firmada' : 'sin cambios');
}
