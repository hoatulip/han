"""Makes, measures and encodes every voice clip that is missing or whose text changed.

  build.py make [--shard i/n] [--only id,id] [--force]   generate, measure, encode; results go to the work folder
  build.py assemble                                      merge results, write the manifest and docs/audio/voice-qa.json
  build.py compare VOICE..                               whole syllable set in the given voices, first attempt only
  build.py slow [1.5]                                    measure shipped clips after the game's slow playback
  build.py recheck                                       measure the shipped files again, without the text to speech model

Content is read from src/content/data. A clip ships only when it passes. See tools/audio/README.md."""
import glob, hashlib, json, os, re, shutil, subprocess, sys, tempfile, numpy as np, soundfile as sf
import dsp, engine as e, zh

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); OUT = f'{REPO}/src/audio/voice'; QA = f'{REPO}/docs/audio/voice-qa.json'
WORK = os.environ.get('HANLING_VOICE_WORK', f'{e.ROOT}/work'); STAGE = f'{WORK}/clips'; SR = e.SR; LOUD = -19.0
F, M = (10, 4, 20, 8), (98, 62, 101, 60, 58, 94)  # first is the main voice, the rest step in when it cannot pass
RECIPE = 2  # raise to remake everything


def items():
    """{key: dict(kind, ids, syls, groups, end)}. Glyphs with the same sound share a clip; a word with a glyph's id is the glyph."""
    d = lambda n: json.load(open(f'{REPO}/src/content/data/{n}.json')); out = {}; glyphs = {}
    def add(key, id, **k): out.setdefault(key, dict(ids=[], **k))['ids'].append(id)
    for g in d('glyphs'):
        if not g['pinyin']: continue
        b, t = zh.untone(g['pinyin'].split(',')[0].split('/')[0].strip()); glyphs[g['id']] = (b, t); add(f'g-{b}{t}', g['id'], kind='syllable', syls=[(g['id'], b, t)])
    for w in d('words'):
        s = [x[:3] for x in zh.split(w['id'], w.get('spoken') or w['pinyin'])]; cite = [x[2] for x in zh.split(w['id'], w['pinyin'])]
        if len(s) == 1:
            if glyphs.get(w['id']) != s[0][1:]: print('word and glyph disagree', w['id'], s, glyphs.get(w['id']))
            continue
        add('w-' + ''.join(f'{b}{t}' for _, b, t in s) + '-' + '-'.join(f'{ord(c):x}' for c in w['id']), w['id'], kind='word', syls=s, cite=cite, groups=[len(s)], end='.')
    for x in d('sentences'):
        text = ''.join(x['tokens']); s = [y[:3] for y in zh.split(text, x.get('spoken') or x['pinyin'])]; cite = [y[2] for y in zh.split(text, x['pinyin'])]
        add('s-' + x['id'], x['id'], kind='sentence', syls=s, cite=cite, groups=[len(re.findall(r'[\u3400-\u9fff]', t)) for t in x['tokens']], end={'。': '.', '？': '?', '！': '!'}[x['end']],
            commas=[bool(re.search('[，,、]', t)) for t in x['tokens']])
    return out


def phonemes(it):
    s, out, k = it['syls'], '', 0
    for i, n in enumerate(it['groups']):
        out += ''.join(zh.phon(b, t) for _, b, t in s[k:k + n]); k += n
        if k < len(s): out += ', ' if it.get('commas') and it['commas'][i] else '/'
    return out + it['end']


_ref = {}
def ref(sid):
    if sid not in _ref:
        f = []
        for s in ('jin1_tian1 tian1_qi4 hen2_hao3, wo3_men qu4 gong1_yuan2 kan4 hua1.', 'ta1 xi3_huan hong2_cha2, ye3 ai4 chi1 mi3_fan4.'):
            p = dsp.pitch(e.tts(e.W(s), sid), SR)[1]; f.append(p[~np.isnan(p)])
        st = 12 * np.log2(np.concatenate(f) / 100); lo, mid, hi = np.percentile(st, [5, 50, 95]); _ref[sid] = ((lo + hi) / 4 + mid / 2, hi - lo)
    return _ref[sid]


def compare(heard, it):
    """(syllables right, tones right) against what should be said. Spoken or dictionary tone both count for the recogniser."""
    s = it['syls']; cite = it.get('cite') or [t for _, _, t in s]
    if len(heard) != len(s): return False, False
    syl = all(b in {x for x, _ in h[0] | h[1]} for h, (_, b, _) in zip(heard, s))
    tone = syl and all(h[2] == c or (b, t) in h[0] or (b, u) in h[0] for h, (c, b, t), u in zip(heard, s, cite))
    return syl, tone


