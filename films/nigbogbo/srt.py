# python3 srt.py -> ni-gbogbo-ona-e-se-metheues.srt (from timing.json)
import json
L = json.load(open('timing.json'))['lines']
def ts(x):
    ms = int(round(x * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"
with open('ni-gbogbo-ona-e-se-metheues.srt', 'w') as f:
    for i, l in enumerate(L, 1): f.write(f"{i}\n{ts(l['t0'])} --> {ts(l['t1'])}\n{l['text']}\n\n")
print(len(L), 'subtitles')
