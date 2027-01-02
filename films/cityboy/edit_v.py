# python3 edit_v.py → out_v/p*.mp4 and cityboy-street-interview-woolwich-vertical.mp4 (9:16 for TikTok, Reels, X, Status)
# Same scene order, cuts and sound as edit.py; the phone footage fills the frame and the side-panel text moves to a
# brand bug, a question card (first seconds of each scene) and a scene pill at the top, with name straps above the app UI.
import json, os, subprocess, sys
EDL = json.load(open('edl.json'))
CARD = 7.0  # seconds the question card stays up before it shrinks to the pill
for seg in EDL:
    g2 = []
    for png, a, b in seg['gfx']:
        if png.startswith('panel'): g2 += [[png + '_card', a, min(a + CARD, b)], [png + '_pill', min(a + CARD, b), b]]
        else: g2.append([png, a, b])
    seg['gfx'] = [g for g in g2 if g[2] > g[1]]
os.makedirs('out_v', exist_ok=True)
FPS, FADE = 30, 0.35
def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: print(r.stderr[-3000:]); sys.exit(1)
parts = []
for n, seg in enumerate(EDL, 1):
    for m, (a, b) in enumerate(seg['keep']):
        parts.append((n, m, seg, a, b))
files = []
for i, (n, m, seg, a, b) in enumerate(parts):
    d = round(b - a, 3)
    first, last = i == 0, i == len(parts) - 1
    fi = 0.15 if i and parts[i - 1][2] is seg else FADE   # a cut inside one interview: short dip
    fo = 0.15 if not last and parts[i + 1][2] is seg else FADE
    t0 = sum(pb - pa for (_, _, s2, pa, pb) in parts[:i] if s2 is seg)  # time of this piece inside its segment
    ins = ['-ss', str(a), '-t', str(d), '-i', f"src/{seg['src']}.mp4"]
    over = []
    for g in seg['gfx']:  # [png, start, end] in segment time
        s, e = max(g[1] - t0, 0), min(g[2] - t0, d)
        if e <= 0 or s >= d: continue
        over.append((g[0], s, e, g[1] - t0 >= 0, g[2] - t0 <= d))
    for g in over: ins += ['-loop', '1', '-t', str(d), '-i', f'gfx_v/{g[0]}.png']
    fc = ["[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30[v0]"]
    for k, (png, s, e, fin, fout) in enumerate(over):
        f = "format=rgba"
        if fin and s > 0 and not png.endswith('_pill'): f += f",fade=t=in:st={s}:d=0.4:alpha=1"
        if fout and e < d and not png.endswith('_card'): f += f",fade=t=out:st={round(e - .4, 3)}:d=0.4:alpha=1"
        fc.append(f"[{k + 1}:v]{f}[g{k}]")
        fc.append(f"[v{k}][g{k}]overlay=enable='between(t,{s},{e})'[v{k + 1}]")
    vf = f"[v{len(over)}]fade=t=in:st=0:d={fi},fade=t=out:st={d - fo}:d={fo},format=yuv420p[vo]"
    if last: vf = f"[v{len(over)}]fade=t=in:st=0:d={FADE},fade=t=out:st={d - 1.2}:d=1.2,format=yuv420p[vo]"
    fc.append(vf)
    fc.append(f"[0:a]highpass=f=80,afftdn=nf=-25,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000,afade=t=in:st=0:d={fi},afade=t=out:st={d - (1.2 if last else fo)}:d={1.2 if last else fo}[ao]")
    out = f'out_v/p{i:02d}.mp4'
    files.append(out)
    if os.path.exists(out) and '--force' not in sys.argv: continue  # already rendered
    if not os.path.exists(f"src/{seg['src']}.mp4"): print('MISSING source clip', seg['src']); continue
    run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fc), '-map', '[vo]', '-map', '[ao]', '-t', str(d),
         '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-r', str(FPS), '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', out])
    print(out, d, flush=True)
if not all(os.path.exists(f) for f in files): sys.exit('not all parts rendered yet')
open('out_v/list.txt', 'w').write(''.join(f"file '{f[6:]}'\n" for f in files))
run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'out_v/list.txt', '-c', 'copy', '-movflags', '+faststart', 'cityboy-street-interview-woolwich-vertical.mp4'])
print('done')
