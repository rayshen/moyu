#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
OUT=${OUT:-../build}
SDK=${SDK:-$OUT/android-35/android.jar}
BT=${BT:-$OUT/android-15}
KEY=${KEY:-$OUT/local.p12}
mkdir -p "$OUT/classes" "$OUT/dex"
java -jar "$OUT/ecj.jar" -nowarn -8 -proc:none -encoding UTF-8 -classpath "$SDK" -d "$OUT/classes" android/MainActivity.java
"$BT/d8" --lib "$SDK" --min-api 29 --output "$OUT/dex" "$OUT"/classes/cn/moyu/drawboard/*.class
"$BT/aapt" package -f -M android/AndroidManifest.xml -S android/res -A web -I "$SDK" -F "$OUT/unsigned.apk"
zip -q -j "$OUT/unsigned.apk" "$OUT/dex/classes.dex"
"$BT/zipalign" -f -p 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"
"$BT/apksigner" sign --ks "$KEY" --ks-pass file:"$KEY.pass" --out "$OUT/Moyu-forest.apk" "$OUT/aligned.apk"
"$BT/apksigner" verify --verbose "$OUT/Moyu-forest.apk"
"$BT/aapt" dump badging "$OUT/Moyu-forest.apk" | head -n 10
