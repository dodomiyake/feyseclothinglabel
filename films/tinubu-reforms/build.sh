#!/bin/sh
# sh build.sh — rebuild "Reforms & Results 2023–2026" from scratch (needs node + Playwright, ffmpeg, uv)
set -e; cd "$(dirname "$0")"
[ -d .venv ] || { uv venv -q --python 3.12 .venv && uv pip install -q --python .venv/bin/python numpy scipy soundfile edge-tts faster-whisper "av<19"; }
.venv/bin/python voice.py ${VOICE:-en-NG-EzinneNeural} ${RATE:-+12%} || true   # narration + timeline.js + speech check
node video.cjs --workers ${WORKERS:-6}                                          # picture → out/video.mp4
.venv/bin/python mix.py                                                          # score + cues + voice → out/mix.wav
sh mux.sh && python3 srt.py                                                      # → reforms-and-results-2023-2026.mp4 / .srt
