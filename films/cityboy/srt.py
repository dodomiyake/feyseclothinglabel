# python3 srt.py → cityboy-street-interview-woolwich.srt (YouTube captions on the edited timeline)
import json, re
E = json.load(open('edl.json')); W = json.load(open('audio/medium.json'))
FIX = [(r'\bWoolish\b', 'Woolwich'), (r'\bAsh[iu]wa(ju|gi)\b', 'Asiwaju'), (r'Bola Ahmet Numbu', 'Bola Ahmed Tinubu'),
       (r'Bala Ahmed, Chonubu, Karigou', 'Bola Ahmed Tinubu, carry go'), (r'\bBala Ahmed\b', 'Bola Ahmed Tinubu'),
       (r'Bola Amek Tinubu', 'Bola Ahmed Tinubu'), (r'reelection beat', 're-election bid'), (r'\bBwari\b', 'Buhari'),
       (r'\bIncubent\b', 'incumbent'), (r'\b[Pp]italby\b', 'Peter Obi'), (r'Peter will win', 'Peter Obi will win'),
       (r'Peter Obi will do that', 'Peter Obi will win'), (r'made his Yaduah\'s friend', 'spend'), (r'\bYaduah\b', "Yar'Adua"),
       (r'task reform', 'tax reform'), (r'the neck phone', 'NELFUND'), (r'infrastructural', 'infrastructure'),
       (r'people that after our dialysis', 'people that are on dialysis'), (r'subsidy in subsidy in actually', 'subsidy in'),
       (r'as Markidee is saying', 'as some are saying'), (r'those people are crying', 'though people are crying'),
       (r'is um not good thing', 'no good thing'), (r'\bum\b ?', ''), (r'strong group', 'strongholds'),
       (r'I came today popularly', 'popularly'), (r'Honorable', 'Honourable'), (r'second time', 'second term'),
       (r'\boh obi\b', 'Obi'), (r'\bi\b', 'I')]
M = '\x00'  # chunk boundary marker, may sit inside a phrase being fixed
def fix(t):
    for a, b in FIX: t = re.sub(a.replace(' ', f'[ {M}]+'), b, t)
    return t
def ts(x):
    ms = int(round(x * 1000)); return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'
subs, base = [], 0.0
for seg in E:
    words = [w for s in W.get(str(seg['src']), []) for w in s['w']] if seg['src'] != 3 else []
    for a, b in seg['keep']:
        ws = [w for w in words if w[0] >= a - .05 and w[1] <= b + .05]
        cur, chunks = [], []
        def flush():
            if cur: chunks.append((cur[0][0], cur[-1][1], ''.join(w[2] for w in cur)))
        for w in ws:
            txt = ''.join(x[2] for x in cur)
            if cur and (len(txt) + len(w[2]) > 84 or w[0] - cur[-1][1] > .7 or w[1] - cur[0][0] > 5.5 or txt.rstrip()[-1:] in '.?!' and len(txt) > 30):
                flush(); cur = []
            cur.append(w)
        flush()
        texts, cs = fix(M.join(c[2] for c in chunks)).split(M), list(chunks)
        while len(cs) > len(texts):  # a fix swallowed a boundary: merge timings from the start of the swallowed one
            j = next(k for k in range(len(texts)) if fix(cs[k][2]).strip() not in texts[k] or k == len(texts) - 1)
            cs[j:j + 2] = [(cs[j][0], cs[j + 1][1], cs[j][2] + cs[j + 1][2])]
        for (c0, c1, _), t in zip(cs, texts):
            t = re.sub(r'\s+', ' ', t).strip()
            if subs and subs[-1][2][-1:] in '.?!' or not subs: t = t[:1].upper() + t[1:]
            subs.append([base + c0 - a, base + c1 - a, t])
        base += b - a
sp = []
for s0, e0, t in subs:  # split over-long captions by words, time shared by length
    while len(t) > 84:
        k = t.rfind(' ', 0, 80); f = k / len(t); m = s0 + (e0 - s0) * f
        sp.append([s0, m, t[:k]]); s0, t = m + .02, t[k + 1:]
    sp.append([s0, e0, t])
subs = sp
out = []
for i, (s, e, t) in enumerate(subs, 1):
    if not t: continue
    e = max(e + .25, s + 1.0)
    if i < len(subs): e = min(e, subs[i][0] - .02)
    if len(t) > 42:  # two lines
        k = t.rfind(' ', 0, len(t) // 2 + 6); t = t[:k] + '\n' + t[k + 1:]
    out.append(f'{len(out) + 1}\n{ts(s)} --> {ts(e)}\n{t}\n')
open('cityboy-street-interview-woolwich.srt', 'w').write('\n'.join(out))
print(len(out), 'captions, timeline', round(base, 2), 's')
