"""Signal measurements: trimming, loudness, pitch contour, tone shape. numpy only."""
import numpy as np


def resample(x, a, b):
    n = int(round(len(x) * b / a)); X = np.fft.rfft(x, len(x) + 4096 - len(x) % 2)
    N = len(x) + 4096 - len(x) % 2; M = int(round(N * b / a)); Y = np.zeros(M // 2 + 1, complex); k = min(len(X), len(Y))
    Y[:k] = X[:k]; return (np.fft.irfft(Y, M)[:n] * M / N).astype(np.float32)


def env_db(x, sr, hop=0.005, win=0.02):
    h, w = int(hop * sr), int(win * sr)
    p = np.concatenate([np.zeros(w // 2), x.astype(np.float64) ** 2, np.zeros(w)]); c = np.cumsum(np.concatenate([[0], p]))
    i = np.arange(0, len(x), h); return 10 * np.log10((c[i + w] - c[i]) / w + 1e-10)


def segments(x, sr, rel=-38, gap=0.09):
    """Speech segments as (start, end) samples, split where the level stays low for `gap` seconds."""
    e = env_db(x, sr); on = e > e.max() + rel; h = int(0.005 * sr); out = []
    for i in np.flatnonzero(on):
        if out and (i - out[-1][1]) * 0.005 <= gap: out[-1][1] = i
        else: out.append([i, i])
    return [(a * h, min(len(x), (b + 1) * h)) for a, b in out if (b - a) * 0.005 > 0.05]


def rumble_off(x, sr, cut=65):
    """Kokoro leaves a slow swing under each syllable, about a third of the energy, below any voice. Zero-phase high-pass."""
    n = len(x) + sr // 2; f = np.fft.rfftfreq(n, 1 / sr); return np.fft.irfft(np.fft.rfft(x, n) / np.sqrt(1 + (cut / np.maximum(f, 1e-3)) ** 8), n)[:len(x)].astype(np.float32)


def trim(x, sr, head=0.02, tail=0.045, rel=-40):
    e = env_db(x, sr); on = np.flatnonzero(e > e.max() + rel); h = int(0.005 * sr)
    a = max(0, on[0] * h - int(head * sr)); b = min(len(x), (on[-1] + 1) * h + int(tail * sr)); y = x[a:b].copy()
    f = int(0.006 * sr); y[:f] *= np.linspace(0, 1, f); f = int(0.03 * sr); y[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 2
    return y


def kfilter(x, sr):
    """BS.1770 K weighting, applied as a magnitude response in the frequency domain."""
    f = np.fft.rfftfreq(len(x), 1 / sr); s = 2j * np.pi * np.maximum(f, 1e-3)
    def shelf():
        w0 = 2 * np.pi * 1681.97; Vh = 10 ** (3.99984 / 20); Vb = Vh ** 0.4996667; Q = 0.7071752
        return (Vh * s**2 + Vb * w0 / Q * s + w0**2) / (s**2 + w0 / Q * s + w0**2)
    w1 = 2 * np.pi * 38.1355; hp = s**2 / (s**2 + w1 / 0.5003270 * s + w1**2)
    return np.fft.irfft(np.fft.rfft(x) * np.abs(shelf() * hp), len(x))


def lufs(x, sr):
    """Loudness of the active part (100 ms windows, relative gate). Short clips are not measurable with 400 ms blocks."""
    k = kfilter(np.concatenate([np.zeros(1000), x, np.zeros(1000)]), sr); e = env_db(k, sr, 0.02, 0.1); e = e[e > e.max() - 20]
    return float(-0.691 + 10 * np.log10(np.mean(10 ** (e / 10))))


def pitch(x, sr, lo=65, hi=480):
    """Normalised cross-correlation tracker with a small Viterbi pass. Returns (times, Hz or nan, strength)."""
    x = x.astype(np.float64); sr0 = sr
    if sr > 12000: x = resample(x, sr, 12000).astype(np.float64); sr = 12000
    w = int(0.035 * sr); h = int(0.005 * sr); Lmin, Lmax = int(sr / hi), int(sr / lo)
    p = np.concatenate([np.zeros(w // 2), x, np.zeros(w + Lmax + 1)]); T = len(x) // h; cand = []
    emax = (x ** 2).max() * w / 8 + 1e-12
    for t in range(T):
        a = p[t * h:t * h + w + Lmax + 1]; f = a[:w]; e0 = f @ f
        if e0 < emax * 1e-4: cand.append([(0.0, 0.45)]); continue
        n = len(a); cc = np.fft.irfft(np.conj(np.fft.rfft(f, 2048)) * np.fft.rfft(a, 2048), 2048)[:Lmax + 1]
        cs = np.cumsum(np.concatenate([[0], a * a])); el = cs[w:w + Lmax + 1] - cs[:Lmax + 1]
        r = cc / np.sqrt(e0 * el + 1e-9 * emax)
        c = [(0.0, 0.45)]
        for L in range(Lmin + 1, Lmax):
            if r[L] > 0.4 and r[L] >= r[L - 1] and r[L] > r[L + 1]:
                d = 0.5 * (r[L - 1] - r[L + 1]) / (r[L - 1] - 2 * r[L] + r[L + 1] - 1e-12)
                c.append((sr / (L + d), float(r[L]) - 0.02 * np.log2(L / Lmin) * 0.6))
        c.sort(key=lambda q: -q[1]); cand.append(c[:6])
    # Viterbi: penalise octave jumps
    best = [[(s, -1) for _, s in cand[0]]] if cand else []
    for t in range(1, T):
        row = []
        for f, s in cand[t]:
            o = []
            for j, (g, _) in enumerate(cand[t - 1]):
                pen = 0 if f == 0 and g == 0 else 0.12 if f == 0 or g == 0 else 0.9 * abs(np.log2(f / g))
                o.append((best[t - 1][j][0] - pen, j))
            m = max(o); row.append((m[0] + s, m[1]))
        best.append(row)
    F = np.full(T, np.nan); S = np.zeros(T)
    if T:
        j = int(np.argmax([b[0] for b in best[-1]]))
        for t in range(T - 1, -1, -1):
            if cand[t][j][0]: F[t], S[t] = cand[t][j]
            j = best[t][j][1]
    return np.arange(T) * h / sr, F, S


def contour(x, sr, n=11):
    """Pitch of the syllable nucleus as n points in semitones re 100 Hz, plus voiced duration. None when barely voiced."""
    t, f, s = pitch(x, sr); e = env_db(x, sr)[:len(f)]; f = f[:len(e)]; t = t[:len(e)]
    ok = ~np.isnan(f) & (e > e.max() - 20); i = np.flatnonzero(ok)
    if len(i):  # keep the longest run, bridging gaps under 40 ms (creak inside a third tone)
        runs = np.split(i, np.flatnonzero((np.diff(i) > 8) | (np.abs(np.diff(12 * np.log2(f[i]))) > 3.5)) + 1); i = max(runs, key=len)
    if len(i) < 8: return None
    st = 12 * np.log2(f[i] / 100); tt = t[i]
    k = min(2, len(i) // 8); st, tt = st[k:len(st) - k], tt[k:len(tt) - k]
    st = np.array([np.median(st[max(0, j - 2):j + 3]) for j in range(len(st))])
    return np.interp(np.linspace(tt[0], tt[-1], n), tt, st), float(tt[-1] - tt[0])


def tone_check(c, tone, ref):
    """Does an 11-point contour have the textbook shape of this tone? ref = (mid, span) of the voice in semitones,
    where mid is the median pitch of the whole voice and span the 5th to 95th percentile range. Returns (pass, why, scores)."""
    mid, span = ref; r = (c - mid) / (span / 2)   # -1 low edge, +1 high edge of this voice
    core = c[2:-1]; slope = float(np.mean(c[-4:-1]) - np.mean(c[1:4])); m = dict(level=round(float(np.mean(r[2:-1])), 2), change=round(slope, 1),
        rise=round(float(c[-4:].max() - c[:8].min()), 1), fall=round(float(c[:6].max() - c[-4:].min()), 1), low=round(float(r.min()), 2),
        range=round(float(core.max() - core.min()), 1))
    lo = int(np.argmin(c)); m['drop'] = round(float(c[:4].max() - c.min()), 1); m['at'] = lo
    if tone == 1: ok = m['level'] > 0.15 and abs(slope) < 3 and m['range'] < 4
    elif tone == 2: ok = m['rise'] >= 2.5 and slope > 1.5 and lo <= 7 and m['drop'] < 4
    elif tone == 3: ok = m['low'] < -0.1 and m['drop'] >= 1.8 and lo >= 3 and c[-1] - c[:3].max() < 3.5  # falls to the floor of the voice, may rise after
    elif tone == 4: ok = m['fall'] >= 4 and slope < -2.5 and int(np.argmax(c)) <= 5 and r[:5].max() > 0
    else: ok = m['level'] < 0.75 and m['range'] < 9  # neutral: short and unremarkable, length is checked by the caller
    return bool(ok), m


def tone_in_context(c, tone, ref):
    """Looser test for a syllable inside a word, where neighbours bend the contour. Only clear contradictions fail."""
    mid, span = ref; lev = float(np.mean(c[2:-1]) - mid) / (span / 2); s = float(np.mean(c[-4:-1]) - np.mean(c[1:4]))
    return {1: lev > -0.25 and s > -4, 2: s > -0.8 or c[-3:].max() - c.min() > 1.5, 3: lev < 0.25 and s < 5, 4: s < -0.8 or lev > 0.3 and s < 1.5}.get(tone, True)
