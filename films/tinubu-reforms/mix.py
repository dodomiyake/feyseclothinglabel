# .venv/bin/python mix.py — calm data-story score (96 BPM) + sound cues (out/events.json) + narration → out/mix.wav
# Everything is synthesized here: soft kick, shaker, bass, marimba, vibraphone, warm pad, glockenspiel.
import json, os
import numpy as np, soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt, resample_poly
H = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(H, 'out')
TL = json.loads(open(os.path.join(H, 'timeline.js')).read().split('window.TL = ', 1)[1].rstrip().rstrip(';'))
LINES = {l['id']: l for l in TL['lines']}
SR, DUR = 48000, TL['dur']; N = int(SR * DUR)
BEAT = 60 / 96; BAR = 4 * BEAT
T_IN = LINES['h1']['t'] - 0.9; T_V = LINES['v1']['t'] - 0.9; T_END = LINES['v4']['t'] + LINES['v4']['dur'] + 0.9
rng = np.random.default_rng(7)
mid = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda d: np.arange(int(d * SR)) / SR
def filt(x, kind, f, o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x)
noise = lambda d: rng.standard_normal(int(d * SR))
def kick(): t = T(0.3); return 0.7 * np.sin(2 * np.pi * (46 + 70 * np.exp(-t * 32)) * t) * np.exp(-t * 11)
def shaker(v=1): t = T(0.08); return 0.06 * v * filt(noise(0.08), 'band', [5000, 11000]) * np.sin(np.pi * t / 0.08) ** 2
def rim(): t = T(0.06); return 0.12 * filt(noise(0.06), 'band', [1800, 4000]) * np.exp(-t * 90) + 0.08 * np.sin(2 * np.pi * 820 * t) * np.exp(-t * 80)
def bass(m, d):
    f = mid(m); t = T(d + 0.05); ph = 2 * np.pi * f * t; y = np.sin(ph) + 0.25 * np.sin(2 * ph)
    return 0.3 * filt(y * np.minimum(1, t / 0.01) * np.exp(-t * 1.5) * np.clip((d + 0.05 - t) / 0.05, 0, 1), 'low', 700)
def marimba(m, v=1):
    f = mid(m); t = T(0.5); y = np.sin(2 * np.pi * f * t) * np.exp(-t * 8) + 0.2 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30)
    y[:24] *= np.linspace(0, 1, 24); return 0.06 * v * y
def vib(m, d=1.6):
    f = mid(m); t = T(d); y = (np.sin(2 * np.pi * f * t) + 0.1 * np.sin(2 * np.pi * f * 4 * t)) * np.exp(-t * 1.6) * (1 + 0.2 * np.sin(2 * np.pi * 5 * t))
    y[:48] *= np.linspace(0, 1, 48); return 0.045 * y
def pad(notes, d):
    t = T(d); y = np.zeros_like(t)
    for m in notes:
        for det in (-0.12, 0.0, 0.12):
            ph = 2 * np.pi * mid(m) * (1 + det / 100) * t; y += sum(np.sin(k * ph) / k for k in range(1, 7))
    env = np.minimum(1, t / 0.8) * np.clip((d - t) / 0.8, 0, 1); return 0.012 * filt(y * env, 'low', 1400)
def glock(m): f = mid(m); t = T(1.4); y = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 4)) * np.exp(-t * 2.5); y[:24] *= np.linspace(0, 1, 24); return 0.06 * y
music = np.zeros((N, 2))
def put(buf, x, t, pan=0.0, g=1.0):
    i = int(round(t * SR)); x = x[:max(0, len(buf) - i)]
    if i < 0 or not len(x): return
    buf[i:i + len(x), 0] += x * g * np.sqrt(1 - pan); buf[i:i + len(x), 1] += x * g * np.sqrt(1 + pan)
# D major-ish, hopeful but restrained: D – Bm – G – A
PROG = [(38, [62, 66, 69]), (35, [62, 66, 71]), (31, [62, 67, 71]), (33, [61, 64, 69])]
ARP = lambda ch: [ch[0] + 12, ch[2], ch[1] + 12, ch[2]]
nb = int(DUR / BAR) + 1
for b in range(nb):
    t0 = b * BAR; root, ch = PROG[b % 4]
    if t0 >= T_END + BAR: break
    verdict = T_V <= t0 < T_END - 0.5; intro = t0 < T_IN
    put(music, pad(ch, BAR + 0.8), t0, 0, 1.0 if not verdict else 1.3)
    put(music, bass(root, BAR * (0.5 if not verdict else 1) - 0.05), t0, -0.1, 0.9)
    if not verdict: put(music, bass(root + 7 if b % 2 else root, BAR * 0.5 - 0.05), t0 + BAR / 2, -0.1, 0.7)
    for i in range(4):
        tb = t0 + i * BEAT
        if not verdict and not intro:
            if i in (0, 2): put(music, kick(), tb, 0, 0.8)
            if i in (1, 3): put(music, rim(), tb, 0.15, 0.6)
            for e in range(2): put(music, shaker(1 if e else 0.6), tb + e * BEAT / 2, 0.35)
        if not verdict:
            for e, m in enumerate(ARP(ch)): put(music, marimba(m + 12, 0.9 if e == 0 else 0.6), tb + e * BEAT / 4, -0.3, 0.8 if intro else 1)
    if verdict or intro: put(music, vib(ch[2] + 12), t0, 0.2); put(music, vib(ch[1] + 12), t0 + BAR / 2, 0.2)
