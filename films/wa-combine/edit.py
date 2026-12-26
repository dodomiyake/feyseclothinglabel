# python3 edit.py — combine the three WhatsApp clips into one vertical video with a cold-open hook,
# word-by-word captions, a progress bar and an end card. Sources in src/ (not in git).
import json, re, subprocess, os
OUT = 'out'; os.makedirs(OUT, exist_ok=True)
W, H, FPS = 1080, 1920, 30
T = json.load(open('audio/transcripts.json'))

# caption fixes (speech recognition errors checked by ear / a second, larger model)
FIX = {
 'WA0000': [(r'Bola met in the GCFR', 'Bola Ahmed Tinubu, GCFR,'), (r'stop it in thesis', 'stop it in phases'),
            (r'Bola Amethi-Dumu', 'Bola Ahmed Tinubu'), (r'Demonicity Authority', 'the monetary authority'),
            (r'Naira', 'naira'), (r'salary adjustment alone', 'salary adjustments alone')],
 'WA0001': [(r'refine products', 'refined products'), (r'maintenance numbers\.', 'maintenance.')],
 'WA0002': [(r'next import', 'net import'), (r'France, and', 'France.')],
}
def words(clip):
    out = []
    for s in T[clip]:
        ws = s['w']; orig = ' '.join(w[0].strip() for w in ws); txt = orig
        for a, b in FIX.get(clip, []): txt = re.sub(a, b, txt)
        if txt == orig: out += [(w[0].strip(), w[1], w[2]) for w in ws]; continue
        new = txt.split(); n, m = len(ws), len(new)
        for i, nw in enumerate(new):  # spread corrected words over the original timings
            a = ws[min(n - 1, int(i * n / m))][1]; b = ws[min(n - 1, max(int(i * n / m), int((i + 1) * n / m) - 1))][2]
            out.append((nw, a, max(b, a + .12)))
    return out
def phrases(ws, t0, t1):
    ws = [w for w in ws if w[1] >= t0 - .05 and w[2] <= t1 + .3]; ph, cur = [], []
    for w in ws:
        if cur and (len(cur) >= 4 or len(' '.join(x[0] for x in cur + [w])) > 24 or w[1] - cur[-1][2] > .6): ph.append(cur); cur = []
        cur.append(w)
        if re.search(r'[.,?!]$', w[0]) and len(cur) >= 2: ph.append(cur); cur = []
    if cur: ph.append(cur)
    return ph
def ts(x): x = max(0, x); h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f'{h}:{m:02d}:{s:05.2f}'
HEAD = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Montserrat ExtraBold,82,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,7,3,2,60,60,430,1
Style: Head,Montserrat ExtraBold,64,&H00FFFFFF,&H00FFFFFF,&H00205A00,&HC0205A00,0,0,0,0,100,100,0,0,3,22,0,8,90,90,230,1
Style: Sub,Montserrat ExtraBold,46,&H0000D4FF,&H0000D4FF,&H00000000,&H96000000,0,0,0,0,100,100,0,0,3,14,0,8,90,90,350,1
Style: End,Montserrat ExtraBold,92,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,6,2,5,80,80,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
def captions(clip, t0, t1, extra=''):
    ev = []
    PH = phrases(words(clip), t0, t1)
    for pi, ph in enumerate(PH):
        nxt = PH[pi + 1][0][1] if pi + 1 < len(PH) else 1e9
        for i, w in enumerate(ph):
            a = w[1] - t0; b = (ph[i + 1][1] if i + 1 < len(ph) else min(ph[-1][2] + .25, nxt)) - t0
            txt = ' '.join((r'{\c&H00D4FF&}' + x[0] + r'{\c&HFFFFFF&}') if j == i else x[0] for j, x in enumerate(ph))
            ev.append(f'Dialogue: 0,{ts(a)},{ts(b)},Cap,,0,0,0,,{{\\fad(0,0)}}{txt}')
    return HEAD + extra + '\n'.join(ev) + '\n'

# pieces: (clip, in, out, extra ASS)
HOOK = ('Dialogue: 1,0:00:00.15,0:00:07.40,Head,,0,0,0,,{\\fad(250,200)}THE ECONOMY, EXPLAINED\n'
        'Dialogue: 1,0:00:00.60,0:00:07.40,Sub,,0,0,0,,{\\fad(250,200)}Fiscal dominance · Fuel imports · Imports\n')
PIECES = [('WA0000', 22.75, 30.40, HOOK), ('WA0000', 0, 80.40, ''), ('WA0001', 0, 53.20, ''), ('WA0002', 0, 126.36, '')]
total = sum(b - a for _, a, b, _ in PIECES) + 3.0
off = 0.0; parts = []
for k, (clip, a, b, extra) in enumerate(PIECES):
    d = b - a; ass = f'{OUT}/p{k}.ass'; open(ass, 'w').write(captions(clip, a, b, extra))
    fo = max(0, d - .3)
    vf = (f"[0:v]scale=-2:{H}:flags=lanczos,crop={W}:{H},fps={FPS},setsar=1,"
          f"subtitles={ass}:fontsdir=fonts,"
          f"drawbox=x=0:y=0:w=iw:h=12:color=black@0.45:t=fill,"
          f"drawbox=x=0:y=0:w='iw*({off:.3f}+t)/{total:.3f}':h=12:color=0xFFD400@0.95:t=fill,"
          f"fade=t=in:st=0:d=0.25,fade=t=out:st={fo:.3f}:d=0.3[v];"
          f"[0:a]aresample=48000,afade=t=in:st=0:d=0.15,afade=t=out:st={fo:.3f}:d=0.3[a]")
    p = f'{OUT}/p{k}.mp4'; parts.append(p); off += d
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-to', str(b), '-i', f'src/{clip}.mp4', '-filter_complex', vf, '-map', '[v]', '-map', '[a]',
                    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', p], check=True)
    print('piece', k, clip, round(d, 2), flush=True)
# end card: blurred freeze of the last frame, engagement prompt
END = HEAD + ('Dialogue: 0,0:00:00.20,0:00:03.00,End,,0,0,0,,{\\fad(300,0)}Which answer stood out\\Nto you?\n'
              'Dialogue: 0,0:00:00.80,0:00:03.00,Sub,,0,0,0,,{\\an5\\pos(540,1180)\\fs58\\fad(300,0)}Comment · Share · Follow\n')
open(f'{OUT}/end.ass', 'w').write(END)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-sseof', '-0.1', '-i', 'src/WA0002.mp4', '-frames:v', '1', f'{OUT}/last.png'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-t', '3', '-i', f'{OUT}/last.png', '-f', 'lavfi', '-t', '3', '-i', 'anullsrc=r=48000:cl=stereo', '-filter_complex',
                f"[0:v]scale=-2:{H},crop={W}:{H},boxblur=30:2,eq=brightness=-0.25,fps={FPS},setsar=1,subtitles={OUT}/end.ass:fontsdir=fonts,"
                f"drawbox=x=0:y=0:w=iw:h=12:color=0xFFD400@0.95:t=fill,fade=t=in:st=0:d=0.3,fade=t=out:st=2.4:d=0.6[v]",
                '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', f'{OUT}/end.mp4'], check=True)
parts.append(f'{OUT}/end.mp4')
open(f'{OUT}/list.txt', 'w').write(''.join(f"file '{os.path.basename(p)}'\n" for p in parts))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{OUT}/list.txt', '-c', 'copy', '-movflags', '+faststart', 'combined-economy-explained.mp4'], check=True)
print('done', round(total, 2))
