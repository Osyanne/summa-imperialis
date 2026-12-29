// Compila la aplicación con JDK 21 y Android SDK 36. No requiere Android Studio.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, writeFile, copyFile, cp, realpath, rm } from 'node:fs/promises';
import { createHash, randomBytes } from 'node:crypto';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { distribucion } from './distribucion.js';
import { preparaClave, privadas, inventario, ultimaEdicion } from './ediciones.js';

const raiz = new URL('../', import.meta.url), proyecto = fileURLToPath(raiz);
const salida = join(proyecto, 'output'), fuente = join(proyecto, 'android');
const sdk = resolve(process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || join(salida, 'android-sdk'));
const tools = join(sdk, 'build-tools', '36.0.0');
const androidJar = join(sdk, 'platforms', 'android-36', 'android.jar');
if (!existsSync(androidJar) || !existsSync(join(tools, 'lib', 'd8.jar'))) {
  throw Error('Indica ANDROID_HOME con platforms;android-36 y build-tools;36.0.0.');
}
await mkdir(salida, { recursive: true });
const tmp = await mkdtemp(join(salida, 'apk-'));
const apk = join(salida, 'Summa-Imperialis.apk');
function ejecuta(programa, args, env = {}) {
  const r = spawnSync(programa, args, { cwd: tmp, windowsHide: true, stdio: 'inherit', env: { ...process.env, ...env } });
  if (r.error) throw r.error;
  if (r.status !== 0) throw Error('Error en ' + basename(programa) + ' (' + r.status + ')');
}
const herramienta = nombre => join(tools, nombre + (process.platform === 'win32' ? '.exe' : ''));
const firmar = (...args) => ['-jar', join(tools, 'lib', 'apksigner.jar'), ...args];
try {
  const publica = await preparaClave();
  const { rutas } = await distribucion();
  const archivos = await inventario(raiz, rutas);
  const previa = await ultimaEdicion();
  const edicion = JSON.stringify(previa.archivos) === JSON.stringify(archivos) ? previa.edicion : 0;
  const assets = join(tmp, 'assets');
  await mkdir(assets);
  await writeFile(join(assets, 'publica.der'), publica);
  await writeFile(join(assets, 'base.json'), JSON.stringify({ edicion, archivos }));
  for (const ruta of [...rutas, 'recursos/three/LICENSE', 'recursos/tipografia/OFL.txt']) {
    const destino = join(assets, 'sitio', ruta);
    await mkdir(dirname(destino), { recursive: true });
    await copyFile(new URL(ruta, raiz), destino);
  }
  await cp(join(fuente, 'res'), join(tmp, 'res'), { recursive: true });
  await mkdir(join(tmp, 'res', 'drawable-nodpi'));
  await copyFile(join(proyecto, 'recursos/iconos/summa-512.png'), join(tmp, 'res/drawable-nodpi/emblema.png'));
  ejecuta(herramienta('aapt2'), ['compile', '--dir', 'res', '-o', 'recursos.zip']);
  ejecuta(herramienta('aapt2'), ['link', '-o', 'app.apk', '-I', androidJar, '--manifest',
    join(fuente, 'AndroidManifest.xml'), 'recursos.zip']);
  ejecuta('javac', ['-encoding', 'UTF-8', '--release', '8', '-classpath', androidJar, '-d', 'clases',
    join(fuente, 'Umbral.java'), join(fuente, 'Ediciones.java')]);
  ejecuta('jar', ['--create', '--file', 'clases.jar', '-C', 'clases', '.']);
  ejecuta('java', ['-classpath', join(tools, 'lib/d8.jar'), 'com.android.tools.r8.D8',
    '--release', '--min-api', '26', '--lib', androidJar, '--output', '.', 'clases.jar']);
  // AAPT2 para Windows puede dejar barras invertidas en subcarpetas de -A.
  // Android abre solo rutas ZIP con barras normales. Comprobar los nombres reales.
  ejecuta('jar', ['--update', '--file', 'app.apk', '--no-manifest', '--no-compress', 'classes.dex', 'assets']);
  const entradas = new Set(execFileSync('jar', ['tf', 'app.apk'], {
    cwd: tmp, encoding: 'utf8', windowsHide: true,
  }).split(/\r?\n/));
  for (const ruta of rutas) {
    if (!entradas.has('assets/sitio/' + ruta)) throw Error('Ruta incorrecta dentro del APK: ' + ruta);
  }
  ejecuta(herramienta('zipalign'), ['4', 'app.apk', 'alineada.apk']);

  const almacen = join(privadas, 'aplicacion.p12'), acceso = join(privadas, 'acceso');
  if (!existsSync(almacen) && !existsSync(acceso)) {
    if (existsSync(apk)) throw Error('Recupera la clave de la primera instalación para actualizarla.');
    const pass = randomBytes(36).toString('base64url');
    ejecuta('keytool', ['-genkeypair', '-alias', 'umbral', '-keyalg', 'RSA', '-keysize', '3072',
      '-validity', '12000', '-storetype', 'PKCS12', '-keystore', almacen, '-storepass:env', 'UMBRAL_CLAVE',
      '-dname', 'CN=Summa Imperialis, OU=Android'], { UMBRAL_CLAVE: pass });
    await writeFile(acceso, pass, { flag: 'wx', mode: 0o600 });
  }
  ejecuta('java', firmar('sign', '--ks', almacen, '--ks-key-alias', 'umbral',
    '--ks-pass', 'env:UMBRAL_CLAVE', '--v4-signing-enabled', 'false', '--out', 'Summa-Imperialis.apk', 'alineada.apk'),
    { UMBRAL_CLAVE: await readFile(acceso, 'utf8') });
  ejecuta('java', firmar('verify', '--verbose', 'Summa-Imperialis.apk'));
  ejecuta(herramienta('zipalign'), ['-c', '4', 'Summa-Imperialis.apk']);
  await copyFile(join(tmp, 'Summa-Imperialis.apk'), apk);
  const huella = createHash('sha256').update(await readFile(apk)).digest('hex');
  await writeFile(apk + '.sha256', huella + '  ' + basename(apk) + '\n');
  console.log(apk, '·', rutas.length, 'recursos sin conexión');
} finally {
  const carpeta = await realpath(tmp);
  if (dirname(carpeta) === await realpath(salida) && /^apk-[a-z0-9]+$/i.test(basename(carpeta))) {
    await rm(carpeta, { recursive: true, force: true });
  }
}
