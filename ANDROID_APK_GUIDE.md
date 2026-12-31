# Guía: Compilar y modificar el APK de Mega Glass Launcher

Este repositorio ya está listo para **instalarlo hoy como app web (PWA)** y para **compilar un APK editable de Android automáticamente** cada vez que hagas cambios.

## Opción 1: Instalarlo rápido hoy mismo en Android
1. Abre la app en Chrome en tu teléfono.
2. Pulsa **Instalar app** en la barra superior (o en el menú `⋮` → **Instalar aplicación**).
3. Quedará en tu pantalla de inicio a pantalla completa y con caché sin conexión.

## Opción 2: Generar tu APK editable en la nube (sin PC potente)
1. Pulsa el botón de **GitHub** en AI Studio para sincronizar todo este código a tu propio repositorio.
2. Cada vez que subas un cambio a `main` (o pulses **Run workflow** en la pestaña **Actions**), GitHub ejecuta `.github/workflows/build-apk.yml`.
3. Al terminar (~3 minutos), descarga el artefacto **`mega-glass-launcher-debug-apk`** y tendrás tu archivo `app-debug.apk` listo para instalar en Android.

## Opción 3: Compilar y editar en Android Studio (en tu PC)
```bash
npm install
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
npx cap open android
```
Después de cada mejora en `src/`:
```bash
npm run build && npx cap sync android
```

## Conectar Shizuku real dentro del APK (nativo Android)
La interfaz web ya tiene preparados todos los botones y estados de Shizuku (`src/components/ControlCenter.tsx` y `src/variants/control-center-anterior/ControlCenterWide.tsx`).
Para que encienda/apague **datos móviles, Wi-Fi y Bluetooth reales** sin abrir Ajustes dentro del APK:
1. En `android/app/build.gradle`, añade la librería oficial:
   ```gradle
   implementation "dev.rikka.shizuku:api:13.1.5"
   implementation "dev.rikka.shizuku:provider:13.1.5"
   ```
2. Crea un plugin de Capacitor en Kotlin (`ShizukuBridgePlugin.kt`) que exponga `toggleMobileData`, `toggleWifi`, `toggleBluetooth` usando `Shizuku.newProcess(...)` o el servicio Binder de Shizuku tras conceder `Shizuku.requestPermission(...)`.
3. Llama ese puente desde `applyControlToggle` en `src/lib/launcherLogic.ts` cuando `Capacitor.isNativePlatform()` sea verdadero.

## Estructura para seguir mejorándolo
- `src/components/ControlCenter.tsx` — Centro de control nuevo con carpetas.
- `src/variants/control-center-anterior/` — Variante de ancho anterior guardada por separado.
- `src/components/LockScreen.tsx` — Pantalla de bloqueo 3D y AOD.
- `src/components/AudioSpectrumBars.tsx` y `src/lib/audioEngine.ts` — Ecualizador sincronizado con audio real (FFT).
- `capacitor.config.ts` — Identificador (`com.megaglass.launcher`), nombre y tema Android.
