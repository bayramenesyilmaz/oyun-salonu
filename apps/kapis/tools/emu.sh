#!/usr/bin/env bash
# Emülatörde aç, odayı uygulamadan kur, aynı sürümü çalıştıran tarayıcıdan katıl, birlikte oyna.
adb install -r kapis.apk && adb logcat -c
(npx vite preview --port 4173 --host 127.0.0.1 > /tmp/onizleme.log 2>&1 &)
adb shell am start -n com.bayram.kapisalim/.MainActivity; sleep 25
adb exec-out screencap -p > emu1.png
node tools/emu.mjs || true
adb exec-out screencap -p > emu3.png
adb logcat -d | grep -E "FATAL|AndroidRuntime|Capacitor/Console|chromium|Ads" | tail -120 > emu.log || true
