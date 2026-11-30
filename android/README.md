# IRONLOG als Android-App

Eine selbst gebaute Android-App mit **WebView** kann von sich aus weder Dateien herunterladen noch das
Teilen-Menü öffnen, und die Kamera bekommt die Seite nur, wenn die App sie ausdrücklich freigibt.
Deshalb funktionieren dort Backup-Export und Barcode-Scanner nicht. Es gibt zwei Wege:

## Weg A (empfohlen): App neu als „Trusted Web Activity“ erzeugen

Statt einer WebView läuft IRONLOG dann im echten Chrome – Downloads, Teilen, Kamera und Updates
funktionieren wie im Browser, ohne eigenen Android-Code.

1. https://www.pwabuilder.com öffnen, `https://ethgg.github.io/IRONLOG2/` eingeben.
2. „Package for stores“ → **Android** → „Generate“ → ZIP herunterladen.
3. Die enthaltene `.apk`/`.aab` installieren (oder das Projekt in Android Studio öffnen und bauen).
4. Damit die Adressleiste verschwindet: die mitgelieferte `assetlinks.json` ins Repo unter
   `.well-known/assetlinks.json` legen (sag Claude Bescheid, dann wird sie eingebaut).

## Weg B: bestehende WebView-App erweitern

1. `IronlogWebView.kt` aus diesem Ordner nach `app/src/main/java/<dein/paket>/` kopieren und die
   `package`-Zeile oben anpassen – oder den Inhalt in deine vorhandene `MainActivity` übernehmen.
2. In `app/src/main/AndroidManifest.xml`:

   ```xml
   <uses-permission android:name="android.permission.INTERNET" />
   <uses-permission android:name="android.permission.CAMERA" />
   <uses-feature android:name="android.hardware.camera" android:required="false" />

   <application …>
       <activity
           android:name=".IronlogWebView"
           android:exported="true"
           android:configChanges="orientation|screenSize|keyboardHidden">
           <intent-filter>
               <action android:name="android.intent.action.MAIN" />
               <category android:name="android.intent.category.LAUNCHER" />
           </intent-filter>
       </activity>
   </application>
   ```

3. In `app/build.gradle(.kts)` unter `dependencies` (falls noch nicht vorhanden):

   ```kotlin
   implementation("androidx.appcompat:appcompat:1.7.0")
   implementation("androidx.activity:activity-ktx:1.9.3")
   ```

4. Neu bauen und installieren.

Was dann geht:

| Funktion | Wie |
|---|---|
| Backup speichern | IRONLOG zeigt „Als Datei speichern“ → Android-Dialog „Speichern unter“ (Downloads, Google Drive …). Erfolg wird erst nach dem Schreiben gemeldet. |
| Barcode-Scanner | Beim ersten Scan fragt Android nach der Kamera-Berechtigung. |
| Backup laden / Samsung-Health-Import | Dateiauswahl des Systems, mehrere Dateien möglich. |

Die Brücke heißt `window.IronlogNative` mit `saveFile(dateiname, mime, inhalt)`; die App meldet über
`window.__ironlogNativeSaved(ok, info)` zurück. Ohne Brücke zeigt IRONLOG in der App einen Hinweis und
bietet „Als Text kopieren“ an.
