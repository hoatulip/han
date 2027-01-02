"""Adds up an art round. python3 tools/art-round.py <folder with out-*.json> <round> <commit>  -> harness/cycles/art/round-N.json"""
import json, collections, sys, glob, os
S, rnd, commit = sys.argv[1].rstrip('/') + '/', int(sys.argv[2]), sys.argv[3]
N = {'1':'title','2':'home','3':'valley','4':'Mo','5':'Dot','6':'Bai','7a':'Jing','7b':'Moon Weaver','8':'powers','9':'guardians','10':'screens','11':'worlds','12':'maps'}
T, C, R, PC = collections.defaultdict(lambda:[0,0]), collections.defaultdict(lambda:[0,0]), {}, collections.defaultdict(list); first, r3 = [0,0], [0,0]
for f in sorted(glob.glob(S + 'out-*.json')):
    p = os.path.basename(f)[4:-5]; d = json.load(open(f)); R[p] = d
    for s, x in d['checks'].items():
        s = N.get(str(s), str(s))
        for k, v in x.items():
            if not isinstance(v, bool): continue
            for t in [T[s], C[k]] + ([first] if s in list(N.values())[:9] else []) + ([r3] if s in list(N.values())[:11] else []): t[0] += v; t[1] += 1
            if not v: PC[s].append(k)
pc = lambda D: {k: round(100*v[0]/v[1]) for k, v in D.items()}; r = lambda t: round(100*t[0]/t[1])
s = [sum(v[0] for v in T.values()), sum(v[1] for v in T.values())]
print('all', s, r(s), '| first nine subjects', r(first), '| round 3 set', r(r3)); print(pc(T)); print(pc(C))
for k, v in PC.items(): print(' misses', k, dict(collections.Counter(v)))
m = {k: sum(x['scores'][k] for x in R.values())/len(R) for k in ('beauty','one_hand','hero','world','original')}; print(m)
for p, d in R.items():
    print('\n', p, d.get('s5_names'), d['voice'][:330])
    for f in d['findings']: print(' -', f['subject'], f['severity'], '|', f['problem'][:200], '->', f['fix'][:130])
json.dump({"round":rnd,"commit":commit,"judges":"fresh AI reviewers","passed":r(s)>=95,"share":r(s),"judged":s[1],"firstNineSubjects":r(first),"round3Set":r(r3),"bySubject":pc(T),"byCheck":pc(C),"means":m,"reviews":R}, open(os.path.join(os.path.dirname(__file__), f'../harness/cycles/art/round-{rnd}.json'),'w'), ensure_ascii=False, indent=1)
