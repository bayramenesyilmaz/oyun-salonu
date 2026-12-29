#!/bin/bash
# Emülatörde kur, gerçek dokunuşlarla dene
adb shell wm size 720x1560; adb shell wm density 280; sleep 100
adb install -r build/emu.apk; adb logcat -c; adb shell settings put system screen_off_timeout 1800000
adb shell monkey -p com.bayram.sonkiyi -c android.intent.category.LAUNCHER 1; sleep 45
S=$(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1); A=${S%x*}; B=${S#*x}; if [ $A -gt $B ]; then W=$A; H=$B; else W=$B; H=$A; fi
echo "ekran $W x $H" > emu.txt; f(){ adb exec-out screencap -p > emu$1.png; }; t(){ adb shell input tap $(($W*$1/1000)) $(($H*$2/1000)); }
f 1; t 200 610; sleep 16; f 2; for i in 1 2 3 4 5 6; do t 500 850; sleep 2; done; sleep 8; f 3
adb shell input swipe $(($W*10/100)) $(($H*78/100)) $(($W*10/100)) $(($H*60/100)) 5000; f 4; adb shell input swipe $(($W*60/100)) $(($H*40/100)) $(($W*75/100)) $(($H*42/100)) 900; sleep 2; f 5; sleep 40; f 6
adb shell dumpsys window | grep -E 'mCurrentFocus|mRotation='  >> emu.txt; adb shell pidof com.bayram.sonkiyi >> emu.txt || echo KAPANDI >> emu.txt; adb logcat -d > emu.log; adb logcat -b crash -d > emu-crash.log; exit 0
