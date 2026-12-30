package com.umbral.archivo;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Aplicación de lectura. El WebView solo ejecuta recursos del origen local. */
public final class Umbral extends Activity {
    private static final String DOMINIO = "appassets.androidplatform.net";
    private static final String INICIO = "https://" + DOMINIO + "/index.html?movil";
    private static final Pattern RANGO = Pattern.compile("bytes=([0-9]*)-([0-9]*)");
    private WebView web;
    private Ediciones ediciones;

    @Override public void onCreate(Bundle estado) {
        super.onCreate(estado);
        try {
            ediciones = new Ediciones(this, () -> runOnUiThread(() -> {
                if (!isDestroyed() && !isFinishing() && web != null) {
                    web.evaluateJavascript("window.dispatchEvent(new Event('umbral-edicion'))", null);
                }
            }));
        } catch (Exception e) {
            Toast.makeText(this, "No se pudo abrir la edición de Summa Imperialis.", Toast.LENGTH_LONG).show();
            finish();
            return;
        }
        FrameLayout marco = new FrameLayout(this);
        marco.setBackgroundColor(0xff0b0908);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            marco.setOnApplyWindowInsetsListener((vista, insets) -> {
                android.graphics.Insets margen = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                vista.setPadding(margen.left, margen.top, margen.right, margen.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        web = new WebView(this);
        web.setBackgroundColor(0xff0b0908);
        marco.addView(web, FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT);
        setContentView(marco);
        WebSettings ajustes = web.getSettings();
        ajustes.setAllowFileAccess(false);
        ajustes.setAllowContentAccess(false);
        ajustes.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        ajustes.setJavaScriptEnabled(true);
        ajustes.setDomStorageEnabled(true);
        ajustes.setMediaPlaybackRequiresUserGesture(false);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);
        web.setWebViewClient(new Cliente());
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::atras);
        }
        String url = estado == null ? null : estado.getString("ultima");
        web.loadUrl(url != null && local(Uri.parse(url)) ? url : INICIO);
    }

    private static boolean local(Uri url) {
        return "https".equals(url.getScheme()) && DOMINIO.equals(url.getAuthority());
    }

    @Override protected void onSaveInstanceState(Bundle salida) {
        super.onSaveInstanceState(salida);
        if (web != null) salida.putString("ultima", web.getUrl());
    }

    @Override protected void onResume() {
        super.onResume();
        if (web == null) return;
        web.onResume();
        ediciones.busca(false);
    }

