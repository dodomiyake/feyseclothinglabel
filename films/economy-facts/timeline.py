# python3 timeline.py — lay out narration lines and speaker clips back to back → timeline.json / timeline.js
import json, re
S = json.load(open('script.json'))['seq']; T = json.load(open('audio/transcripts.json'))
FIX = {'WA0000': [(r'Bola met in the GCFR', 'Bola Ahmed Tinubu, GCFR,'), (r'stop it in thesis', 'stop it in phases'),
                  (r'Bola Amethi-Dumu', 'Bola Ahmed Tinubu'), (r'Demonicity Authority', 'the monetary authority'), (r'Naira', 'naira'),
                  (r'salary adjustment alone', 'salary adjustments alone')],
       'WA0001': [(r'refine products', 'refined products'), (r'maintenance numbers\.', 'maintenance.')],
       'WA0002': [(r'next import', 'net import'), (r'France, and', 'France.')]}
NFIX = [(r'\bNaira\b', 'naira'), (r'26 \.95', '26.95'), (r'2 \.84', '2.84'), (r'13 \.92%', '13.92%'), (r'56 %', '56%'), (r'dangoed', 'Dangote'),
        (r'\bplant maintenance', 'planned maintenance'), (r'picked at', 'peaked at'), (r'licenses', 'licences'), (r'securitized', 'securitised'),
        (r'and import 67', 'and imports 67'), (r'^the 30', 'Is the 30')]
def clip_words(c):
    out = []
    for s in T[c]:
        ws = s['w']; orig = ' '.join(w[0].strip() for w in ws); txt = orig
        for a, b in FIX.get(c, []): txt = re.sub(a, b, txt)
        if txt == orig: out += [(w[0].strip(), w[1], w[2]) for w in ws]; continue
        new = txt.split(); n, m = len(ws), len(new)
        for i, nw in enumerate(new):
            a = ws[min(n - 1, int(i * n / m))][1]; b = ws[min(n - 1, max(int(i * n / m), int((i + 1) * n / m) - 1))][2]
            out.append((nw, a, max(b, a + .12)))
    return out
def fix_words(ws, script):
    new = script.split(); n, m = len(ws), len(new); out = []
    for i, nw in enumerate(new):
        a = ws[min(n - 1, int(i * n / m))][1]; b = ws[min(n - 1, max(int(i * n / m), int((i + 1) * n / m) - 1))][2]; out.append((nw, a, b))
    return out
GAP, t = 0.35, 0.6; items = []
for i, x in enumerate(S):
    if 'n' in x:
        v = json.load(open(f'audio/voice_om/n{i}.json')); ws = fix_words(v['words'], x['n'])
        items.append({'k': 'n', 'i': i, 't0': round(t, 3), 't1': round(t + v['dur'], 3), 'file': f'audio/voice_om/n{i}.wav', 'say': x['n'],
                      'words': [[w, round(t + a, 3), round(t + b, 3)] for w, a, b in ws]})
        t += v['dur'] + GAP
    else:
        d = x['b'] - x['a']; ws = [w for w in clip_words(x['c']) if w[1] >= x['a'] - .05 and w[2] <= x['b'] + .3]
        items.append({'k': 'c', 'i': i, 'clip': x['c'], 'a': x['a'], 'b': x['b'], 't0': round(t, 3), 't1': round(t + d, 3),
                      'words': [[w, round(t + a - x['a'], 3), round(t + b - x['a'], 3)] for w, a, b in ws]})
        t += d + GAP
dur = round(t + 3.2, 3)
json.dump({'dur': dur, 'items': items}, open('timeline.json', 'w'), indent=1)
open('timeline.js', 'w').write('window.TL = ' + json.dumps({'dur': dur, 'items': items}) + ';\n')
print('duration', dur, 'items', len(items))
