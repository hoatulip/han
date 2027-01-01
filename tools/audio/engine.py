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


def asr(x, sr=SR, pad=0.35, threads=1):
    global _asr
    if _asr is None:
        _asr = so.OfflineRecognizer.from_sense_voice(model=f'{A}/model.onnx', tokens=f'{A}/tokens.txt', num_threads=threads,
                                                     language='zh', use_itn=False)
    x = dsp.resample(x, sr, 16000); sr = 16000; z = np.zeros(int(pad * sr), np.float32)
    s = _asr.create_stream(); s.accept_waveform(sr, np.concatenate([z, x.astype(np.float32), z])); _asr.decode_stream(s)
    return s.result.text
