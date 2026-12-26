# ../tinubu-reforms/.venv/bin/python split_voice.py — cut the one-take Suno narration (audio/omotonsore.mp3) into the script's lines
import json, re, difflib, subprocess, os
import numpy as np, soundfile as sf
from faster_whisper import WhisperModel
S = json.load(open('script.json'))['seq']; N = [(i, x['n']) for i, x in enumerate(S) if 'n' in x]
SP = open('audio/narration_script_spoken.txt').read().split('\n\n'); assert len(SP) == len(N)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/omotonsore1.mp3', '-ar', '48000', '-ac', '1', 'audio/omotonsore.wav'], check=True)
a, sr = sf.read('audio/omotonsore.wav')
m = WhisperModel('medium.en', device='cpu', compute_type='int8')
segs, _ = m.transcribe('audio/omotonsore.wav', language='en', word_timestamps=True, condition_on_previous_text=False, beam_size=5)
H = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
E = []; owner = []
for li, txt in enumerate(SP):
    for w in txt.split(): E.append(norm(w)); owner.append(li)
sm = difflib.SequenceMatcher(None, [norm(h[0]) for h in H], E, autojunk=False)
span = {}
for blk in sm.get_matching_blocks():
    for k in range(blk.size):
        hi, ei = blk.a + k, blk.b + k; li = owner[ei]; s0, e0 = span.get(li, (hi, hi)); span[li] = (min(s0, hi), max(e0, hi))
os.makedirs('audio/voice_om', exist_ok=True)
for li, (i, txt) in enumerate(N):
    h0, h1 = span[li]
    prev_end = H[span[li - 1][1]][2] if li else 0; nxt = H[span[li + 1][0]][1] if li + 1 < len(N) else len(a) / sr
    t0 = max(0, (prev_end + H[h0][1]) / 2 if li else H[h0][1] - .12); t1 = (H[h1][2] + nxt) / 2 if li + 1 < len(N) else len(a) / sr
    seg = a[int(t0 * sr): int(t1 * sr)]; fade = int(.02 * sr); seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
    sf.write(f'audio/voice_om/n{i}.wav', seg, sr)
    ws = [[H[k][0], round(H[k][1] - t0, 2), round(H[k][2] - t0, 2)] for k in range(h0, h1 + 1)]
    json.dump({'dur': len(seg) / sr, 'words': ws}, open(f'audio/voice_om/n{i}.json', 'w'))
    print(f'{i:2d} {len(seg)/sr:5.2f}s | ' + ' '.join(w[0] for w in ws))
