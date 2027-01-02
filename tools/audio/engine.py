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
    'after': ('ta1_men ye3 lai2', '.', -1),  # particles live behind another word
    'xie': ('wo3_men xie3,', ', ni3_men ye3 xie3.', -5),
}


def cut(x, k, n=1):
    """Cut n tokens starting at place k (counted from the end) out of x, at the quietest points beside them."""
    _, toks = listen(x); toks = [t for t in toks if '\u4e00' <= t[0][0] <= '\u9fff']
    if len(toks) < 1 - k: return None
    e = dsp.env_db(x, SR, 0.005, 0.016)
    def edge(i):
        t0, tp = toks[i][1], toks[i - 1][1]; lo, hi = int(max(tp + 0.12, t0 - 0.30) / 0.005), int((t0 + 0.03) / 0.005)
        lo = max(0, lo); return None if hi - lo < 4 else lo + int(np.argmin(e[lo:hi]))
    a, b = edge(k), edge(k + n) if k + n < 0 else len(e)
    return None if a is None or b is None or b <= a else x[int(a * 0.005 * SR):int(b * 0.005 * SR)]


def inside(ph, n, sid, speed, carrier):
    """Speak phonemes ph (n syllables) inside a carrier sentence and cut them out. None when no clean cut exists."""
    a, b, k = CARRIERS[carrier]
    y = cut(tts(W(a) + ph + tail(b), sid, speed), k - n + 1, n)
    return None if y is None or len(y) < SR * 0.12 else dsp.trim(y, SR)


def syllable(base, tone, sid, speed, carrier):
    import zh
    return inside(zh.phon(base, tone), 1, sid, speed, carrier)


def tail(b): return b if b in '.!' else b[0] + ' ' + W(b[1:].strip())
