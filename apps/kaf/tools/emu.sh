#!/usr/bin/env bash
adb install -r kaf.apk && adb logcat -c
adb shell am start -n com.bayram.kaf/.MainActivity; sleep 25
adb exec-out screencap -p > emu1.png
node tools/emu.mjs || true
adb logcat -b crash -d | head -70 > emu-crash.log || true
adb logcat -b events -d | grep -E 'am_(crash|proc_died|kill|low_memory|anr)' | grep -iE 'kaf|webview|low' | tail -20 >> emu-crash.log || true
adb shell dumpsys meminfo | head -40 >> emu-crash.log || true
adb logcat -d | grep -E "FATAL|AndroidRuntime|Capacitor|chromium|F libc|F DEBUG|has died|lowmemorykiller|SIGSEGV|SIGABRT" | tail -80 > emu.log || true
