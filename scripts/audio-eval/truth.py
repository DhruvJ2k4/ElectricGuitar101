# Build monophonic ground-truth frames from GuitarSet solo JAMS.
import json, glob, os, bisect, sys
out = {}
for p in sorted(glob.glob('/tmp/gset/ann/*_solo.jams')):
    d = json.load(open(p))
    contours, notes = {}, {}
    for a in d['annotations']:
        ds = a['annotation_metadata'].get('data_source')
        if a['namespace'] == 'pitch_contour':
            contours[ds] = (a['data']['time'], [v['frequency'] if v['voiced'] else 0 for v in a['data']['value']])
        elif a['namespace'] == 'note_midi':
            notes[ds] = [(n['time'], n['time'] + n['duration']) for n in a['data']]
    dur = max([e for ns in notes.values() for _, e in ns] or [0])
    frames = []
    t = 0.05
    while t < dur:
        active = [(s, st, en) for s, ns in notes.items() for st, en in ns if st - 0.005 <= t <= en + 0.005]
        if len(active) == 1:
            s, st, en = active[0]
            # skip attacks and releases, and require a clean gap from other notes over the analysis window
            near = [1 for s2, ns in notes.items() for st2, en2 in ns if (s2, st2) != (s, st) and st2 < t + 0.04 and en2 > t - 0.04]
            if t - st >= 0.04 and en - t >= 0.03 and not near:
                ts, fs = contours[s]
                i = bisect.bisect_left(ts, t)
                cands = [j for j in (i - 1, i) if 0 <= j < len(ts) and abs(ts[j] - t) < 0.006 and fs[j] > 0]
                if cands:
                    j = min(cands, key=lambda j: abs(ts[j] - t))
                    frames.append([round(t, 3), fs[j], int(s)])
        t += 0.01
    out[os.path.basename(p).replace('.jams', '')] = frames
json.dump(out, open('/tmp/gset/truth.json', 'w'))
print(len(out), 'tracks', sum(len(v) for v in out.values()), 'frames')
