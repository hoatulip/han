"""Voice screening: how well does each Mandarin voice say isolated syllables? Writes one JSON line per voice and carrier.
usage: screen.py OUT SYLLABLES(all|short) CARRIER,.. SPEED VOICE.."""
import json, sys, numpy as np, engine as e, zh, dsp
SHORT = 'shan1 ri4 shui3 ren2 kou3 da4 lin2 ma1 ni3 cha2 chi1 yi1 er4 you3'.split()
ALL = SHORT + 'yue4 xiao3 huo3 mu4 ming2 wo3 hao3 nv3 zi3 ba4 shi4 bu4 hen3 jia1 san1 liang3 ge4 he1 mi3 yu2 yao4 ma3 yang2 niao3 gou3 shou3 xin1 mao1 zhi1 ai4 kan4 men2 che1 shang4 xia4 lai2 qu4 zai4 zhong1 guo2 xue2 wen2 hui2 jin1 tian1 nian2 sheng1 xue3 feng1 hui4 xiang3 he2'.split()


def measure(y, base, tone, ref):
    text = e.asr(y); h = zh.heard(text); r = dict(heard=text)
    r['syl'] = len(h) == 1 and any(b == base for b, _ in h[0]); r['exact'] = r['syl'] and (base, tone) in h[0]
    c = dsp.contour(y, e.SR); r['voiced'] = c is not None
    r['tone'], r['shape'] = dsp.tone_check(c[0], tone, ref) if c else (False, {})
    r['contour'] = [round(float(v), 1) for v in c[0]] if c else []
    return r


def reference(sid):
    """Middle and span of a voice's pitch, from ordinary sentences with all four tones."""
    f = []
    for s in ('jin1_tian1 tian1_qi4 hen2_hao3, wo3_men qu4 gong1_yuan2 kan4 hua1.', 'ta1 xi3_huan hong2_cha2, ye3 ai4 chi1 mi3_fan4.'):
        _, p, _ = dsp.pitch(e.tts(e.W(s), sid), e.SR); f.append(p[~np.isnan(p)])
    st = 12 * np.log2(np.concatenate(f) / 100); lo, mid, hi = np.percentile(st, [5, 50, 95]); return float((lo + hi) / 2 * 0.5 + mid * 0.5), float(hi - lo)


if __name__ == '__main__':
    out, which, cars, speed = sys.argv[1:5]; S = ALL if which == 'all' else SHORT
    for sid in map(int, sys.argv[5:]):
        ref = reference(sid)
        for car in cars.split(','):
            rows = {}
            for s in S:
                b, t = s[:-1], int(s[-1]); y = e.syllable(b, t, sid, float(speed), car)
                rows[s] = dict(heard=None, syl=False, exact=False, tone=False) if y is None else {**measure(y, b, t, ref), 'dur': round(len(y) / e.SR, 2)}
            n = len(S); k = lambda f: sum(bool(r[f]) for r in rows.values())
            d = dict(sid=sid, carrier=car, speed=float(speed), ref=[round(v, 1) for v in ref], n=n, syl=k('syl'), exact=k('exact'), tone=k('tone'),
                     both=sum(r['syl'] and r['tone'] for r in rows.values()), rows=rows)
            open(out, 'a').write(json.dumps(d, ensure_ascii=False) + '\n'); print({k: v for k, v in d.items() if k != 'rows'}, flush=True)
