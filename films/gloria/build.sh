#!/bin/sh
# Rebuild the video (~13 min of rendering). Needs Node 20+ with Playwright + Chromium and ffmpeg.
# Put the song at audio/gloria.mp3 first (not in git).
set -e; cd "$(dirname "$0")"
node video.cjs --workers 6
ffmpeg -v error -y -i out/video.mp4 -i audio/gloria.mp3 -map 0:v -map 1:a -c:v libx264 -preset slow -crf 21 -tune animation -pix_fmt yuv420p -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart gloria-remix-metheues.mp4
node stills.cjs . 135 && mv t_135.00.jpg poster.jpg
