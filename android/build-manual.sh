#!/usr/bin/env bash
# Manual APK/AAB build (Gradle daemon unavailable in sandbox).
# Dev signing only — use a private upload keystore for Play Store.
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION="${VERSION:-1.0.0}"
TOOLS="${ANDROID_TOOLS:-$HOME/workspace/tools/android}"
export JAVA_HOME="${JAVA_HOME:-$(ls -d "$TOOLS"/jdk-*/ | head -1)}"
export PATH="$JAVA_HOME/bin:$PATH"
BT="$(ls -d "$TOOLS"/sdk/build-tools/*/ | head -1)"
AJAR="$TOOLS/sdk/platforms/android-34/android.jar"
KS="${KEYSTORE:-$HOME/workspace/.keys/neon-fists-dev.keystore}"
KSPASS="${KEYSTORE_PASS:-android}"
ALIAS="${KEY_ALIAS:-neonfists}"
WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT
mkdir -p dist "$WORK/classes" "$WORK/dex" "$WORK/proto"
"$JAVA_HOME/bin/javac" -cp "$AJAR" -d "$WORK/classes" \
  android/app/src/main/java/com/xanforge/neonfists/MainActivity.java
"$BT/d8" --lib "$AJAR" --output "$WORK/dex" $(find "$WORK/classes" -name '*.class')
"$BT/aapt2" compile --dir android/app/src/main/res -o "$WORK/res.zip"
"$BT/aapt2" link -o "$WORK/unsigned.apk" -I "$AJAR" \
  --manifest android/app/src/main/AndroidManifest.xml \
  -A android/app/src/main/assets "$WORK/res.zip"
(cd "$WORK/dex" && zip -q "$WORK/unsigned.apk" classes.dex)
"$BT/zipalign" -f 4 "$WORK/unsigned.apk" "$WORK/aligned.apk"
"$BT/apksigner" sign --ks "$KS" --ks-pass "pass:$KSPASS" --ks-key-alias "$ALIAS" \
  --out "dist/neon-fists-global-$VERSION.apk" "$WORK/aligned.apk"
"$BT/apksigner" verify "dist/neon-fists-global-$VERSION.apk"
# AAB: proto-format link + repack base module (reuses BundleConfig/assets pb
# from previous bundle when present). Sideload/testing grade; Play needs a
# proper bundletool build with a private upload key.
"$BT/aapt2" link --proto-format -o "$WORK/proto.apk" -I "$AJAR" \
  --manifest android/app/src/main/AndroidManifest.xml \
  -A android/app/src/main/assets "$WORK/res.zip"
mkdir -p "$WORK/aab/base/manifest" "$WORK/aab/base/dex" "$WORK/aab/base/assets"
(cd "$WORK/proto" && unzip -qo "$WORK/proto.apk")
cp "$WORK/proto/AndroidManifest.xml" "$WORK/aab/base/manifest/"
cp "$WORK/proto/resources.pb" "$WORK/aab/base/" 2>/dev/null || true
cp -r "$WORK/proto/res" "$WORK/aab/base/" 2>/dev/null || true
cp "$WORK/dex/classes.dex" "$WORK/aab/base/dex/"
cp -r android/app/src/main/assets/www "$WORK/aab/base/assets/"
PREV="$(ls dist/neon-fists-global-*.aab 2>/dev/null | grep -v "$VERSION" | tail -1 || true)"
if [ -n "$PREV" ]; then
  (cd "$WORK/aab" && unzip -qo "$OLDPWD/$PREV" BundleConfig.pb base/assets.pb 2>/dev/null || true)
fi
(cd "$WORK/aab" && zip -qr "$OLDPWD/dist/neon-fists-global-$VERSION.aab" .)
"$JAVA_HOME/bin/jarsigner" -keystore "$KS" -storepass "$KSPASS" \
  "dist/neon-fists-global-$VERSION.aab" "$ALIAS" >/dev/null
"$JAVA_HOME/bin/jarsigner" -verify "dist/neon-fists-global-$VERSION.aab" >/dev/null
ls -lh "dist/neon-fists-global-$VERSION.apk" "dist/neon-fists-global-$VERSION.aab"
