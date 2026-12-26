# python3 compose.py — overlay the speaker clips into the graphics video and mix narration + clip sound → final mp4
import json, subprocess
from PIL import Image, ImageDraw
TL = json.load(open('timeline.json')); V = {'x': 236, 'y': 262, 'w': 608, 'h': 1070}
m = Image.new('L', (V['w'], V['h']), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, V['w'] - 1, V['h'] - 1], 22, fill=255); m.save('out/mask.png')
args = ['ffmpeg', '-v', 'error', '-y', '-i', 'out/video.mp4', '-loop', '1', '-i', 'out/mask.png']; fc = []; vlast = '[0:v]'; aud = []; n = 2
for it in TL['items']:
    if it['k'] == 'c':
        args += ['-ss', str(it['a']), '-t', f"{it['b'] - it['a']:.3f}", '-i', f"src/{it['clip']}.mp4"]
        d = int(it['t0'] * 1000)
        fc.append(f"[{n}:v]scale={V['w']}:{V['h']}:force_original_aspect_ratio=increase:flags=lanczos,crop={V['w']}:{V['h']},fps=30,format=yuva420p,setpts=PTS-STARTPTS+{it['t0']:.3f}/TB[c{n}];"
                  f"[1:v]scale={V['w']}:{V['h']},format=gray,trim=duration={it['b'] - it['a']:.3f},setpts=PTS-STARTPTS+{it['t0']:.3f}/TB[m{n}];[c{n}][m{n}]alphamerge[cm{n}];"
                  f"{vlast}[cm{n}]overlay={V['x']}:{V['y']}:eof_action=pass:enable='between(t,{it['t0']:.3f},{it['t1']:.3f})'[v{n}]")
        vlast = f'[v{n}]'
        fc.append(f"[{n}:a]aresample=48000,afade=t=in:d=0.12,afade=t=out:st={it['b'] - it['a'] - 0.25:.3f}:d=0.25,adelay={d}|{d}[a{n}]"); aud.append(f'[a{n}]')
    else:
        args += ['-i', it['file']]; d = int(it['t0'] * 1000)
        fc.append(f"[{n}:a]aresample=48000,pan=stereo|c0=c0|c1=c0,volume=1.15,adelay={d}|{d}[a{n}]"); aud.append(f'[a{n}]')
    n += 1
fc.append(f"{''.join(aud)}amix=inputs={len(aud)}:normalize=0:dropout_transition=0,apad,atrim=0:{TL['dur']:.3f},loudnorm=I=-14:TP=-1.5:LRA=11[aout]")
fc_s = ';'.join(fc).replace(f'{vlast}', '[vout]', 1) if False else ';'.join(fc)
args += ['-filter_complex', fc_s, '-map', vlast, '-map', '[aout]', '-t', f"{TL['dur']:.3f}", '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
         '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', 'economy-he-said-the-facts.mp4']
subprocess.run(args, check=True); print('done')
