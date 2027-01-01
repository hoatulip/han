"""Peak, loudness, brightness and dissonance hints for the files made by mix-check.mjs. usage: mix_report.py DIR [voice.wav ...]"""
import glob, os, sys, numpy as np, soundfile as sf, dsp
for p in sorted(glob.glob(sys.argv[1] + '/*.wav')) + sys.argv[2:]:
    x, sr = sf.read(p, always_2d=True); m = x.mean(1); e = dsp.env_db(m, sr, 0.01, 0.03); on = np.flatnonzero(e > e.max() - 30)
    k = np.sqrt((dsp.kfilter(x[:, 0], sr) ** 2 + dsp.kfilter(x[:, -1], sr) ** 2)); el = dsp.env_db(k, sr, 0.1, 0.4); loud = el[el > el.max() - 20]; lu = -0.691 + 10 * np.log10(np.mean(10 ** (loud / 10)))
    F = np.fft.rfftfreq(len(m), 1 / sr); ph = np.fft.irfft(np.fft.rfft(m) / (1 + (380 / np.maximum(F, 1)) ** 4) ** 0.5, len(m)); pe = dsp.env_db(dsp.kfilter(ph, sr), sr, 0.1, 0.4).max() + 2.3  # small speaker: little below 380 Hz
    S = np.abs(np.fft.rfft(m)) ** 2; f = np.fft.rfftfreq(len(m), 1 / sr); cen = np.exp((S[1:] * np.log(f[1:])).sum() / S[1:].sum())
    print(f'{os.path.basename(p)[:-4]:18s} peak {20*np.log10(np.abs(x).max()+1e-9):6.1f} dB  loud {lu:6.1f} LUFS  max {el.max()-.691:6.1f}  phone {pe:6.1f}  len {(on[-1]-on[0])*0.01:5.2f} s  centre {cen:5.0f} Hz  dc {m.mean():+.4f}')
