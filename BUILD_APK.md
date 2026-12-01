# AI Smart Data Meter — Android APK Build Guide

## Project status

- The ZIP contains a native Android application in the `android/` directory.
- Android Gradle Plugin: 8.8.0
- Gradle distribution: 8.10.2
- Kotlin: 2.0.21
- Compile SDK / Target SDK: 35
- Minimum Android version: API 26 (Android 8.0)
- Java/Kotlin bytecode target: 21
- Application ID: `com.aismart.datameter`

## Build on Windows

1. Install Android Studio and install Android SDK Platform 35 plus Android SDK Build-Tools 35.x from SDK Manager.
2. Install a JDK 21 (Android Studio's bundled JBR is suitable if it is JDK 21).
3. Extract this project folder.
4. In Android Studio, choose **Open** and select the `android` folder (not the outer project folder).
5. Allow Gradle Sync to finish. The included `gradlew.bat` bootstrap script downloads Gradle 8.10.2 on first use; internet access is required.
6. Select **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
7. The debug APK should be created at:
   `android/app/build/outputs/apk/debug/app-debug.apk`

Alternatively, open a terminal in the `android` folder and run:

```bat
gradlew.bat assembleDebug
```

## Install on a phone

Copy `app-debug.apk` to the phone, open it, and approve Android's install prompt. If Android blocks the install, allow **Install unknown apps** for the file manager/browser used to open the APK. Only install APKs you built or trust.

## Important limitations found during source review

1. **Per-SIM figures are not genuinely measured.** Android's current implementation reads aggregate mobile-network usage, then the code divides it into an artificial 60% SIM 1 / 40% SIM 2 split in `UsageSyncWorker.kt` and `DataMeterViewModel.kt`. Do not treat SIM 1/SIM 2 totals or their alerts as accurate. The source's own UI note also says standard Android apps receive aggregate cellular data and are restricted from per-SIM hardware subscriber identifiers.
2. `READ_PHONE_STATE` is declared, but this review did not find a runtime permission request flow for it. Carrier-name detection may therefore return empty unless permission is granted by another route.
3. Usage Access must be enabled manually in Android Settings for network/app usage reporting. Notification permission is requested on Android 13+.
4. A successful APK build does not prove that all tracking behavior works on every Vivo/Android version. Test Usage Access, Wi-Fi/mobile totals, background sync, notifications, and export on the actual phone.

## Build verification

This package was source-reviewed and supplied with Gradle bootstrap scripts. It was **not compiled here** because this environment does not have the Android SDK installed and cannot run an Android Gradle build. The first Android Studio build is still required to confirm dependency resolution and compilation.

## Implemented usage-tracking behavior

- The dashboard shows combined mobile usage and Wi-Fi usage for the current day.
- While the app is visible, it requests a refresh approximately every 15 seconds. Android's NetworkStatsManager may expose updated counters later than that interval.
- WorkManager requests a background sync every 15 minutes, but Android can defer background work due to Doze, battery optimization, or vendor-specific restrictions.
- Settings include independent daily MB limits for combined mobile data and Wi-Fi. Notifications are configured for 50%, 80%, and 100% thresholds.
- The app does not disable mobile data or Wi-Fi when a limit is reached.
- Per-SIM byte attribution is not claimed; the app uses aggregate mobile usage because standard Android APIs do not provide reliable per-SIM totals across devices.
