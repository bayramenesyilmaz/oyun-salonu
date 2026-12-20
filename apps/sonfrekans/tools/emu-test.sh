#!/bin/bash
# Emülatörde uygulamayı açar, menüden oyuna girer, ekran görüntüsü ve kayıt alır
tapt() {
  adb shell uiautomator dump /sdcard/u.xml > /dev/null 2>&1
  local b; b=$(adb shell cat /sdcard/u.xml | tr '>' '\n' | grep -F "text=\"$1\"" | head -1 | grep -o 'bounds="[^"]*"' | grep -o '[0-9]\+' | tr '\n' ' ')
  set -- $b
  if [ -n "$4" ]; then adb shell input tap $(( ($1+$3)/2 )) $(( ($2+$4)/2 )); echo "dokunuldu"; else echo "bulunamadı"; fi
}
adb install -r android/app/build/outputs/apk/release/app-release.apk
adb logcat -c
adb shell am start -n com.bayram.sonfrekans/.MainActivity
sleep 25
adb exec-out screencap -p > shot1.png
tapt "YENİ YOLCULUK"; sleep 4
tapt "İstanbul"; sleep 6
adb exec-out screencap -p > shot2.png
tapt "YOLA ÇIK"; sleep 6
adb exec-out screencap -p > shot3.png
adb logcat -d > logcat.txt
adb logcat -d -b crash > crash.txt || true
