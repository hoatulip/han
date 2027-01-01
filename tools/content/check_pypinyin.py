"""Second opinion on every pinyin reading, from pypinyin (an independent dictionary).
Setup: python3 -m venv .cache/venv && .cache/venv/bin/pip install pypinyin==0.56.0
Run:   .cache/venv/bin/python tools/content/check_pypinyin.py
A difference that no rule below explains makes this fail. Do not add a rule without checking a dictionary."""
import json, pathlib, re, sys
from pypinyin import Style, pinyin

DATA = pathlib.Path(__file__).resolve().parents[2] / 'src/content/data'
# character -> why our reading may differ from pypinyin's
EXPLAINED = {
    '一': 'pypinyin applies tone change inside some phrases, we keep it in `spoken`',
    '不': 'the same',
    '只': 'our 只 is the measure word zhī, pypinyin reads the adverb zhǐ',
    '妈': 'second syllable is neutral', '爸': 'second syllable is neutral', '看': '看看 ends neutral',
    '人': '大人 (a grown-up) ends neutral', '生': '学生 ends neutral, 大学生 does not',
    '子': 'zǐ as a character of its own, neutral as an ending',
    '艮': 'gèn, the sound part of 很 and 跟. gěn is a dialect adjective',
}
total = differ = 0
bad = []
for name in ('glyphs', 'words', 'sentences'):
    for x in json.loads((DATA / f'{name}.json').read_text('utf8')):
        text = ''.join(x['tokens']) if name == 'sentences' else x['id']
        ours = re.sub(r'[,.?!]', '', x['pinyin']).lower().split()
        theirs = [s[0] for part in text.split('，') for s in pinyin(part, style=Style.TONE)]
        total += 1
        if ours == theirs:
            continue
        differ += 1
        han = text.replace('，', '')
        odd = [c for c, a, b in zip(han, ours, theirs) if a != b and c not in EXPLAINED]
        if odd or len(ours) != len(theirs):
            bad.append(f"{x['id']} {text}: ours {' '.join(ours)}, pypinyin {' '.join(theirs)}")
print(f'{total} checked, {differ} differ, {len(bad)} unexplained')
print('\n'.join(bad))
sys.exit(1 if bad else 0)
