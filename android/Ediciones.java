package com.umbral.archivo;

import android.content.Context;
import android.content.res.AssetManager;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.content.pm.PackageInfo;
import android.util.Base64;
import org.json.JSONObject;

import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.security.*;
import java.security.spec.X509EncodedKeySpec;
import java.util.*;
import java.util.concurrent.atomic.AtomicBoolean;

/** Cada documento permanece en una edición hasta que se vuelve a abrir.
 * Las descargas se validan antes de cambiar el índice en una sola operación. */
final class Ediciones {
    private static final String SITIO = "https://umbral-archivo-40k.trustworthykoala33.chatgpt.site/";
    private static final int MAX_INDICE = 512 * 1024, MAX_RECURSO = 12 * 1024 * 1024;
    private final AssetManager apk;
    private final File carpeta, indice, laminas;
    private final PublicKey publica;
    private final ConnectivityManager redes;
    private final Runnable aviso;
    private final AtomicBoolean ocupada = new AtomicBoolean();
    private final Edicion base;
    private final String aplicacion;
    private volatile Edicion actual, lista;
    private volatile String estado = "inicio";
    private final boolean actualizado;

    private static final class Edicion {
        final int numero;
        final Map<String, String> archivos = new HashMap<>();
        Edicion(JSONObject datos) throws Exception {
            numero = datos.getInt("edicion");
            JSONObject rutas = datos.getJSONObject("archivos");
            if (rutas.length() > 2500 || !rutas.has("index.html") || !rutas.has("app.js")) throw new IOException();
            Iterator<String> claves = rutas.keys();
            while (claves.hasNext()) {
                String ruta = claves.next(), huella = rutas.getString(ruta);
                if (!ruta.matches("[a-z0-9_./-]+") || ruta.contains("..") || ruta.startsWith("/")
                        || !huella.matches("[a-f0-9]{64}")) throw new IOException();
                archivos.put(ruta, huella);
            }
        }
    }

    Ediciones(Context contexto, Runnable notificar) throws Exception {
        aviso = notificar;
        PackageInfo paquete = contexto.getPackageManager().getPackageInfo(contexto.getPackageName(), 0);
        aplicacion = paquete.versionName;
        actualizado = paquete.lastUpdateTime > paquete.firstInstallTime;
        redes = contexto.getSystemService(ConnectivityManager.class);
        apk = contexto.getAssets();
        carpeta = contexto.getDir("ediciones", Context.MODE_PRIVATE);
        laminas = contexto.getDir("laminas", Context.MODE_PRIVATE);
        indice = new File(carpeta, "edicion.json");
        publica = KeyFactory.getInstance("EC").generatePublic(
            new X509EncodedKeySpec(lee(apk.open("publica.der"), 1024)));
        base = new Edicion(json(lee(apk.open("base.json"), MAX_INDICE)));
        actual = base;
        try {
            if (indice.isFile()) {
                Edicion guardada = new Edicion(autentica(lee(new FileInputStream(indice), MAX_INDICE)));
                if (guardada.numero > base.numero && completa(guardada)) actual = guardada;
            }
        } catch (Exception e) {
            estado = "error"; // El contenido de fábrica sigue siendo utilizable.
        }
        lista = actual;
    }

    private static JSONObject json(byte[] datos) throws Exception {
        return new JSONObject(new String(datos, StandardCharsets.UTF_8));
    }

    private JSONObject autentica(byte[] paquete) throws Exception {
        JSONObject sobre = json(paquete);
        String contenido = sobre.getString("contenido");
        Signature verificador = Signature.getInstance("SHA256withECDSA");
        verificador.initVerify(publica);
        verificador.update(contenido.getBytes(StandardCharsets.UTF_8));
        if (!verificador.verify(Base64.decode(sobre.getString("firma"), Base64.DEFAULT))) {
            throw new SignatureException();
        }
        return new JSONObject(contenido);
    }

    private boolean incluida(String ruta, String hash) {
        return hash.equals(base.archivos.get(ruta));
    }

    private boolean completa(Edicion edicion) {
        for (Map.Entry<String, String> e : edicion.archivos.entrySet()) {
            if (!incluida(e.getKey(), e.getValue()) && !new File(carpeta, e.getValue()).isFile()) return false;
        }
        return true;
    }

    InputStream abre(String ruta, boolean principal) throws IOException {
        if (principal && ruta.equals("index.html")) actual = lista;
        String hash = actual.archivos.get(ruta);
        if (hash == null) throw new FileNotFoundException();
        if (incluida(ruta, hash)) return apk.open("sitio/" + ruta);
        return new FileInputStream(new File(carpeta, hash));
    }

    String estado() {
        int enUso = actual.numero;
        org.json.JSONArray locales = new org.json.JSONArray();
        String[] nombres = laminas.list();
        if (nombres != null) for (String n : nombres) {
            if (n.startsWith("!")) locales.put(n.replace('!', '/'));
        }
        return "{\"actual\":" + enUso + ",\"nueva\":" + (lista.numero > enUso)
              + ",\"laminas\":" + locales
              + ",\"base\":" + base.numero + ",\"proxima\":" + lista.numero
              + ",\"aplicacion\":" + JSONObject.quote(aplicacion)
              + ",\"actualizado\":" + actualizado
              + ",\"estado\":" + JSONObject.quote(estado) + "}";
    }

    // Nunca se aceptan hosts, consultas ni rutas de disco desde el documento.
    private File obra(String ruta) throws IOException {
        if (ruta.length() > 220 || !ruta.matches("/(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+[.](jpg|png|webp)"))
            throw new IOException();
        return new File(laminas, ruta.replace('/', '!'));
    }

