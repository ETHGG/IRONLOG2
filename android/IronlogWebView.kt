package de.ironlog.app   // ← an den Paketnamen deines Projekts anpassen

import android.Manifest
import android.annotation.SuppressLint
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import org.json.JSONObject

/**
 * IRONLOG in einer Android-WebView – mit allem, was eine WebView von sich aus NICHT kann:
 *
 *  1. Backup als Datei speichern   → Brücke window.IronlogNative.saveFile(...) + System-Dialog „Speichern unter“
 *  2. Kamera für den Barcode-Scanner → Freigabe von getUserMedia (onPermissionRequest) + Laufzeit-Berechtigung
 *  3. Dateien wählen (Backup laden, Samsung-Health-Import) → onShowFileChooser
 *
 * Einbau: Diese Datei ins Projekt kopieren (app/src/main/java/<paket>/), Paketnamen oben anpassen und in
 * AndroidManifest.xml diese Activity als Start-Activity eintragen (oder den Inhalt in deine MainActivity
 * übernehmen). Details: android/README.md
 */
class IronlogWebView : AppCompatActivity() {

    private lateinit var webView: WebView

    // --- 1. Datei speichern ----------------------------------------------------------------------
    private var pendingSave: ByteArray? = null

    private val createDocument = registerForActivityResult(
        ActivityResultContracts.CreateDocument("application/json")
    ) { uri: Uri? ->
        val bytes = pendingSave
        pendingSave = null
        if (uri == null || bytes == null) {
            reportSave(false, "abgebrochen")
            return@registerForActivityResult
        }
        try {
            contentResolver.openOutputStream(uri)?.use { it.write(bytes) }
                ?: throw IllegalStateException("Datei konnte nicht geöffnet werden")
            reportSave(true, uri.lastPathSegment?.substringAfterLast('/') ?: "")
        } catch (e: Exception) {
            reportSave(false, "Speichern fehlgeschlagen: ${e.message}")
        }
    }

    private fun reportSave(ok: Boolean, info: String) {
        val js = "window.__ironlogNativeSaved && window.__ironlogNativeSaved($ok, ${JSONObject.quote(info)});"
        runOnUiThread { webView.evaluateJavascript(js, null) }
    }

    /** Wird von IRONLOG aufgerufen: window.IronlogNative.saveFile(dateiname, mime, inhalt) */
    inner class Bridge {
        @JavascriptInterface
        fun saveFile(filename: String, mime: String, content: String) {
            pendingSave = content.toByteArray(Charsets.UTF_8)
            runOnUiThread { createDocument.launch(filename) }
        }

        /** Für große Inhalte alternativ als Base64 */
        @JavascriptInterface
        fun saveFileBase64(filename: String, mime: String, base64: String) {
            pendingSave = Base64.decode(base64, Base64.DEFAULT)
            runOnUiThread { createDocument.launch(filename) }
        }
    }

    // --- 2. Kamera ---------------------------------------------------------------------------------
    private var pendingPermission: PermissionRequest? = null

    private val cameraPermission = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        val req = pendingPermission ?: return@registerForActivityResult
        pendingPermission = null
        if (granted) req.grant(arrayOf(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) else req.deny()
    }

    // --- 3. Dateiauswahl ---------------------------------------------------------------------------
    private var fileCallback: ValueCallback<Array<Uri>>? = null

    private val pickFiles = registerForActivityResult(
        ActivityResultContracts.OpenMultipleDocuments()
    ) { uris: List<Uri> ->
        fileCallback?.onReceiveValue(uris.toTypedArray())
        fileCallback = null
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        webView = WebView(this)
        setContentView(webView)

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true                 // IndexedDB/localStorage – ohne das gehen Daten verloren
            databaseEnabled = true
            mediaPlaybackRequiresUserGesture = false // Kamerabild im Scanner
            cacheMode = WebSettings.LOAD_DEFAULT
        }
        webView.addJavascriptInterface(Bridge(), "IronlogNative")
        webView.webViewClient = WebViewClient()      // Links in der App öffnen
        webView.webChromeClient = object : WebChromeClient() {

            override fun onPermissionRequest(request: PermissionRequest) {
                runOnUiThread {
                    if (!request.resources.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) {
                        request.deny(); return@runOnUiThread
                    }
                    val has = ContextCompat.checkSelfPermission(this@IronlogWebView, Manifest.permission.CAMERA) ==
                        PackageManager.PERMISSION_GRANTED
                    if (has) request.grant(arrayOf(PermissionRequest.RESOURCE_VIDEO_CAPTURE))
                    else { pendingPermission = request; cameraPermission.launch(Manifest.permission.CAMERA) }
                }
            }

            override fun onShowFileChooser(
                view: WebView,
                callback: ValueCallback<Array<Uri>>,
                params: FileChooserParams
            ): Boolean {
                fileCallback?.onReceiveValue(null)
                fileCallback = callback
                pickFiles.launch(arrayOf("application/json", "text/*", "text/csv", "application/octet-stream"))
                return true
            }
        }

        if (savedInstanceState == null) webView.loadUrl("https://ethgg.github.io/IRONLOG2/")
        else webView.restoreState(savedInstanceState)
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }

    @Deprecated("Zurück-Taste: erst in der App zurück, dann schließen")
    override fun onBackPressed() {
        if (webView.canGoBack()) webView.goBack() else @Suppress("DEPRECATION") super.onBackPressed()
    }
}
