import { describe, expect, it } from 'vitest';
import { getGlyph, getSentence, getWord, glyphs, joinNote, pinyinText, sentences, sentenceText, soundClue, speakerName, storyOf, syllables, toneChanges, toneNote, tokenGlyphs } from '@/content';
import { verdict } from '../../../tools/content/l10n';
import { toReview } from '../../../tools/content/pictures';
import { spokenOf } from '../../../tools/content/spoken';
import { markIsPlacedRight, readSyllable, validateContent } from '../../../tools/content/validate';

describe('content data', () => {
  const report = validateContent();
  it('passes the strict validator', () => expect(report.errors).toEqual([]));
  it('has the full beta course', () => expect(report.counts).toMatchObject({ characters: 73, levels: 48 }));
});

describe('helpers', () => {
  it('strips commas from tiles and prints them in sentences', () => {
    expect(tokenGlyphs('大，')).toEqual(['大']);
    expect(sentenceText(sentences[0]!)).toBe('山大，人小。');
  });
  it('tells the truth about parts', () => {
    expect(joinNote('明')?.en).toBe('Two meanings together.');
    expect(joinNote('妈')?.en).toContain('马 (mǎ) gives the sound');
    expect(joinNote('国')?.en).toContain('today\'s shape');
    expect(joinNote('山')).toBeUndefined();
    expect(soundClue('的')).toBe('lost');
    for (const g of glyphs) if (g.parts.length) expect(g.partRoles?.length, g.id).toBe(g.parts.length);
  });
});

describe('pinyin tools', () => {
  it('reads and places marks', () => {
    expect(readSyllable('nǚ')).toMatchObject({ base: 'nü', tone: 3 });
    for (const s of ['shuǐ', 'yuè', 'guó', 'kǒu', 'huì', 'xuě', 'men']) expect(markIsPlacedRight(s), s).toBe(true);
    for (const s of ['shǔi', 'yùe', 'koǔ']) expect(markIsPlacedRight(s), s).toBe(false);
  });
  it('applies tone change as people speak', () => {
    const cases: [string, string, string][] = [
      ['你好', 'nǐ hǎo', 'ní hǎo'], ['不是', 'bù shì', 'bú shì'], ['不好', 'bù hǎo', 'bù hǎo'],
      ['一个', 'yī gè', 'yí gè'], ['一只', 'yī zhī', 'yì zhī'], ['一年', 'yī nián', 'yì nián'], ['一日', 'yī rì', 'yī rì'],
      ['我很好', 'Wǒ hěn hǎo.', 'Wǒ hén hǎo.'], ['大不大', 'dà bù dà?', 'dà bu dà?'], ['一，二，三', 'Yī, èr, sān!', 'Yī, èr, sān!'],
      ['我小，你大', 'Wǒ xiǎo, nǐ dà.', 'Wó xiǎo, nǐ dà.'],
    ];
    for (const [han, dictionary, said] of cases) expect(spokenOf(han, dictionary), han).toBe(said);
  });
});

describe('Vietnamese audit trail', () => {
  it('scores every string, is up to date and passes its gate', () => {
    const v = verdict();
    expect(v.problems, 'see docs/LOCALIZATION.md: sync, score, compose, judge').toEqual([]);
  });
});

describe('story', () => {
  it('names every speaker and finds the beat a sentence belongs to', () => {
    expect(speakerName('guardian', 'w1').en).toBe('Grandpa Moss');
    expect(speakerName('guardian-w3', 'w6').vi).toBe('Thuyền trưởng Muôi');
    expect(speakerName('dot', 'w2').vi).toBe('Chấm');
    expect(storyOf('w2-s10')?.id).toBe('w2-boss-outro');
  });
});

describe('printed pinyin', () => {
  it('joins words, capitalises names and keeps every syllable', () => {
    expect(pinyinText(getWord('山水'))).toBe('shānshuǐ');
    expect(pinyinText(getWord('木耳'))).toBe("mù'ěr");
    expect(pinyinText(getWord('大家好'))).toBe('dàjiā hǎo');
    expect(pinyinText(getSentence('w5-s16'))).toBe('Nǐ shì Zhōngguórén ma?');
    expect(pinyinText(getGlyph('山'))).toBe('shān');
    expect(syllables(getSentence('w5-s16')).map((x) => x.han).join('')).toBe('你是中国人吗');
  });
  it('shows what a tone was, what it became and why', () => {
    const no = getSentence('w2-s13');
    expect([pinyinText(no, 'base'), pinyinText(no)]).toEqual(['Wǒ bù shì dàren.', 'Wǒ bú shì dàren.']);
    expect(toneChanges(no)).toMatchObject([{ han: '不', base: 'bù', said: 'bú', rule: 'bu' }]);
    expect(toneNote('bu').line.en).toContain('bú');
    expect(toneChanges(getSentence('w4-s10')).map((x) => x.rule)).toEqual(['third', 'yi']);
    expect(toneChanges(getSentence('w2-s16')).map((x) => x.rule)).toEqual(['light']);
    expect(toneChanges(getWord('山水'))).toEqual([]);
  });
});

describe('pictures and memory lines', () => {
  it('asks for another look when a painting changes', () => {
    const painted = (id: string) => ({ 日: 'a', 月: 'b', 山: 'c' })[id] ?? null;
    expect(toReview(['日', '月', '山', '水'], painted, { 日: { sha: 'a' }, 月: { sha: 'old' } }).map((x) => x.id)).toEqual(['月', '山']);
  });
});
