"""Kokoro text to speech and SenseVoice recognition, both through sherpa-onnx. Models live outside the repo."""
import os, numpy as np, sherpa_onnx as so
import dsp
ROOT = os.environ.get('HANLING_TTS', '/tmp/claude-0/s/925483199163/scratchpad/tts')
K = os.environ.get('HANLING_KOKORO', f'{ROOT}/kokoro-fp32/kokoro-multi-lang-v1_1')
MODEL = next(p for p in (f'{K}/model.onnx', f'{K}/model.int8.onnx') if os.path.exists(p))
A = f'{ROOT}/asr/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17'
SR = 24000
_tts = _asr = None


def tts(ph, sid, speed=1.0, threads=1):
    """Speak a phoneme string (see zh.phonemes). Returns float32 mono at 24 kHz."""
    global _tts
    if _tts is None:
        _tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(
            kokoro=so.OfflineTtsKokoroModelConfig(model=MODEL, voices=f'{K}/voices.bin', tokens=f'{K}/tokens.txt',
                lexicon=f'{K}/lexicon-us-en.txt,{K}/lexicon-zh.txt', data_dir=f'{K}/espeak-ng-data', dict_dir=f'{K}/dict'),
            num_threads=threads)))
        assert _tts.sample_rate == SR
    c = so.GenerationConfig(); c.sid = sid; c.speed = speed
    c.phoneme_codepoints = [[ord(x) for x in ph]]
    return np.asarray(_tts.generate('', c).samples, dtype=np.float32)


def listen(x, sr=SR, pad=0.35, threads=1):
    """Recognise. Returns (text, [(token, seconds)])."""
    global _asr
    if _asr is None:
        _asr = so.OfflineRecognizer.from_sense_voice(model=f'{A}/model.onnx', tokens=f'{A}/tokens.txt', num_threads=threads,
                                                     language='zh', use_itn=False)
    z = np.zeros(int(pad * 16000), np.float32); x = dsp.resample(x, sr, 16000)
    s = _asr.create_stream(); s.accept_waveform(16000, np.concatenate([z, x, z])); _asr.decode_stream(s); r = s.result
    return r.text, [(t, u - pad) for t, u in zip(r.tokens, r.timestamps)]


def asr(x): return listen(x)[0]


def W(py):
    """Carrier text from plain pinyin: 'wo3 men lai2, ting1' with spaces between syllables and _ joining words."""
    import zh
    out = []
    for w in py.replace(',', ' ,').replace('?', ' ?').replace('.', ' .').split():
        if w in ',?.': out[-1] += w + ' '; continue
        out.append(''.join(zh.phon(s.rstrip('01234'), int(s[-1]) if s[-1].isdigit() else 0) for s in w.split('_')))
    return '/'.join(out).replace(' /', ' ')


# Carrier phrases. Kokoro speaks a lone syllable badly (it adds a syllable or flattens the tone), so the syllable is spoken
# at the end of, or inside, a short sentence and cut out. ix is its place counted from the end of the recognised tokens.
CARRIERS = {
    'listen': ('wo3_men lai2 ting1_yi_ting1,', '.', -1),
    'read': ('zhe4_ge zi4 du2,', '.', -1),
    'again': ('hao3, zai4 shuo1 yi2_bian4,', '.', -1),
    'mid': ('lao3_shi1 shuo1,', ', wo3_men ye3 shuo1.', -5),  # best by measurement: high tones stay high, nothing is swallowed
    'xie': ('wo3_men xie3,', ', ni3_men ye3 xie3.', -5),
}


def cut(x, k):
    """Cut token k (from the end) out of x at the quietest points beside it."""
    _, toks = listen(x); toks = [t for t in toks if '\u4e00' <= t[0][0] <= '\u9fff']
    if len(toks) < 1 - k: return None
    e = dsp.env_db(x, SR, 0.005, 0.016); t0 = toks[k][1]; tp = toks[k - 1][1]
    lo, hi = int(max(tp + 0.12, t0 - 0.30) / 0.005), int((t0 + 0.03) / 0.005)
    if hi - lo < 4: return None
    a = lo + int(np.argmin(e[lo:hi])); b = len(e)
    if k < -1:
        t1 = toks[k + 1][1]; lo, hi = int(max(t0 + 0.12, t1 - 0.30) / 0.005), int((t1 + 0.03) / 0.005)
        if hi - lo < 4: return None
        b = lo + int(np.argmin(e[lo:hi]))
    pk = e[a:b].max()
    return x[int(a * 0.005 * SR):int(b * 0.005 * SR)], float(e[a] - pk)


def syllable(base, tone, sid, speed, carrier):
    import zh
    a, b, k = CARRIERS[carrier]
    x = tts(W(a) + zh.phon(base, tone) + tail(b), sid, speed)
    c = cut(x, k)
    return None if c is None else dsp.trim(c[0], SR) if len(c[0]) > SR * 0.12 else None


def tail(b): return b if b in '.!' else b[0] + ' ' + W(b[1:].strip())
