#!/bin/sh
# Rebuild "He said. Here are the facts." Needs src/ (the three WhatsApp clips, not in git) and the tinubu-reforms venv.
set -e; cd "$(dirname "$0")"
../tinubu-reforms/.venv/bin/python split_voice.py   # narration: Omotonsore voice (Suno take), audio/omotonsore1.mp3
python3 timeline.py
node video.cjs --fps 30 --workers 6
python3 compose.py
