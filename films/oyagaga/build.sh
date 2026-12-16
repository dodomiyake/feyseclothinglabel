#!/bin/sh
# Rebuild "Oya Gaga" (Metheues) street-graffiti music video. Needs audio/oyagaga.mp3 (the artist's song, not in git).
set -e
cd "$(dirname "$0")"
node video.cjs --workers 6
ffmpeg -v error -y -i out/video.mp4 -i audio/oyagaga.mp3 -map 0:v -map 1:a -c:v libx264 -preset slow -crf 21 -tune animation \
  -pix_fmt yuv420p -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart oya-gaga-metheues.mp4
python3 srt.py
