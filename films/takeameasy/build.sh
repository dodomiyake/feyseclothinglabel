#!/bin/sh
# Rebuild "Take Am Easy" (Metheues) lo-fi 4:19 AM bedroom music video. Needs audio/takeameasy.mp3 (the artist's song, not in git).
set -e
cd "$(dirname "$0")"
node video.cjs --workers 6
ffmpeg -v error -y -i out/video.mp4 -i audio/takeameasy.mp3 -map 0:v -map 1:a -c:v libx264 -preset slow -crf 21 -tune animation \
  -pix_fmt yuv420p -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart take-am-easy-metheues.mp4
python3 srt.py
