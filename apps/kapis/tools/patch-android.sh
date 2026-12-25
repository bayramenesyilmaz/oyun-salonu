#!/usr/bin/env bash
# Android projesine telefonla dönen ekran, titreşim izni ve ikonları uygular.
set -e
M=android/app/src/main/AndroidManifest.xml
perl -0pi -e 's/<activity(\s)/<activity android:screenOrientation="fullSensor"$1/' "$M"
grep -c 'screenOrientation="fullSensor"' "$M" || echo "uyarı: ekran dönüşü eklenemedi"
grep -q permission.VIBRATE "$M" || perl -0pi -e 's/<\/manifest>/    <uses-permission android:name="android.permission.VIBRATE" \/>\n<\/manifest>/' "$M"
# AdMob uygulama kimliği (şimdilik Google'ın deneme kimliği)
grep -q 'gms.ads.APPLICATION_ID' "$M" || perl -0pi -e 's/<\/application>/    <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="ca-app-pub-3940256099942544~3347511713" \/>\n    <\/application>/' "$M"
grep -c 'gms.ads.APPLICATION_ID' "$M"
RES=android/app/src/main/res
rm -rf "$RES"/mipmap-anydpi-v26
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do
  mkdir -p "$RES/mipmap-$d"
  cp icons/$d.png "$RES/mipmap-$d/ic_launcher.png"
  cp icons/$d.png "$RES/mipmap-$d/ic_launcher_round.png"
  cp icons/$d.png "$RES/mipmap-$d/ic_launcher_foreground.png"
done
echo "android yamaları tamam"
