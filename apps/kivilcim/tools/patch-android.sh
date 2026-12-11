#!/usr/bin/env bash
# Android projesine dikey ekran, tam ekran ve ikonları uygular.
set -e
M=android/app/src/main/AndroidManifest.xml
sed -i 's/<activity /<activity android:screenOrientation="portrait" /' "$M"
RES=android/app/src/main/res
rm -rf "$RES"/mipmap-anydpi-v26
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do
  cp icons/$d.png "$RES/mipmap-$d/ic_launcher.png"
  cp icons/$d.png "$RES/mipmap-$d/ic_launcher_round.png"
  cp icons/$d.png "$RES/mipmap-$d/ic_launcher_foreground.png" 2>/dev/null || true
done
grep -n screenOrientation "$M"
