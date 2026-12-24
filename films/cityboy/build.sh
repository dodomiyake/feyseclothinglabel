#!/bin/sh
# Rebuild the City Boy Movement street-interview edit (YouTube 16:9). Needs the original clips in src/ (not in git):
# 1=20261219_144737 3=20261219_145627 4=20261219_145904 7=20261219_154532 5=20261219_152414 6=20261219_152545
set -e
cd "$(dirname "$0")"
node gfx.cjs
python3 edit.py --force
python3 srt.py
