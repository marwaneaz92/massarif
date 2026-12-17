# Budget - Android APK
1. Create a GitHub repository and upload everything inside this ZIP (unzipped) to branch `main`.
2. Check that `.github/workflows/build-apk.yml` exists. If the hidden folder was skipped, use Add file > Create new file, type that path and paste the file's content.
3. Open the Actions tab > Build APK (it starts on push, or press Run workflow).
4. When it is green, open the run and download `budget-apk` under Artifacts. Unzip it and install `app-debug.apk` (allow installs from unknown sources).

This is a debug APK for testing, not for the Play Store. Each build is signed with a new key: before installing a newer one, save a JSON backup in Settings, uninstall the old app, install, then restore.
