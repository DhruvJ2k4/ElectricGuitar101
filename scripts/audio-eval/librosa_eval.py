# Reference check with librosa's pYIN and YIN on the same GuitarSet frames.
import json, sys, os, numpy as np, librosa
root = '/tmp/gset'; truth = json.load(open(f'{root}/truth.json'))
label, d, suf = sys.argv[1], sys.argv[2], sys.argv[3]
maxtracks = int(sys.argv[4]) if len(sys.argv) > 4 else 9999
res = {}
names = sorted(truth)[::max(1, len(truth)//maxtracks)][:maxtracks]
for alg in ['pyin', 'yin']:
    res[alg] = dict(n=0, voiced=0, w50=0, w10=0, oct=0, abs=[])
for name in names:
    fr = truth[name]
    path = f'{root}/{d}/{name}{suf}'
    if not fr or not os.path.exists(path): continue
    y, sr = librosa.load(path, sr=22050)
    hop = 110
    f_p, v, _ = librosa.pyin(y, fmin=70, fmax=1400, sr=sr, frame_length=2048, hop_length=hop)
    f_y = librosa.yin(y, fmin=70, fmax=1400, sr=sr, frame_length=2048, hop_length=hop)
    for alg, f in [('pyin', np.where(v, f_p, np.nan)), ('yin', f_y)]:
        r = res[alg]
        for t, f0, s in fr:
            i = int(round(t * sr / hop))
            r['n'] += 1
            if i >= len(f) or not np.isfinite(f[i]): continue
            r['voiced'] += 1
            c = 1200 * np.log2(f[i] / f0)
            if abs(c) <= 50: r['w50'] += 1; r['abs'].append(abs(c))
            if abs(c) <= 10: r['w10'] += 1
            elif abs(c) > 50 and (abs(c) % 1200 < 50 or abs(c) % 1200 > 1150): r['oct'] += 1
out = {}
for alg, r in res.items():
    n = max(1, r['n'])
    out[f'librosa {alg} (93 ms window)'] = dict(frames=r['n'], gaveReading=round(100*r['voiced']/n,1), rightNote=round(100*r['w50']/n,1), within10=round(100*r['w10']/n,1), octaveErrors=round(100*r['oct']/n,1), medianAbsCentsWhenRight=round(float(np.median(r['abs'])),1) if r['abs'] else None)
out['tracks'] = names
json.dump(out, open(f'/tmp/gset/librosa-{label}.json', 'w'), indent=1)
print(json.dumps({k: v for k, v in out.items() if k != 'tracks'}, indent=1))
