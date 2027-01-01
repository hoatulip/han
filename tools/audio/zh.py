"""Pinyin handling: split content pinyin into syllables, apply tone sandhi, make Kokoro phonemes."""
import re, unicodedata
from functools import lru_cache
from pypinyin import pinyin, Style
from pypinyin.constants import PINYIN_DICT

MARK = {'\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4}
INITIALS = ['zh', 'ch', 'sh'] + list('bpmfdtnlgkhjqxrzcs')
I_MAP = dict(b='ㄅ', p='ㄆ', m='ㄇ', f='ㄈ', d='ㄉ', t='ㄊ', n='ㄋ', l='ㄌ', g='ㄍ', k='ㄎ', h='ㄏ', j='ㄐ', q='ㄑ',
             x='ㄒ', zh='ㄓ', ch='ㄔ', sh='ㄕ', r='ㄖ', z='ㄗ', c='ㄘ', s='ㄙ')
F_MAP = {'a': 'ㄚ', 'o': 'ㄛ', 'e': 'ㄜ', 'ie': 'ㄝ', 'ai': 'ㄞ', 'ei': 'ㄟ', 'ao': 'ㄠ', 'ou': 'ㄡ', 'an': 'ㄢ', 'en': 'ㄣ',
         'ang': 'ㄤ', 'eng': 'ㄥ', 'er': 'ㄦ', 'i': 'ㄧ', 'u': 'ㄨ', 'v': 'ㄩ', 've': '月', 'ia': '压', 'ian': '言', 'iang': '阳',
         'iao': '要', 'in': '阴', 'ing': '应', 'iong': '用', 'iu': '又', 'ong': '中', 'ua': '穵', 'uai': '外', 'uan': '万',
         'uang': '王', 'ui': '为', 'un': '文', 'ueng': '瓮', 'uo': '我', 'van': '元', 'vn': '云'}
# Syllables written without an initial.
ZERO = {'yi': 'i', 'ya': 'ia', 'ye': 'ie', 'yao': 'iao', 'you': 'iu', 'yan': 'ian', 'yin': 'in', 'yang': 'iang', 'ying': 'ing',
        'yong': 'iong', 'yu': 'v', 'yue': 've', 'yuan': 'van', 'yun': 'vn', 'wu': 'u', 'wa': 'ua', 'wo': 'uo', 'wai': 'uai',
        'wei': 'ui', 'wan': 'uan', 'wen': 'un', 'wang': 'uang', 'weng': 'ueng'}


def untone(s):
    """'nǚ' -> ('nv', 3). Neutral is 0."""
    tone, out = 0, ''
    for ch in unicodedata.normalize('NFD', s.lower()):
        if ch in MARK: tone = MARK[ch]
        elif ch == '\u0308': out = out[:-1] + 'v'
        elif ch.isalpha(): out += ch
    return out, tone


@lru_cache(None)
def readings(ch):
    """All dictionary readings of one character as {(base, tone)}."""
    raw = PINYIN_DICT.get(ord(ch), '')
    return {untone(r) for r in raw.split(',') if r}


@lru_cache(None)
def inventory():
    return {b for cp, r in PINYIN_DICT.items() if 0x4E00 <= cp <= 0x9FFF for b, _ in (untone(x) for x in r.split(','))}


def split(text, py):
    """Align content pinyin with the hanzi. Returns [(hanzi, base, tone)]. Raises when they cannot be aligned."""
    han = re.findall(r'[\u3400-\u9fff]', text)
    units = []  # (plain letter, tone mark, hard boundary before)
    hard = True
    for ch in unicodedata.normalize('NFC', py.lower()):
        if ch.isalpha():
            b, t = untone(ch); units.append((b, t, hard)); hard = False
        else: hard = True
    n = len(units)

    @lru_cache(None)
    def go(i, k):
        if i == n: return () if k == len(han) else None
        if k == len(han): return None
        best = None
        for j in range(i + 1, min(n, i + 6) + 1):
            if j > i + 1 and units[j - 1][2]: break
            base = ''.join(u[0] for u in units[i:j]); tones = [u[1] for u in units[i:j] if u[1]]
            if base not in inventory() or len(tones) > 1: continue
            rest = go(j, k + 1)
            if rest is None: continue
            t = tones[0] if tones else 0
            known = (base, t) in readings(han[k]) or t == 0 and base in {b for b, _ in readings(han[k])}
            cand = ((han[k], base, t, known),) + rest
            score = sum(c[3] for c in cand)
            if best is None or score > best[0]: best = (score, cand)
        return best and best[1]
    r = go(0, 0)
    if r is None: raise ValueError(f'cannot align {text!r} with {py!r}')
    return list(r)


def sandhi(words):
    """words: list of lists of (hanzi, base, tone). Returns the same shape with surface tones."""
    flat = [[c, b, t] for w in words for (c, b, t) in w]
    pos, wi = [], []
    for i, w in enumerate(words):
        for j in range(len(w)): pos.append((j, len(w))); wi.append(i)
    for i, (c, b, t) in enumerate(flat):
        nxt = flat[i + 1] if i + 1 < len(flat) else None
        prev = flat[i - 1] if i else None
        if c == '不' and t in (2, 4): flat[i][2] = 2 if nxt and nxt[2] == 4 else 4
        if c == '一' and nxt and nxt[0] not in '一二三四五六七八九十月' and not (prev and prev[0] in '第十'):
            flat[i][2] = 2 if nxt[2] == 4 or nxt[0] == '个' else 4
    for i in range(len(flat) - 2, -1, -1):  # third tone sandhi, right to left so chains keep their last low tone
        if flat[i][2] == 3 and flat[i + 1][2] == 3 and (pos[i][0] < pos[i][1] - 1 or pos[i][1] == 1): flat[i][2] = 2
    out, k = [], 0
    for w in words: out.append([tuple(x) for x in flat[k:k + len(w)]]); k += len(w)
    return out


def phon(base, tone):
    t = str(tone or 5)
    if base in ZERO: return F_MAP[ZERO[base]] + t
    ini = next((x for x in INITIALS if base.startswith(x)), '')
    fin = base[len(ini):]
    if ini in ('j', 'q', 'x') and fin.startswith('u'): fin = 'v' + fin[1:]
    if ini in ('n', 'l') and fin == 'ue': fin = 've'
    if fin == 'i' and ini in ('z', 'c', 's'): return I_MAP[ini] + 'ㄭ' + t
    if fin == 'i' and ini in ('zh', 'ch', 'sh', 'r'): return I_MAP[ini] + '十' + t
    return (I_MAP[ini] if ini else '') + F_MAP[fin] + t


def phonemes(words, end='.'):
    return '/'.join(''.join(phon(b, t) for _, b, t in w) for w in words) + end


def heard(text):
    """Recognised text -> list of reading sets, one per hanzi."""
    return [readings(c) for c in re.findall(r'[\u3400-\u9fff]', text)]
