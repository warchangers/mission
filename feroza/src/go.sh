RAYS=${RAYS:-6} timeout 1500 python3 build2.py > b.log 2>&1; grep -E "ПРОКОЛ|Error|разом" b.log; node repack.mjs && python3 patch.py
