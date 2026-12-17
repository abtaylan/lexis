#!/bin/bash
# build -> autopad -> check_mock_json
k=$1
python3 scripts/live/build_live.py $k 2>&1 | grep -E "Ham soru|^ - |assert|Error|Traceback" | head -8
python3 scripts/live/autopad.py $k | cut -c1-300
python3 scripts/check_mock_json.py app/data/live_exams/$k.json | tail -1
