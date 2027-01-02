"""Adds up a card round. python3 tools/cards-round.py <folder with review-*.json> <key.json> <round> <commit>  -> harness/cycles/art/cards-round-N.json"""
import json, glob, os, sys, collections
D, key, n, commit = sys.argv[1], json.load(open(sys.argv[2])), int(sys.argv[3]), sys.argv[4]
T, C, M = collections.defaultdict(lambda:[0,0]), collections.defaultdict(lambda:[0,0]), collections.defaultdict(collections.Counter); R, P1, hit = {}, collections.defaultdict(list), [0,0]
for f in sorted(glob.glob(D + '/review-*.json')):
    p = os.path.basename(f)[7:-5]; d = json.load(open(f)); R[p] = d
    for c, x in d['checks'].items():
        for k, v in x.items():
            if not isinstance(v, bool): continue
            for t in (T[key[c]], C[k]): t[0] += v; t[1] += 1
            if not v: M[key[c]][k] += 1
    for c, t in d['part1'].items(): P1[key[c]].append(t)
    for c, a in d['part2'].items(): hit[0] += a['char'] == key[c]; hit[1] += 1
pc = lambda X: {k: round(100*v[0]/v[1]) for k, v in sorted(X.items(), key=lambda z: -z[1][0]/z[1][1])}
s = [sum(v[0] for v in T.values()), sum(v[1] for v in T.values())]; share = round(100*s[0]/s[1])
print('all', s, share, '| char match', hit); print(pc(T)); print(pc(C))
for k in key.values(): print(k, P1[k], dict(M[k]))
for p, d in R.items():
    print('\n', p, d['best'], d['weakest'])
    for f in d['findings']: print(' -', f['card'], key.get(str(f['card'])[:3]), f['severity'], '|', f['problem'][:230], '->', f['fix'][:170])
json.dump({"round":n,"commit":commit,"judges":"fresh AI reviewers","passed":share>=95,"share":share,"judged":s[1],"byCard":pc(T),"byCheck":pc(C),"firstSight":P1,"charMatch":hit,
 "limit":"The reviewers play people who read no Chinese, but the model behind them does, so charMatch is weak evidence. firstSight is better. Real non-readers must confirm in the beta.","key":key,"reviews":R},
 open(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'../harness/cycles/art/cards-round-{n}.json'),'w'), ensure_ascii=False, indent=1)