    InputStream imagen(String ruta) throws IOException {
        return new FileInputStream(obra(ruta));
    }

    String guardarImagen(String ruta) throws IOException {
        File destino = obra(ruta);
        if (destino.isFile()) return "lista";
        Network red = redes.getActiveNetwork();
        NetworkCapabilities caps = red == null ? null : redes.getNetworkCapabilities(red);
        if (caps == null || !caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)
                || !caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)) return "wifi";
        String calidad = ruta.startsWith("/articles/") ? "" : "?width=1600&format=webp";
        URL url = new URL("https://assets.warhammer-community.com" + ruta + calidad);
        HttpURLConnection con = (HttpURLConnection) red.openConnection(url);
        try {
            con.setInstanceFollowRedirects(false);
            con.setConnectTimeout(9000);
            con.setReadTimeout(18000);
            con.setUseCaches(false);
            if (con.getResponseCode() != 200) throw new IOException();
            long tam = con.getContentLengthLong();
            if (tam > MAX_RECURSO || destino.getParentFile().getUsableSpace() < MAX_RECURSO * 2L) throw new IOException();
            byte[] datos = lee(con.getInputStream(), MAX_RECURSO);
            if (tam >= 0 && datos.length != tam) throw new IOException();
            android.graphics.BitmapFactory.Options o = new android.graphics.BitmapFactory.Options();
            o.inJustDecodeBounds = true;
            android.graphics.BitmapFactory.decodeByteArray(datos, 0, datos.length, o);
            if (o.outWidth <= 0 || o.outHeight <= 0 || (long)o.outWidth*o.outHeight > 64000000L
                    || !("image/jpeg".equals(o.outMimeType) || "image/png".equals(o.outMimeType)
                      || "image/webp".equals(o.outMimeType))) throw new IOException();
            guarda(destino, datos);
            return "lista";
        } finally { con.disconnect(); }
    }

    static byte[] lee(InputStream entrada, int maximo) throws IOException {
        try (InputStream in = entrada; ByteArrayOutputStream buffer = new ByteArrayOutputStream()) {
            byte[] bloque = new byte[16384];
            int n;
            while ((n = in.read(bloque)) != -1) {
                if (buffer.size() + n > maximo) throw new IOException();
                buffer.write(bloque, 0, n);
            }
            return buffer.toByteArray();
        }
    }

    private static byte[] descarga(Network red, String ruta, int limite) throws IOException {
        URL url = new URL(SITIO + ruta);
        HttpURLConnection con = (HttpURLConnection) red.openConnection(url);
        try {
            con.setConnectTimeout(9000);
            con.setReadTimeout(18000);
            con.setUseCaches(false);
            con.setInstanceFollowRedirects(false);
            con.setRequestProperty("Cache-Control", "no-cache");
            if (con.getResponseCode() != 200) throw new IOException();
            return lee(con.getInputStream(), limite);
        } finally {
            con.disconnect();
        }
    }

    private void guarda(File destino, byte[] datos) throws IOException {
        File temporal = File.createTempFile("tmp", null, destino.getParentFile());
        try {
            try (FileOutputStream out = new FileOutputStream(temporal)) {
                out.write(datos);
                out.getFD().sync();
            }
            Files.move(temporal.toPath(), destino.toPath(), StandardCopyOption.ATOMIC_MOVE,
                       StandardCopyOption.REPLACE_EXISTING);
        } finally {
            if (temporal.exists()) temporal.delete();
        }
    }

    private String actualiza(Network red) throws Exception {
        byte[] sobre = descarga(red, "edicion.json", MAX_INDICE);
        JSONObject datos = autentica(sobre);
        if (datos.getInt("formato") != 1) return "incompatible";
        Edicion proxima = new Edicion(datos);
        if (proxima.numero <= lista.numero) return "actual";
        estado = "descargando";
        aviso.run();
        long total = 0;
        for (Map.Entry<String, String> entrada : proxima.archivos.entrySet()) {
            String ruta = entrada.getKey(), hash = entrada.getValue();
            File destino = new File(carpeta, hash);
            if (incluida(ruta, hash) || destino.isFile()) continue;
            byte[] bytes = ruta.equals("index.html")
                ? datos.getString("portada").getBytes(StandardCharsets.UTF_8)
                : descarga(red, ruta, MAX_RECURSO);
            total += bytes.length;
            if (total > 100L * 1024 * 1024) throw new IOException();
            byte[] huella = MessageDigest.getInstance("SHA-256").digest(bytes);
            StringBuilder texto = new StringBuilder();
            for (byte b : huella) texto.append(String.format(Locale.ROOT, "%02x", b & 255));
            if (!hash.equals(texto.toString())) throw new IOException();
            guarda(destino, bytes);
        }
        guarda(indice, sobre);
        lista = proxima;
        return "actual";
    }

    synchronized void busca(boolean manual) {
        if (ocupada.get() || lista.numero > actual.numero) return;
        Network red = redes.getActiveNetwork();
        NetworkCapabilities caps = red == null ? null : redes.getNetworkCapabilities(red);
        if (caps == null || !caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)) {
            if (manual) estado = "error";
            return;
        }
        // Fijar la red impide que una descarga automática salte a datos móviles.
        if (!manual && !caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)) return;
        ocupada.set(true);
        estado = "buscando";
        new Thread(() -> {
            try { estado = actualiza(red); }
            catch (Exception e) { estado = "error"; android.util.Log.w("Umbral", "Edición " + e.getClass().getSimpleName()); }
            finally { ocupada.set(false); aviso.run(); }
        }, "ediciones-umbral").start();
    }
}
