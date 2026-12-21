#!/usr/bin/env bash
# Android projesine yatay ekran ve ikonları uygular.
set -e
M=android/app/src/main/AndroidManifest.xml
perl -0pi -e 's/<activity(\s)/<activity android:screenOrientation="portrait"$1/' "$M"
perl -0pi -e 's#(<uses-permission android:name="android.permission.INTERNET" />)#$1\n    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />\n    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />#' "$M"
grep -c ACCESS_FINE_LOCATION "$M" || echo "uyarı: konum izni eklenemedi"
grep -c 'screenOrientation="portrait"' "$M" || echo "uyarı: yatay kilit eklenemedi"
RES=android/app/src/main/res
rm -rf "$RES"/mipmap-anydpi-v26
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do
  mkdir -p "$RES/mipmap-$d"
  cp icons/$d.png "$RES/mipmap-$d/ic_launcher.png"
  cp icons/$d.png "$RES/mipmap-$d/ic_launcher_round.png"
  cp icons/$d.png "$RES/mipmap-$d/ic_launcher_foreground.png"
done
echo "android yamaları tamam"