def measure(y, it, sid):
    text, toks = e.listen(y); syl, tone = compare(zh.heard(text), it); r = dict(heard=text, syllables=syl, recognised=tone); rf = ref(sid)
    en = dsp.env_db(y, SR); on = np.flatnonzero(en > en.max() - 40); r['dur'] = round(len(y) / SR, 2); r['lead'] = round(on[0] * 0.005, 3); r['trail'] = round((len(en) - 1 - on[-1]) * 0.005, 3)
    X = np.abs(np.fft.rfft(y)) ** 2; r['rumble'] = round(float(X[:int(60 * len(y) / SR) + 1].sum() / X.sum()), 4); r['lufs'] = round(dsp.lufs(y, SR), 1); r['peak'] = round(float(20 * np.log10(np.abs(y).max() + 1e-9)), 1); r['clipped'] = int((np.abs(y) > 0.999).sum())
    if it['kind'] == 'syllable':
        t = it['syls'][0][2]; c = dsp.contour(y, SR); ok, m = dsp.tone_check(c[0], t, rf) if c else (False, {})
        r['shape'] = ok; r['contour'] = [round(float(v), 1) for v in c[0]] if c else []
        fits = r['rumble'] < 0.03 and 0.18 <= r['dur'] <= (0.55 if t == 0 else 0.95)
        r['pass'] = bool(syl and ok and (tone or t in (0, 1, 4)) and fits)  # a second or third tone must also be recognised as such
        r['score'] = 4 * syl + 3 * ok + 2 * tone + fits
    else:
        good = []; toks = [t for t in toks if '\u4e00' <= t[0][0] <= '\u9fff']
        if syl:
            ed = [0] + [valley(en, toks[i - 1][1], toks[i][1]) for i in range(1, len(toks))] + [len(y)]
            for (_, _, t), a, b in zip(it['syls'], ed, ed[1:]):
                c = dsp.contour(y[a:b], SR) if b - a > SR * 0.06 else None; good.append(None if c is None else bool(dsp.tone_in_context(c[0], t, rf)))
        n = len(it['syls']); bad = good.count(False); r['contradict'] = bad; r['checked'] = len([g for g in good if g is not None])
        fits = r['rumble'] < 0.03 and 0.13 * n < r['dur'] < 0.75 * n + 0.8
        r['pass'] = bool(syl and tone and fits and bad <= (0 if it['kind'] == 'word' else n // 4)); r['score'] = 4 * syl + 2 * tone + fits - bad
    return r


def valley(en, a, b):
    lo, hi = int(max(a + 0.08, b - 0.25) / 0.005), int((b + 0.03) / 0.005); hi = min(hi, len(en)); lo = max(0, min(lo, hi))
    return int((lo + int(np.argmin(en[lo:hi])) if hi > lo else b / 0.005) * 0.005 * SR)


def finish(y):
    """Trim, set loudness, tame peaks, encode as mp3 and decode again, so that what is measured is what is shipped."""
    y = dsp.trim(dsp.rumble_off(y, SR), SR); y = y * 10 ** ((LOUD - dsp.lufs(y, SR)) / 20); pk = np.abs(y).max()
    if pk > 0.84: y = np.where(np.abs(y) > 0.6, np.sign(y) * (0.6 + 0.24 * np.tanh((np.abs(y) - 0.6) / 0.24)), y)
    with tempfile.TemporaryDirectory() as d:
        sf.write(f'{d}/a.wav', y, SR, subtype='PCM_16')
        ff = ['ffmpeg', '-y', '-loglevel', 'error']
        subprocess.run(ff + ['-i', f'{d}/a.wav', '-ac', '1', '-ar', str(SR), '-c:a', 'libmp3lame', '-b:a', '32k', '-map_metadata', '-1', '-id3v2_version', '0', '-fflags', '+bitexact', f'{d}/a.mp3'], check=True)
        subprocess.run(ff + ['-i', f'{d}/a.mp3', f'{d}/b.wav'], check=True)
        return open(f'{d}/a.mp3', 'rb').read(), sf.read(f'{d}/b.wav', dtype='float32')[0]


def attempts(it, role):
    k = it['kind']; V = F if role == 'f' else M
    if k == 'syllable':
        t = it['syls'][0][2]; cars = {0: ['after', 'listen', 'mid'], 3: ['listen', 'mid', 'again']}.get(t, ['mid', 'xie', 'listen'])
        yield from ((V[0], c, s) for c in cars for s in (0.85, 0.75)); yield from ((v, c, 0.85) for v in V[1:] for c in cars); yield from ((v, c, 0.65) for v in V[:2] for c in cars[:2])
    elif k == 'word': yield from ((V[0], w, s) for w, s in (('alone', 0.9), ('alone', 0.8), ('mid', 0.85), ('xie', 0.85), ('mid', 0.75))); yield from ((v, w, 0.85) for v in V[1:] for w in ('alone', 'mid'))
    else: yield from ((v, 'alone', s) for v in V for s in (0.95, 0.88)); yield from ((v, c, 0.9) for v in V[:2] for c in ('listen', 'read', 'again'))  # an opening word can start too high when nothing comes before it


def speak(it, sid, how, speed):
    if it['kind'] == 'syllable': return e.syllable(*it['syls'][0][1:], sid, speed, how)
    if how == 'alone': return e.tts(phonemes(it), sid, speed)
    return e.inside(phonemes(it)[:-1], len(it['syls']), sid, speed, how)


def code(it, role): return hashlib.sha1(json.dumps([RECIPE, role, it['kind'], it['syls'] if it['kind'] != 'syllable' else it['syls'][0][1:], it.get('groups'), it.get('end'), it.get('commas')]).encode()).hexdigest()[:12]


def make(shard, only, force):
    i0, n = shard; os.makedirs(STAGE, exist_ok=True); done = load(); log = open(f'{WORK}/part-{i0}.jsonl', 'a')
    for i, (key, it) in enumerate(items().items()):
        if i % n != i0 or (only and not set(only) & set(it['ids'])): continue
        for role in 'fm':
            h = code(it, role); old = done.get(f'{key}-{role}')
            if old and old['code'] == h and not force and (not old['pass'] or any(os.path.exists(f'{d}/{key}-{role}.mp3') for d in (STAGE, OUT))): continue
            best = None; tried = []
            won = (old['voice'], old['how'], old['speed']) if old and old['pass'] and old['expect'] == ' '.join(f'{b}{t}' for _, b, t in it['syls']) else None
            for sid, how, speed in ([won] if won else []) + [a for a in attempts(it, role) if a != won]:  # a remake starts from what worked
                y = speak(it, sid, how, speed)
                if y is None or len(y) < SR * 0.12: tried.append(f'{sid}/{how}/{speed}: no cut'); continue
                mp3, z = finish(y); r = measure(z, it, sid); r.update(voice=sid, how=how, speed=speed, bytes=len(mp3)); tried.append(f"{sid}/{how}/{speed}: {r['heard']}")
                if best is None or r['score'] > best[0]['score'] or r['pass']: best = (r, mp3)
                if r['pass']: break
            r, mp3 = best or (dict(**{'pass': False}), b''); path = f'{STAGE}/{key}-{role}.mp3'
            if r['pass']: open(path, 'wb').write(mp3)  # the repo is only touched by assemble, so a commit during a run stays consistent
            row = dict(clip=f'{key}-{role}', code=h, kind=it['kind'], ids=it['ids'], expect=' '.join(f'{b}{t}' for _, b, t in it['syls']), tries=old['tries'] if won and len(tried) == 1 else len(tried), **r)
            if not r['pass']: row['tried'] = tried
            log.write(json.dumps(row, ensure_ascii=False, default=lambda x: x.item()) + '\n'); log.flush(); print(('ok  ' if r['pass'] else 'FAIL'), row['clip'], it['ids'][0], len(tried), r.get('heard'), flush=True)


def load():
    """Newest result per clip. Logs of different shards may hold old rows for the same clip, so a row that matches what should be said now wins."""
    want = {f'{k}-{role}': code(it, role) for k, it in items().items() for role in 'fm'}; rows = {}
    def take(r):
        c = r['clip']; old = rows.get(c)
        if not old or r['code'] == want.get(c) or old['code'] != want.get(c): rows[c] = r
    if os.path.exists(QA): [take(r) for r in json.load(open(QA))['clips']]
    for p in sorted(glob.glob(f'{WORK}/part-*.jsonl'), key=os.path.getmtime): [take(json.loads(l)) for l in open(p)]
    return rows


def assemble():
    """The only step that changes the repo: moves finished clips in, writes the manifest and the results, removes what is unused."""
    rows = load(); man = {}; keep = []; have = lambda c: any(os.path.exists(f'{d}/{c}.mp3') for d in (STAGE, OUT))
    for key, it in items().items():
        for role in 'fm':
            r = rows.get(f'{key}-{role}')
            if not r or r['code'] != code(it, role) or (r['pass'] and not have(r['clip'])): continue
            r['ids'] = it['ids']; keep.append(r)
            if r['pass']:
                for id in it['ids']: man.setdefault(id, {})[role] = r['clip']
    used = {c for m in man.values() for c in m.values()}; short = [f'{k}-{role}' for k in items() for role in 'fm' if f'{k}-{role}' not in {r['clip'] for r in keep}]
    if short: sys.exit(f'{len(short)} clips are not made yet, nothing was changed. Run make again: ' + ' '.join(short[:20]))
    for c in used:
        if os.path.exists(f'{STAGE}/{c}.mp3'): shutil.move(f'{STAGE}/{c}.mp3', f'{OUT}/{c}.mp3')
    for p in glob.glob(f'{OUT}/*.mp3'):
        if os.path.basename(p)[:-4] not in used: os.remove(p)
    json.dump(dict(clips=man), open(f'{OUT}/manifest.json', 'w'), ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    S = {}; size = sum(os.path.getsize(p) for p in glob.glob(f'{OUT}/*.mp3'))
    for kind, role in [('syllable', 'f'), ('syllable', 'm'), ('word', 'f'), ('word', 'm'), ('sentence', 'f'), ('sentence', 'm')]:
        R = [r for r in keep if r['kind'] == kind and r['clip'].endswith('-' + role)]
        S[f'{kind}-{role}'] = dict(clips=len(R), passed=sum(r['pass'] for r in R), firstTry=sum(r['pass'] and r['tries'] == 1 for r in R), toneRecognised=sum(bool(r.get('recognised')) and r['pass'] for r in R))
    ids = {i for it in items().values() for i in it['ids']}
    os.makedirs(os.path.dirname(QA), exist_ok=True)
    head = dict(voices=dict(f=F, m=M), loudnessTarget=LOUD, bytes=size, summary=S, noClip=sorted(ids - set(man)), failed=[r['clip'] for r in keep if not r['pass']])
    with open(QA, 'w') as f:
        f.write(json.dumps(head, ensure_ascii=False, indent=1)[:-2] + ',\n "clips": [\n' + ',\n'.join('  ' + json.dumps(r, ensure_ascii=False) for r in keep) + '\n ]\n}\n')
    print(json.dumps(head, ensure_ascii=False, indent=1))


def compare_voices(ids):
    for sid in ids:
        rows = {}
        for key, it in items().items():
            if it['kind'] != 'syllable': continue
            y = speak(it, sid, 'mid', 0.85)
            if y is None: rows[key] = dict(heard=None); continue
            rows[key] = measure(finish(y)[1], it, sid)
        k = lambda f: sum(bool(r.get(f)) for r in rows.values()); bad = ' '.join(f"{a[2:]}:{r['heard']}{'' if r.get('shape') else '*'}" for a, r in rows.items() if not r.get('pass'))
        print(f"voice {sid} n {len(rows)} pass {k('pass')} syllable {k('syllables')} tone-recognised {k('recognised')} tone-shape {k('shape')} | {bad}", flush=True)


def slow_check(by):
    """Is a clip still understood after the game's own slow playback? Runs src/audio/stretch.ts over every shipped word and sentence."""
    it = items(); rows = [r for r in json.load(open(QA))['clips'] if r['pass'] and r['kind'] != 'syllable']; good = {'word': [0, 0, 0], 'sentence': [0, 0, 0]}
    with tempfile.TemporaryDirectory() as d:
        for r in rows: sf.read(f"{OUT}/{r['clip']}.mp3", dtype='float32')[0].tofile(f"{d}/{r['clip']}.f32")
        subprocess.run(['npx', 'tsx', f'{REPO}/tools/audio/stretch.mts', d, by], check=True, cwd=REPO)
        for r in rows:
            syl, tone = compare(zh.heard(e.asr(np.fromfile(f"{d}/{r['clip']}.f32", dtype=np.float32))), it[r['clip'][:-2]]); g = good[r['kind']]; g[0] += 1; g[1] += syl; g[2] += tone
    print('slow x' + by, {k: dict(clips=v[0], syllables=v[1], tones=v[2]) for k, v in good.items()})


if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda n, d=None: a[a.index(n) + 1] if n in a else d
    if a[0] == 'make': make(tuple(map(int, opt('--shard', '0/1').split('/'))), (opt('--only') or '').split(',') if '--only' in a else None, '--force' in a)
    elif a[0] == 'assemble': assemble()
    elif a[0] == 'compare': compare_voices(map(int, a[1:]))
    elif a[0] == 'slow': slow_check(a[1] if len(a) > 1 else '1.5')
    elif a[0] == 'recheck':
        it = items(); bad = 0
        for r in json.load(open(QA))['clips']:
            if r['pass']:
                z = sf.read(f"{OUT}/{r['clip']}.mp3", dtype='float32')[0]; k = compare(zh.heard(e.asr(z)), it[r['clip'][:-2]]); bad += not k[0]
                if not k[0]: print('recheck failed', r['clip'])
        print('recheck done,', bad, 'failed')
