#!/usr/bin/env bash
# Android projesine telefonla dönen ekran, titreşim izni ve ikonları uygular.
set -e
M=android/app/src/main/AndroidManifest.xml
perl -0pi -e 's/<activity(\s)/<activity android:screenOrientation="fullSensor"$1/' "$M"
grep -c 'screenOrientation="fullSensor"' "$M" || echo "uyarı: ekran dönüşü eklenemedi"
grep -q permission.VIBRATE "$M" || perl -0pi -e 's/<\/manifest>/    <uses-permission android:name="android.permission.VIBRATE" \/>\n<\/manifest>/' "$M"
grep -q TTS_SERVICE "$M" || perl -0pi -e 's/<\/manifest>/    <queries><intent><action android:name="android.intent.action.TTS_SERVICE" \/><\/intent><\/queries>\n<\/manifest>/' "$M"
RES=android/app/src/main/res
rm -rf "$RES"/mipmap-anydpi-v26
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do
  mkdir -p "$RES/mipmap-$d"
  cp icons/$d.png "$RES/mipmap-$d/ic_launcher.png"
  cp icons/$d.png "$RES/mipmap-$d/ic_launcher_round.png"
  cp icons/$d.png "$RES/mipmap-$d/ic_launcher_foreground.png"
done
echo "android yamaları tamam"
