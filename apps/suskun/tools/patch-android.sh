#!/usr/bin/env bash
# Android projesine dikey ekran kilidi, titreşim izni ve ikonları uygular.
set -e
M=android/app/src/main/AndroidManifest.xml
perl -0pi -e 's/<activity(\s)/<activity android:screenOrientation="portrait"$1/' "$M"
grep -c 'screenOrientation="portrait"' "$M" || echo "uyarı: dikey kilit eklenemedi"
grep -q permission.VIBRATE "$M" || perl -0pi -e 's/<\/manifest>/    <uses-permission android:name="android.permission.VIBRATE" \/>\n<\/manifest>/' "$M"
# Gerçek sessizlik modu: mikrofon yalnızca oyuncu açarsa sorulur
for P in RECORD_AUDIO MODIFY_AUDIO_SETTINGS; do grep -q "permission.$P" "$M" || perl -0pi -e "s/<\/manifest>/    <uses-permission android:name=\"android.permission.$P\" \/>\n<\/manifest>/" "$M"; done
grep -q 'hardware.microphone' "$M" || perl -0pi -e 's/<\/manifest>/    <uses-feature android:name="android.hardware.microphone" android:required="false" \/>\n<\/manifest>/' "$M"
RES=android/app/src/main/res
rm -rf "$RES"/mipmap-anydpi-v26
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do
  mkdir -p "$RES/mipmap-$d"
  cp icons/$d.png "$RES/mipmap-$d/ic_launcher.png"
  cp icons/$d.png "$RES/mipmap-$d/ic_launcher_round.png"
  cp icons/$d.png "$RES/mipmap-$d/ic_launcher_foreground.png"
done
echo "android yamaları tamam"
