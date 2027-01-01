# Voice pipeline
Makes a Mandarin clip for every glyph, word and sentence, measures it, and ships it only if it passes.

## Setup (once per machine, nothing here is committed)
```
python3 -m venv $HANLING_TTS/v && $HANLING_TTS/v/bin/pip install sherpa-onnx soundfile numpy pypinyin
# from github.com/k2-fsa/sherpa-onnx/releases
#   tts-models/kokoro-multi-lang-v1_1.tar.bz2                              -> $HANLING_TTS/kokoro-fp32/
#   asr-models/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17.tar.bz2  -> $HANLING_TTS/asr/
```
`ffmpeg` with libmp3lame is also needed. `HANLING_TTS` is the folder that holds the models.

## Run
```
P=$HANLING_TTS/v/bin/python
$P tools/audio/build.py make --shard 0/2 &  $P tools/audio/build.py make --shard 1/2 &  wait
$P tools/audio/build.py assemble
npm run check
```
- **Incremental.** Each clip carries a hash of what should be said. After a content edit, only new or changed clips are made.
  Failed clips are not retried unless you pass `--force` (with `--only 日,你好,w1-s01` for some ids).
- **Spoken tones.** `spoken` is used when the content has it, else `pinyin`. Phonemes are built from that text, not guessed from
  the characters, so 只 is zhī and 一个 is yí gè because the data says so.
- `build.py recheck` recognises the shipped mp3 files again. `build.py compare 10 98` scores voices on every syllable.

## Files
| File | What |
|---|---|
| `zh.py` | pinyin to syllables and Kokoro phonemes, and back from recognised text |
| `engine.py` | the two models, carrier sentences and cutting |
| `dsp.py` | trimming, loudness, pitch tracking, tone shape tests |
| `build.py` | attempts, pass rules, encoding, manifest, `docs/audio/voice-qa.json` |
| `mix-check.mjs`, `mix_report.py` | render effects and music offline in Chromium, then measure them |
| `play-check.mjs` | proves that both builds play clips, with the network closed for the one-file build |
