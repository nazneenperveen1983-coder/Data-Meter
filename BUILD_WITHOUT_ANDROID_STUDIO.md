# Build APK without Android Studio (GitHub Actions)

You can build the APK in GitHub's cloud and then install it on your phone. No Android Studio is needed on your PC or phone.

## Steps

1. Sign in to GitHub and create a **new private repository** (recommended).
2. Extract this ZIP on your computer.
3. Upload the *contents* of the extracted `data-meter-android-build-ready` folder to the repository's main branch. Keep the `.github/workflows/build-apk.yml` file and the `android/` folder in their original locations. GitHub's web upload page may hide dot-folders; if `.github` is not uploaded, the workflow will not appear.
4. Open the repository's **Actions** tab.
5. Select **Build Android APK** on the left, then press **Run workflow**.
6. Wait for the workflow to finish. If it fails, open the failed run and inspect the first red error in the **Build debug APK** step.
7. When successful, open the completed run, scroll to **Artifacts**, and download `data-meter-debug-apk`.
8. Extract the downloaded artifact ZIP. It contains `app-debug.apk`.
9. Send `app-debug.apk` to your Android phone, open it, and approve the install prompt. Android may ask you to allow the browser or file manager to install unknown apps.

## Notes

- This creates a **debug APK**, suitable for personal testing, not a Play Store release.
- The APK has not been compiled or runtime-tested as part of preparing this guide. A successful GitHub Actions run is required before you have an installable APK.
- Keep the repository private if you do not want to publish your source code.
- Only install APKs you built yourself or trust.
