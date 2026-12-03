#!/usr/bin/env bash
# Inajenga APK ya Android. Inaendeshwa ndani ya Docker (Dockerfile.android).
set -euo pipefail
echo "=== Matoleo ==="
if [[ -n "${KEYSTORE_BASE64:-}" ]]; then
  : "${KEY_ALIAS:?KEY_ALIAS haijawekwa}"
  : "${KEYSTORE_PASSWORD:?KEYSTORE_PASSWORD haijawekwa}"
  mkdir -p /tmp/chuini-signing
  printf '%s' "$KEYSTORE_BASE64" | base64 --decode > /tmp/chuini-signing/release.keystore
  export ANDROID_KEYSTORE_PATH=/tmp/chuini-signing/release.keystore
  test -s "$ANDROID_KEYSTORE_PATH"
else
  echo "[Chuini build] KEYSTORE_BASE64 haipo; APK inaweza kutoka bila saini ileile ya toleo la awali."
fi
npm ls expo expo-modules-core expo-modules-autolinking expo-font expo-asset expo-constants expo-file-system expo-keep-awake expo-splash-screen --depth=0 2>&1 || true
npx expo prebuild --platform android --clean --no-install
node fix-publication.js
node configure-signing.js
cd android
./gradlew assembleRelease --no-daemon -PreactNativeArchitectures=arm64-v8a,armeabi-v7a
mkdir -p /out
cp app/build/outputs/apk/release/app-release.apk /out/chuini-sda.apk
echo "APK tayari: /out/chuini-sda.apk"
