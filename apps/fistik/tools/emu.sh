#!/usr/bin/env bash
adb install -r fistik.apk && adb logcat -c
adb shell am start -n com.bayram.fistik/.MainActivity; sleep 25
adb exec-out screencap -p > emu1.png
node tools/emu.mjs || true
adb logcat -d | grep -E "FATAL|AndroidRuntime|Capacitor/Console|chromium|libc  |DEBUG|has died|lowmemorykiller|SIGSEGV|SIGABRT" | tail -80 > emu.log || true
