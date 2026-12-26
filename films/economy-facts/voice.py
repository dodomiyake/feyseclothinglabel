# ../tinubu-reforms/.venv/bin/python voice.py — narrate script.json with a Nigerian English voice (edge-tts) and check with Whisper
import asyncio, json, os, re, ssl, subprocess, sys
import numpy as np, soundfile as sf
import edge_tts, edge_tts.communicate as ec
VOICE, RATE = 'en-NG-EzinneNeural', '+8%'
ctx = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt'); ec.SSL_CTX = ec._SSL_CTX = ctx
S = json.load(open('script.json'))['seq']; os.makedirs('audio/voice', exist_ok=True)
N = [(i, x['n']) for i, x in enumerate(S) if 'n' in x]
async def go():
    for i, txt in N:
        mp3 = f'audio/voice/n{i}.mp3'
        if not os.path.exists(mp3): await edge_tts.Communicate(txt, VOICE, rate=RATE).save(mp3)
asyncio.run(go())
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8'); bad = 0
for i, txt in N:
    wav = f'audio/voice/n{i}.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'audio/voice/n{i}.mp3', '-ar', '48000', '-ac', '1', wav], check=True)
    a, sr = sf.read(wav); nz = np.flatnonzero(np.abs(a) > 0.01); a = a[max(0, nz[0] - 960): nz[-1] + 4000]; sf.write(wav, a, sr)
    segs, _ = m.transcribe(wav, language='en', word_timestamps=True)
    ws = [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for s in segs for w in s.words]
    json.dump({'dur': len(a) / sr, 'words': ws}, open(f'audio/voice/n{i}.json', 'w'))
    heard = ' '.join(w[0] for w in ws); print(f'{i:2d} {len(a)/sr:5.2f}s | {heard}')