# landmarks
put(music, glock(86), T_IN, 0.2); put(music, glock(81), T_IN + BEAT, 0.2)
for i, m in enumerate([74, 78, 81, 86]): put(music, glock(m), T_END - 0.6 + i * 0.18, 0.25)
put(music, pad([50, 62, 66, 69, 74], 6.0), T_END - 0.6, 0, 1.6); put(music, bass(38, 4.0), T_END - 0.6, 0, 1.0)
ir = rng.standard_normal(int(1.1 * SR)) * np.exp(-np.arange(int(1.1 * SR)) / SR * 5); ir = filt(ir, 'low', 6000); ir /= np.sqrt((ir ** 2).sum())
for c in range(2): music[:, c] += 0.18 * fftconvolve(music[:, c], ir)[:N]
# ---------------- sound cues ----------------
fx = np.zeros((N, 2))
def whoosh(): d = 0.45; t = T(d); return 0.09 * filt(noise(d), 'band', [500, 3000]) * np.sin(np.pi * t / d) ** 2
def pop(): t = T(0.08); return 0.1 * np.sin(2 * np.pi * (1100 - 3500 * t) * t) * np.exp(-t * 40)
def tick(): return 0.08 * filt(noise(0.02), 'band', [4000, 8000]) * np.exp(-np.arange(int(0.02 * SR)) / 100)
def counter(d):
    o = np.zeros(int(d * SR) + 2000); n = int(d / 0.05)
    for i in range(n):
        j = int(i * 0.05 * SR); o[j:j + 600] += 0.07 * (1 - i / n * 0.5) * filt(noise(600 / SR), 'band', [3000, 6000]) * np.exp(-np.arange(600) / 100)
    return o
def stamp(): t = T(0.4); return 0.45 * np.sin(2 * np.pi * (70 - 20 * t) * t) * np.exp(-t * 12) + 0.15 * filt(noise(0.4), 'low', 1200) * np.exp(-t * 40)
def verdict(): t = T(0.9); return 0.08 * (np.sin(2 * np.pi * mid(81) * t) + 0.5 * np.sin(2 * np.pi * mid(86) * t)) * np.exp(-t * 4)
SFX = {'whoosh': lambda e: whoosh(), 'pop': lambda e: pop(), 'tick': lambda e: tick(), 'counter': lambda e: counter(e['dur']), 'stamp': lambda e: stamp(), 'verdict': lambda e: verdict()}
for e in json.load(open(os.path.join(O, 'events.json'))):
    f = SFX.get(e['type'])
    if f: put(fx, f(e), e['t'], float(rng.uniform(-0.25, 0.25)))
# ---------------- narration, music ducked under it ----------------
voice = np.zeros(N); duck = np.ones(N)
for L in json.load(open(os.path.join(O, 'voice', 'lines.json'))):
    a, sr = sf.read(L['file']); a = a if a.ndim == 1 else a.mean(1)
    if sr != SR: a = resample_poly(a, SR, sr)
    i = int(L['t'] * SR); a = a[:N - i]; voice[i:i + len(a)] += a
    lo, hi = max(0, i - int(0.15 * SR)), min(N, i + len(a) + int(0.25 * SR)); duck[lo:hi] = np.minimum(duck[lo:hi], 0.5)
voice = filt(voice, 'high', 90)
envv = filt(np.abs(voice), 'low', 20, 1); g = np.where(envv > 0.08, (0.08 / np.maximum(envv, 1e-9)) ** 0.6, 1.0); voice *= g; voice /= np.abs(voice).max() + 1e-9
duck = filt(duck, 'low', 6, 1)
mix = music * duck[:, None] * 0.6 + fx * 0.55 + voice[:, None] * 0.9
mix[:int(0.3 * SR)] *= np.linspace(0, 1, int(0.3 * SR))[:, None]
mix[-int(1.0 * SR):] *= np.linspace(1, 0, int(1.0 * SR))[:, None]
mix *= 0.89 / np.abs(mix).max()
sf.write(os.path.join(O, 'mix.wav'), mix.astype(np.float32), SR, subtype='PCM_24')
print(f'mix.wav ok · {DUR:.1f} s · intro to {T_IN:.1f} s · verdict {T_V:.1f}–{T_END:.1f} s')