    @Override protected void onPause() {
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override protected void onDestroy() {
        if (web != null) {
            ((FrameLayout) web.getParent()).removeView(web);
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { atras(); }

    private void atras() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript("(()=>{const d=document.querySelector('.visor[open]')||document.querySelector('dialog[open]');"
            + "if(!d)return false;const a=d.querySelector('.volver-ficha');if(a)a.click();else d.close();return true;})()",
            usado -> {
                if (web == null || "true".equals(usado)) return;
                if (web.canGoBack()) web.goBack();
                else finish();
            });
    }

    private static String tipo(String ruta) {
        switch (ruta.substring(ruta.lastIndexOf('.') + 1)) {
            case "js": return "text/javascript";
            case "html": return "text/html";
            case "css": return "text/css";
            case "png": return "image/png";
            case "jpg": return "image/jpeg";
            case "mp3": return "audio/mpeg";
            case "woff2": return "font/woff2";
            case "webmanifest": return "application/manifest+json";
            default: return "application/octet-stream";
        }
    }

    private static WebResourceResponse responde(String tipo, int codigo, InputStream datos,
                                                Map<String,String> cab) {
        cab.put("Cache-Control", "no-store");
        cab.put("X-Content-Type-Options", "nosniff");
        String razon = codigo == 200 ? "OK" : codigo == 206 ? "Partial Content" :
                       codigo == 416 ? "Range Not Satisfiable" : "Not Found";
        return new WebResourceResponse(tipo, tipo.startsWith("text/") || tipo.endsWith("json") ? "UTF-8" : null,
                                       codigo, razon, cab, datos);
    }

    private static WebResourceResponse error() {
        return responde("text/plain", 404, new ByteArrayInputStream(new byte[0]), new HashMap<>());
    }

    // El control de posición de las grabaciones necesita respuestas parciales.
    private static WebResourceResponse audio(InputStream origen, String rango) throws IOException {
        byte[] bytes = Ediciones.lee(origen, 12 * 1024 * 1024);
        int total = bytes.length, desde = 0, hasta = total - 1;
        Map<String,String> cab = new HashMap<>();
        cab.put("Accept-Ranges", "bytes");
        Matcher m = RANGO.matcher(rango == null ? "" : rango);
        boolean parcial = m.matches() && !(m.group(1).isEmpty() && m.group(2).isEmpty());
        if (parcial) {
            if (m.group(1).isEmpty()) desde = Math.max(0, total - Integer.parseInt(m.group(2)));
            else {
                desde = Integer.parseInt(m.group(1));
                if (!m.group(2).isEmpty()) hasta = Math.min(hasta, Integer.parseInt(m.group(2)));
            }
            if (desde > hasta) {
                cab.put("Content-Range", "bytes */" + total);
                return responde("audio/mpeg", 416, new ByteArrayInputStream(new byte[0]), cab);
            }
            cab.put("Content-Range", "bytes " + desde + "-" + hasta + "/" + total);
        }
        int n = hasta - desde + 1;
        cab.put("Content-Length", String.valueOf(n));
        return responde("audio/mpeg", parcial ? 206 : 200, new ByteArrayInputStream(bytes, desde, n), cab);
    }

    private final class Cliente extends WebViewClient {
        @Override public void onReceivedError(WebView vista, WebResourceRequest p, WebResourceError e) {
            if (local(p.getUrl())) android.util.Log.e("Umbral", "Error " + p.getUrl().getPath() + " " + e.getDescription());
        }

        @Override public void onReceivedHttpError(WebView vista, WebResourceRequest p, WebResourceResponse r) {
            if (local(p.getUrl())) android.util.Log.e("Umbral", "HTTP " + r.getStatusCode() + " " + p.getUrl().getPath());
        }

        @Override public boolean shouldOverrideUrlLoading(WebView vista, WebResourceRequest peticion) {
            Uri uri = peticion.getUrl();
            if (local(uri)) return false;
            if ("https".equals(uri.getScheme()) && peticion.isForMainFrame() && peticion.hasGesture()) {
                try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
                catch (ActivityNotFoundException e) {
                    Toast.makeText(Umbral.this, "No hay navegador para abrir este enlace.", Toast.LENGTH_SHORT).show();
                }
            }
            return true;
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebView vista, WebResourceRequest peticion) {
            Uri uri = peticion.getUrl();
            if (!local(uri)) {
                if (!peticion.isForMainFrame() && "https".equals(uri.getScheme())
                        && "assets.warhammer-community.com".equals(uri.getAuthority())) return null;
                return error();
            }
            // Respuesta táctil del sistema, sujeta a la preferencia del usuario.
            if ("/__pulso".equals(uri.getPath()) && "POST".equals(peticion.getMethod())
                    && !peticion.isForMainFrame()) {
                vista.post(() -> {
                    if (vista.hasWindowFocus()) vista.performHapticFeedback(
                        android.view.HapticFeedbackConstants.VIRTUAL_KEY);
                });
                return responde("text/plain", 200, new ByteArrayInputStream(new byte[0]), new HashMap<>());
            }
            String ruta = uri.getPath();
            if (ruta == null || !ruta.startsWith("/")) return error();
            if (ruta.startsWith("/__galeria/") && !peticion.isForMainFrame()) {
                String lamina = ruta.substring("/__galeria".length());
                try {
                    if ("POST".equals(peticion.getMethod())) {
                        String resultado = ediciones.guardarImagen(lamina);
                        return responde("text/plain", 200, new ByteArrayInputStream(
                            resultado.getBytes(StandardCharsets.UTF_8)), new HashMap<>());
                    }
                    if ("GET".equals(peticion.getMethod())) {
                        String mime = lamina.startsWith("/articles/") ? tipo(lamina) : "image/webp";
                        return responde(mime, 200, ediciones.imagen(lamina), new HashMap<>());
                    }
                } catch (IOException | SecurityException e) { return error(); }
                return error();
            }
            if (!"GET".equals(peticion.getMethod())) return error();
            ruta = ruta.equals("/") ? "index.html" : ruta.substring(1);
            Map<String, String> cab = new HashMap<>();
            if (ruta.equals("__estado") || ruta.equals("__buscar")) {
                if (ruta.equals("__buscar")) ediciones.busca(true);
                byte[] datos = ediciones.estado().getBytes(StandardCharsets.UTF_8);
                return responde("application/json", 200, new ByteArrayInputStream(datos), cab);
            }
            try {
                InputStream datos = ediciones.abre(ruta, peticion.isForMainFrame());
                if (ruta.endsWith(".mp3")) {
                    Map<String,String> headers = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
                    headers.putAll(peticion.getRequestHeaders());
                    return audio(datos, headers.get("Range"));
                }
                if (ruta.equals("index.html")) {
                    cab.put("Content-Security-Policy", "default-src 'self'; img-src 'self' data: blob: https://assets.warhammer-community.com; "
                        + "style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; object-src 'none'; frame-src 'none'; base-uri 'none'");
                }
                return responde(tipo(ruta), 200, datos, cab);
            } catch (IOException | NumberFormatException e) {
                android.util.Log.e("Umbral", "No abre " + ruta, e);
                return error();
            }
        }
    }
}
