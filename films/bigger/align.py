# python3 align.py — align the pasted lyrics to the speech-recognition words (audio/asr.json) → timing.json
import json, re, difflib
A = json.load(open('audio/asr.json'))
CH = ['You are bigger than what people say', 'Jehovah', 'You are bigger than what people say', 'You are glorious', 'You are wonderful']
LY = [('intro', 'Metheues...'), ('intro', 'Metheues Music...')]
V1 = ['In the quiet of my questions', 'When my words begin to fade', 'You surround me like an answer', 'More than every name you’re named',
      'They can call you my Provider', 'They can say you always save', 'But my heart has seen you closer', 'Closer than their words can say']
V2 = ['Every story', 'Every whisper', 'Still can’t hold the grace you give', 'They describe you as Almighty', 'But they’ve never lived my tears',
      'In the valley', 'On the mountain', 'You are more than every phrase', 'Every title feels too tiny', 'For the power of your name']
def chorus(sec, tags):
    for b, tag in enumerate(tags):
        for i, l in enumerate(CH): LY.append((f'{sec}_{b+1}', l))
        LY.append((f'{sec}_{b+1}', f'You are bigger than what people say ({tag})')); LY.append((f'{sec}_{b+1}', 'You are bigger than what people say'))
for l in V1: LY.append(('verse1', l))
chorus('chorus1', ['oh-oh', 'my God'])
for l in V2: LY.append(('verse2', l))
chorus('chorus2', ['my God', 'my God', 'my God'])
LY += [('outro', 'Metheues...'), ('outro', 'Metheues Music...')]
norm = lambda s: re.sub(r"[^a-z]", "", s.lower().replace('’', "'"))
# ASR words: overlapping-window pass first, first full pass fills its gaps
W = [w for w in A['words_chunks'] if norm(w['w'])]
for w in A['words']:
    if norm(w['w']) and not any(abs(x['s'] - w['s']) < 0.6 for x in W): W.append(w)
W.sort(key=lambda w: w['s'])
asr = [norm(w['w']) for w in W]
tok, owner = [], []
for li, (_, l) in enumerate(LY):
    for t in re.sub(r'\(.*?\)', lambda m: m.group(0)[1:-1], l).split():
        if norm(t): tok.append(norm(t)); owner.append(li)
# global alignment (match = similar words)
n, m = len(tok), len(asr); INF = 10 ** 9
sim = lambda a, b: difflib.SequenceMatcher(None, a, b).ratio()
D = [[0] * (m + 1) for _ in range(n + 1)]; B = [[0] * (m + 1) for _ in range(n + 1)]
for i in range(1, n + 1): D[i][0] = -i * 1.0; B[i][0] = 1
for j in range(1, m + 1): D[0][j] = -j * 0.3; B[0][j] = 2
for i in range(1, n + 1):
    for j in range(1, m + 1):
        s = sim(tok[i - 1], asr[j - 1]); mt = D[i - 1][j - 1] + (2.0 if s > 0.75 else -1.0)
        dl = D[i - 1][j] - 1.0; ins = D[i][j - 1] - 0.3
        D[i][j], B[i][j] = max((mt, 0), (dl, 1), (ins, 2))
i, j, match = n, m, {}
while i > 0 or j > 0:
    b = B[i][j] if i > 0 and j > 0 else (1 if j == 0 else 2)
    if b == 0:
        if sim(tok[i - 1], asr[j - 1]) > 0.75: match[i - 1] = j - 1
        i, j = i - 1, j - 1
    elif b == 1: i -= 1
    else: j -= 1
lines = []
for li, (sec, l) in enumerate(LY):
    idx = [k for k in range(n) if owner[k] == li and k in match]
    ntok = sum(1 for k in range(n) if owner[k] == li)
    if idx and len(idx) >= max(1, ntok // 3): lines.append({'sec': sec, 'text': l, 't0': W[match[idx[0]]]['s'], 't1': W[match[idx[-1]]]['e'], 'ok': len(idx) / ntok})
    else: lines.append({'sec': sec, 'text': l, 't0': None, 't1': None, 'ok': 0})
# fill unmatched lines between their matched neighbours
for k, L in enumerate(lines):
    if L['t0'] is None:
        a = max([x for x in range(k) if lines[x]['t0'] is not None], default=None); b = min([x for x in range(k + 1, len(lines)) if lines[x]['t0'] is not None], default=None)
        ta = lines[a]['t1'] if a is not None else 0; tb = lines[b]['t0'] if b is not None else ta + 3
        gap = b - a - 1 if a is not None and b is not None else 1; pos = k - (a if a is not None else -1)
        L['t0'] = round(ta + (tb - ta) * (pos - 1) / gap + 0.1, 2); L['t1'] = round(ta + (tb - ta) * pos / gap - 0.1, 2); L['ok'] = -1
for L in lines: print(f"{L['t0']:7.2f}-{L['t1']:7.2f} {'  ' if L['ok'] > 0 else '~ '}{L['sec']:10s} {L['text']}")
json.dump({'lines': lines}, open('audio/lines.json', 'w'), ensure_ascii=False, indent=1)
